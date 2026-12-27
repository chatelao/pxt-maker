# Seeed Studio XIAO RP2350

The [Seeed Studio XIAO RP2350](https://wiki.seeedstudio.com/xiao_rp2350_arduino/) is a thumb-sized development board powered by the Raspberry Pi RP2350 (dual Arm Cortex-M33 @ 150 MHz with FPU, 520 KB SRAM, 2 MB Flash) with 19 multifunction GPIOs (11 edge pads + 8 bottom pads), an onboard WS2812 RGB NeoPixel, a yellow user LED, and a built-in battery voltage monitor.

```sim
forever(function () {
    pins.LED.digitalWrite(false) // active-low ON
    pixel.setColor(0x00ff00)
    pause(500)
    pins.LED.digitalWrite(true)  // active-low OFF
    pixel.setColor(0x000000)
    pause(500)
})
```

```package
seeed-xiao-rp2350
```

## Flashing (UF2 Bootloader)

1. Hold the **B** (BOOT) button while connecting USB-C (or hold **B**, click **R**, then release **B**).
2. A **RP2350** USB mass-storage drive will appear.
3. Download your `.uf2` file from MakeCode and drag-and-drop it onto the **RP2350** drive.

## Pinout

| Pin | RP2350 GPIO | Function | Notes |
| --- | --- | --- | --- |
| `D0`–`D2` | `GP26`–`GP28` | `A0`–`A2` / ADC / PWM | 3 external ADC inputs + digital I/O + PWM |
| `D3` | `GP5` | `SPI0_CSn` / PWM | General-purpose digital/PWM |
| `D4` / `D5` | `GP6` / `GP7` | `SDA1` / `SCL1` | Default I2C1 bus |
| `D6` / `D7` | `GP0` / `GP1` | `TX0` / `RX0` | Default UART0, Jacdac (`D6`) |
| `D8` / `D9` / `D10` | `GP2` / `GP4` / `GP3` | `SCK0` / `MISO0` / `MOSI0` | Default SPI0 bus |
| `D11` / `D12` | `GP21` / `GP20` | `RX1` / `TX1` | Bottom pads (UART1) |
| `D13` / `D14` | `GP17` / `GP16` | `SCL0` / `SDA0` | Bottom pads (I2C0) |
| `D15`–`D18` | `GP11`, `GP12`, `GP10`, `GP9` | `SPI1` (`MOSI1`/`MISO1`/`SCK1`/`CS1`) | Bottom pads |
| `LED` | `GP25` | Yellow user LED | Active-low (`false` = ON, `true` = OFF) |
| `NEOPIXEL` | `GP22` | Onboard WS2812 RGB LED | Powered by `GP23` (`NEOPIXEL_POWER`, auto-enabled in `init.ts`) |
| `ADC_BAT` / `ADC_BAT_EN` | `GP29` / `GP19` | Battery monitor (2:1 divider) | Exposed via generic `battery---adc` (`battery.voltageMv()`, `battery.percent()`) |

## Hardware Notes

- **Battery monitor:** Uses the reusable `battery---adc` package configured in `init.ts` (`GP19` driven HIGH only while sampling to avoid quiescent drain).
- **OpAmp / Comparator:** RP2350 has no hardware OPAMP or analog comparator peripheral.
- **Security & PIO:** The chip includes OTP, Secure Boot, TrustZone, and programmable I/O (PIO) blocks; not yet wrapped in high-level MakeCode blocks.

## See Also

- [Seeed Studio XIAO RP2350 Wiki](https://wiki.seeedstudio.com/xiao_rp2350_arduino/)
