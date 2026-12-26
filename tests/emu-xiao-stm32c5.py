#!/usr/bin/env python3
"""
Unicorn Engine (QEMU TCG) Cortex-M33 firmware emulator for Seeed Studio XIAO STM32C5.

Loads a real compiled MakeCode UF2 (family ID 0x00C5C5C5 @ 0x08008000), models the
STM32C5A3CG MMIO registers (RCC, FLASH, ICACHE, GPIOA/B/C/E, TIM1/2/5, ADC1, USART1,
SCB->VTOR), executes the actual ARMv8-M / Thumb-2 instructions from Reset_Handler,
and asserts expected hardware initialization and peripheral activity.
"""

import argparse
import struct
import sys
from collections import defaultdict

from unicorn import (
    UC_ARCH_ARM,
    UC_HOOK_CODE,
    UC_HOOK_MEM_READ,
    UC_HOOK_MEM_WRITE,
    UC_MODE_THUMB,
    UC_PROT_ALL,
    Uc,
    UcError,
)
from unicorn.arm_const import (
    UC_ARM_REG_LR,
    UC_ARM_REG_MSP,
    UC_ARM_REG_PC,
    UC_ARM_REG_SP,
    UC_CPU_ARM_CORTEX_M33,
)

UF2_MAGIC0 = 0x0A324655
UF2_MAGIC1 = 0x9E5D5157
UF2_MAGIC_END = 0x0AB16F30
UF2_FAMILY_STM32C5 = 0x00C5C5C5

FLASH_BASE = 0x08000000
FLASH_SIZE = 0x00100000  # 1 MB
APP_BASE = 0x08008000
UID_BASE = 0x08FFF000    # page-aligned region containing UID @ 0x08FFF800
UID_ADDR = 0x08FFF800
SRAM_BASE = 0x20000000
SRAM_SIZE = 0x00040000   # 256 KB
SCS_BASE = 0xE000E000    # NVIC / SCB / SysTick
SCS_SIZE = 0x00010000
SCB_VTOR = 0xE000ED08

# Exact STM32C5A3xx peripheral bases (from stm32c5a3xx.h v2.2.0)
BASE_TIM2 = 0x40000000
BASE_TIM5 = 0x40000C00
BASE_COMP1 = 0x40004000
BASE_FDCAN1 = 0x4000A400
BASE_FDCAN2 = 0x4000A800
BASE_SRAMCAN = 0x4000AC00
BASE_TIM1 = 0x40012C00
BASE_USART1 = 0x40013800
BASE_FLASH_R = 0x40022000
BASE_ICACHE = 0x40030400
BASE_GPIOA = 0x42020000
BASE_GPIOB = 0x42020400
BASE_GPIOC = 0x42020800
BASE_GPIOE = 0x42021000
BASE_ADC1 = 0x42028000
BASE_DAC1 = 0x42028400
BASE_RCC = 0x44020C00

GPIO_NAMES = {
    BASE_GPIOA: "PA",
    BASE_GPIOB: "PB",
    BASE_GPIOC: "PC",
    BASE_GPIOE: "PE",
}


def load_uf2(path):
    raw = open(path, "rb").read()
    if len(raw) < 512 or len(raw) % 512 != 0:
        raise ValueError(f"Invalid UF2 size: {len(raw)}")
    chunks = []
    min_addr = None
    for off in range(0, len(raw), 512):
        blk = raw[off : off + 512]
        m0, m1, flags, target_addr, payload_size, block_no, num_blocks, family = struct.unpack_from(
            "<IIIIIIII", blk, 0
        )
        m_end = struct.unpack_from("<I", blk, 508)[0]
        if m0 != UF2_MAGIC0 or m1 != UF2_MAGIC1 or m_end != UF2_MAGIC_END:
            raise ValueError(f"Bad UF2 magic in block {off // 512}")
        if (flags & 0x2000) == 0 or family != UF2_FAMILY_STM32C5:
            raise ValueError(f"Unexpected UF2 familyId 0x{family:08x} (expected 0x{UF2_FAMILY_STM32C5:08x})")
        payload = blk[32 : 32 + payload_size]
        chunks.append((target_addr, payload))
        if min_addr is None or target_addr < min_addr:
            min_addr = target_addr
    if min_addr != APP_BASE:
        raise ValueError(f"Unexpected UF2 start address 0x{min_addr:08x} (expected 0x{APP_BASE:08x})")
    return chunks


class XiaoSTM32C5Emu:
    def __init__(self, uf2_path, adc_raw=2048):
        self.uf2_path = uf2_path
        self.adc_raw = adc_raw
        self.uc = Uc(UC_ARCH_ARM, UC_MODE_THUMB)
        self.uc.ctl_set_cpu_model(UC_CPU_ARM_CORTEX_M33)

        # Memory map
        self.uc.mem_map(FLASH_BASE, FLASH_SIZE, UC_PROT_ALL)
        self.uc.mem_map(UID_BASE, 0x1000, UC_PROT_ALL)
        self.uc.mem_map(SRAM_BASE, SRAM_SIZE, UC_PROT_ALL)
        self.uc.mem_map(SCS_BASE, SCS_SIZE, UC_PROT_ALL)
        # Map AHB1/APB1/APB2 (0x40000000..0x40040000), AHB2 (0x42020000..0x42030000), AHB3 (0x44020000..0x44030000)
        self.uc.mem_map(0x40000000, 0x00040000, UC_PROT_ALL)
        self.uc.mem_map(0x42020000, 0x00010000, UC_PROT_ALL)
        self.uc.mem_map(0x44020000, 0x00010000, UC_PROT_ALL)

        # Populate fake 96-bit STM32C5 UID
        self.uc.mem_write(UID_ADDR, struct.pack("<III", 0x3153544D, 0x33324335, 0x00A3C501))

        # Load UF2 payload into Flash
        self.chunks = load_uf2(uf2_path)
        for addr, data in self.chunks:
            self.uc.mem_write(addr, data)

        # Peripheral state
        self.regs = defaultdict(int)
        self.gpio_odr = {b: 0 for b in GPIO_NAMES}
        self.gpio_moder = {b: 0 for b in GPIO_NAMES}
        self.gpio_events = []  # (pin_name, value)
        self.uart_tx = bytearray()
        self.pwm_writes = []   # (tim_name, ch, val)
        self.can_tx_frames = []  # (id, fd, data_bytes)
        self.adc_reads = 0
        self.vtor_writes = []
        self.tim5_cnt = 0
        self.insn_count = 0
        self.boot_defaults = {}
        self.hit_wfi = 0
        self.max_insns = 4_000_000
        self.stop_reason = None

        self.uc.hook_add(UC_HOOK_MEM_READ, self._on_read, begin=0x40000000, end=0x4402FFFF)
        self.uc.hook_add(UC_HOOK_MEM_WRITE, self._on_write, begin=0x40000000, end=0x4402FFFF)
        self.uc.hook_add(UC_HOOK_MEM_WRITE, self._on_scs_write, begin=SCB_VTOR, end=SCB_VTOR + 3)
        self.uc.hook_add(UC_HOOK_CODE, self._on_code)

        # Reset vector from app table at 0x08008000
        msp, reset_vec = struct.unpack("<II", self.uc.mem_read(APP_BASE, 8))
        self.initial_msp = msp
        self.reset_vec = reset_vec
        self.uc.reg_write(UC_ARM_REG_SP, msp)
        self.uc.reg_write(UC_ARM_REG_MSP, msp)
        self.uc.reg_write(UC_ARM_REG_LR, 0xFFFFFFFF)

    def _on_scs_write(self, uc, access, addr, size, value, user_data):
        if addr == SCB_VTOR:
            self.vtor_writes.append(value)

    def _record_gpio(self, base, new_odr):
        old_odr = self.gpio_odr[base]
        diff = old_odr ^ new_odr
        self.gpio_odr[base] = new_odr
        if not diff:
            return
        prefix = GPIO_NAMES[base]
        for pin in range(16):
            if diff & (1 << pin):
                val = 1 if (new_odr & (1 << pin)) else 0
                name = f"{prefix}{pin}"
                self.gpio_events.append((name, val))
                if name in ("PB14", "PA8", "PA15") and name not in self.boot_defaults:
                    self.boot_defaults[name] = val

    def _on_read(self, uc, access, addr, size, value, user_data):
        # RCC_CR1: reflect HSISRDY when HSISON is set (bit 0..3 -> bit 4)
        if addr == BASE_RCC + 0x00:
            v = self.regs[addr]
            if v & 0x07:
                v |= 0x10  # RCC_CR1_HSISRDY
            uc.mem_write(addr, struct.pack("<I", v))
        # RCC_CFGR1: mirror SW (bits 1:0) into SWS (bits 4:3; SWS_0 = 0x08 on STM32C5)
        elif addr == BASE_RCC + 0x1C:
            v = self.regs[addr]
            sw = v & 0x03
            v = (v & ~0x18) | (sw << 3)
            uc.mem_write(addr, struct.pack("<I", v))
        # FLASH_R->ACR: return last written latency
        elif addr == BASE_FLASH_R + 0x00:
            uc.mem_write(addr, struct.pack("<I", self.regs[addr]))
        # TIM5->CNT: monotonically advance so wait loops & scheduler progress
        elif addr == BASE_TIM5 + 0x24:
            self.tim5_cnt = (self.tim5_cnt + 250) & 0xFFFFFFFF
            uc.mem_write(addr, struct.pack("<I", self.tim5_cnt))
        # ADC1->ISR: always ready & EOC after start
        elif addr == BASE_ADC1 + 0x00:
            uc.mem_write(addr, struct.pack("<I", 0x01 | 0x04))  # ADRDY | EOC
        # ADC1->CR: ADCAL auto-clears
        elif addr == BASE_ADC1 + 0x08:
            v = self.regs[addr] & ~0x80000000
            uc.mem_write(addr, struct.pack("<I", v))
        # ADC1->DR: return mock 12-bit value
        elif addr == BASE_ADC1 + 0x40:
            self.adc_reads += 1
            uc.mem_write(addr, struct.pack("<I", self.adc_raw & 0x0FFF))
        # USART1->ISR: TXE always set
        elif addr == BASE_USART1 + 0x1C:
            uc.mem_write(addr, struct.pack("<I", 0x80))
        # COMP1->SR: C1VAL high when enabled and mock input exceeds DAC1 threshold
        elif addr == BASE_COMP1 + 0x00:
            cfgr1 = self.regs[BASE_COMP1 + 0x0C]
            val = 1 if (cfgr1 & 0x01) else 0
            if cfgr1 & 0x08:  # POLARITY inverted
                val ^= 1
            uc.mem_write(addr, struct.pack("<I", val))
        # GPIO IDR: reflect ODR
        elif addr in (BASE_GPIOA + 0x10, BASE_GPIOB + 0x10, BASE_GPIOC + 0x10, BASE_GPIOE + 0x10):
            base = addr - 0x10
            uc.mem_write(addr, struct.pack("<I", self.gpio_odr[base]))

    def _on_write(self, uc, access, addr, size, value, user_data):
        self.regs[addr] = value & 0xFFFFFFFF

        # GPIO writes
        for base in GPIO_NAMES:
            if addr == base + 0x00:
                self.gpio_moder[base] = value
                return
            if addr == base + 0x14:  # ODR
                self._record_gpio(base, value & 0xFFFF)
                return
            if addr == base + 0x18:  # BSRR
                set_mask = value & 0xFFFF
                clr_mask = (value >> 16) & 0xFFFF
                self._record_gpio(base, (self.gpio_odr[base] | set_mask) & ~clr_mask)
                return
            if addr == base + 0x28:  # BRR
                clr_mask = value & 0xFFFF
                self._record_gpio(base, self.gpio_odr[base] & ~clr_mask)
                return

        # USART1 TDR
        if addr == BASE_USART1 + 0x28:
            self.uart_tx.append(value & 0xFF)
            return

        # PWM CCR writes (TIM2 / TIM1)
        if addr == BASE_TIM2 + 0x34:
            self.pwm_writes.append(("TIM2", 1, value))
        elif addr == BASE_TIM2 + 0x40:
            self.pwm_writes.append(("TIM2", 4, value))
        elif addr == BASE_TIM1 + 0x34:
            self.pwm_writes.append(("TIM1", 1, value))
        # FDCAN2 TXBAR write -> decode Bosch M_CAN TX element from Message RAM
        elif addr == BASE_FDCAN2 + 0xCC and value:
            for idx in range(3):
                if value & (1 << idx):
                    elem_addr = BASE_SRAMCAN + 0x350 + 0x278 + idx * 72
                    raw = uc.mem_read(elem_addr, 72)
                    t0, t1 = struct.unpack_from("<II", raw, 0)
                    ext = (t0 & (1 << 30)) != 0
                    can_id = (t0 & 0x1FFFFFFF) if ext else ((t0 >> 18) & 0x7FF)
                    fd = (t1 & (1 << 21)) != 0
                    dlc = (t1 >> 16) & 0x0F
                    dlc_map = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 32, 48, 64]
                    length = dlc_map[dlc]
                    self.can_tx_frames.append((can_id, fd, bytes(raw[8 : 8 + length])))

    def _on_code(self, uc, addr, size, user_data):
        self.insn_count += 1
        if self.insn_count >= self.max_insns:
            self.stop_reason = "max_insns"
            uc.emu_stop()
            return

        # Intercept WFI (0xBF30) so idle loops never stall emulation
        if size == 2:
            raw = uc.mem_read(addr, 2)
            if raw == b"\x30\xbf":
                self.hit_wfi += 1
                self.tim5_cnt = (self.tim5_cnt + 50000) & 0xFFFFFFFF
                # Advance past WFI to avoid infinite stall in Unicorn
                uc.reg_write(UC_ARM_REG_PC, (addr + 2) | 1)
                if self.hit_wfi >= 200:
                    self.stop_reason = "wfi_limit"
                    uc.emu_stop()

    def run(self, max_insns=4_000_000):
        self.max_insns = max_insns
        try:
            self.uc.emu_start(self.reset_vec | 1, FLASH_BASE + FLASH_SIZE)
        except UcError as e:
            self.stop_reason = f"uc_error:{e}@{self.uc.reg_read(UC_ARM_REG_PC):#x}"
            raise


def main():
    parser = argparse.ArgumentParser(description="Emulate XIAO STM32C5 UF2 firmware in Unicorn Cortex-M33")
    parser.add_argument("uf2", help="Path to compiled binary.uf2")
    parser.add_argument("--max-insns", type=int, default=4_000_000)
    parser.add_argument("--expect-app", action="store_true", help="Assert E2E user app peripheral activity (LED, PE2, ADC, PWM, FDCAN2)")
    args = parser.parse_args()

    emu = XiaoSTM32C5Emu(args.uf2)
    print(f"Loaded UF2: {len(emu.chunks)} blocks, MSP=0x{emu.initial_msp:08x}, Reset=0x{emu.reset_vec:08x}")
    try:
        emu.run(max_insns=args.max_insns)
    except UcError as e:
        print(f"Emulation stopped with error after {emu.insn_count} insns: {e}")
        print(f"  PC=0x{emu.uc.reg_read(UC_ARM_REG_PC):08x}, LR=0x{emu.uc.reg_read(UC_ARM_REG_LR):08x}")
        print(f"  VTOR writes: {[hex(v) for v in emu.vtor_writes]}")
        print(f"  GPIO events ({len(emu.gpio_events)}): {emu.gpio_events[:20]}")
        sys.exit(1)

    print(
        f"Emulation completed ({emu.stop_reason}): {emu.insn_count} insns, "
        f"wfi={emu.hit_wfi}, gpio_events={len(emu.gpio_events)}, "
        f"adc_reads={emu.adc_reads}, pwm_writes={len(emu.pwm_writes)}, "
        f"can_tx={len(emu.can_tx_frames)}, uart_bytes={len(emu.uart_tx)}"
    )
    print(f"  VTOR writes: {[hex(v) for v in emu.vtor_writes]}")
    print(f"  FLASH_ACR: 0x{emu.regs[BASE_FLASH_R]:x}, ICACHE_CR: 0x{emu.regs[BASE_ICACHE]:x}")
    print(f"  RCC_CR1: 0x{emu.regs[BASE_RCC]:x}, RCC_CFGR1: 0x{emu.regs[BASE_RCC + 0x1C]:x}")
    print(f"  Boot defaults: {emu.boot_defaults}")
    print(f"  Unique GPIOs toggled: {sorted(set(name for name, _ in emu.gpio_events))}")
    if emu.can_tx_frames:
        print(f"  FDCAN2 TX frames: {[(hex(i), fd, d.hex()) for i, fd, d in emu.can_tx_frames]}")
    if emu.uart_tx:
        print(f"  USART1 TX: {emu.uart_tx.decode('utf-8', errors='replace')!r}")

    # Boot & hardware assertions
    assert APP_BASE in emu.vtor_writes, f"Expected SCB->VTOR = 0x{APP_BASE:08x}, got {emu.vtor_writes}"
    assert (emu.regs[BASE_FLASH_R] & 0x0F) == 4, f"Expected 4WS FLASH_ACR, got 0x{emu.regs[BASE_FLASH_R]:x}"
    assert (emu.regs[BASE_ICACHE] & 0x01) == 1, "Expected ICACHE enabled"
    assert (emu.regs[BASE_RCC + 0x1C] & 0x03) == 1, "Expected SYSCLK switched to HSIS (144 MHz)"
    assert emu.boot_defaults.get("PB14") == 1, f"Expected PB14 (CAN_STB) HIGH at boot, got {emu.boot_defaults}"
    assert ("PB14", 1) in emu.gpio_events, "Expected PB14 (CAN_STB) driven HIGH"
    assert (emu.regs[BASE_GPIOA + 0x00] & (3 << (8 * 2))) == (1 << (8 * 2)), "Expected PA8 (IMU_HEATER) configured as output"
    assert (emu.regs[BASE_GPIOA + 0x00] & (3 << (15 * 2))) == (1 << (15 * 2)), "Expected PA15 (BAT_EN) configured as output"
    assert (emu.gpio_odr[BASE_GPIOA] & (1 << 8)) == 0, "Expected PA8 (IMU_HEATER) LOW at boot"
    assert (emu.gpio_odr[BASE_GPIOA] & (1 << 15)) == 0, "Expected PA15 (BAT_EN) LOW at boot"
    assert emu.regs[BASE_TIM5 + 0x28] > 0, "Expected TIM5 prescaler configured"
    assert (emu.regs[BASE_TIM5 + 0x00] & 0x01) == 1, "Expected TIM5 enabled"

    if args.expect_app:
        # User bytecode peripheral assertions
        assert (emu.gpio_moder[BASE_GPIOB] & (3 << (12 * 2))) == (1 << (12 * 2)), "Expected PB12 (LED) configured as output"
        assert ("PE2", 1) in emu.gpio_events, f"Expected PE2 (D8, pin 66) driven HIGH, got {emu.gpio_events}"
        assert ("PB8", 1) in emu.gpio_events, f"Expected PB8 (D11 rear pogo) driven HIGH, got {emu.gpio_events}"
        assert ("PA15", 1) in emu.gpio_events and ("PA15", 0) in emu.gpio_events, (
            f"Expected PA15 (BAT_EN) pulsed HIGH then LOW by battery.voltageMv(), got {emu.gpio_events}"
        )
        assert emu.adc_reads >= 17, f"Expected >=17 ADC1 reads (battery 16+1 + A0), got {emu.adc_reads}"
        assert any(t == "TIM2" and ch == 1 and v > 0 for t, ch, v in emu.pwm_writes), (
            f"Expected TIM2_CH1 PWM write on D0, got {emu.pwm_writes}"
        )
        assert any(
            cid == 0x123 and fd and data[:2] == b"\xca\x5e" for cid, fd, data in emu.can_tx_frames
        ), f"Expected FDCAN2 FD TX frame 0x123 [ca5e...], got {emu.can_tx_frames}"
        assert (emu.regs[BASE_COMP1 + 0x0C] & 0x01) == 1, f"Expected COMP1 enabled, got CFGR1=0x{emu.regs[BASE_COMP1 + 0x0C]:x}"
        assert (emu.regs[BASE_DAC1 + 0x00] & 0x01) == 1, f"Expected DAC1_CH1 enabled, got CR=0x{emu.regs[BASE_DAC1 + 0x00]:x}"
        dac_code = emu.regs[BASE_DAC1 + 0x08] & 0x0FFF
        assert 2000 <= dac_code <= 2100, f"Expected DAC1_DHR12R1 ~2048 for 1650mV, got {dac_code}"
        uart_str = emu.uart_tx.decode("utf-8", errors="replace")
        assert "XIAO-C5-OK:" in uart_str and ":1" in uart_str, f"Expected 'XIAO-C5-OK:<vbat>:1' on USART1 TX, got {uart_str!r}"
        print(f"✔ E2E user app peripheral checks (PB12 LED, PE2 D8, PB8 D11, PA15 Battery, ADC1, TIM2 PWM, FDCAN2 TX, COMP1+DAC1={dac_code}, USART1 TX) PASSED!")

    print("✔ Unicorn Cortex-M33 STM32C5 firmware boot & hardware checks PASSED!")


if __name__ == "__main__":
    main()
