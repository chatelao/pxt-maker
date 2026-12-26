# Seeed Studio XIAO SAMD21

The [Seeed Studio XIAO SAMD21](https://wiki.seeedstudio.com/Seeeduino-XIAO/) (formerly Seeeduino XIAO) is a thumb-sized development board powered by the Microchip `ATSAMD21G18A-MU` Arm Cortex-M0+ microcontroller running at 48 MHz with 256 KB Flash, 32 KB SRAM, 11 digital/analog pins (10 PWM + 1 DAC on `D0`), native USB-C, and onboard `L`/`RX`/`TX` status LEDs.

```sim
forever(function () {
    pins.LED.digitalWrite(false) // active-low ON
    pause(500)
    pins.LED.digitalWrite(true)  // active-low OFF
    pause(500)
})
```

```package
seeed-xiao-samd21
```

## Flashing (UF2 Bootloader)

1. Connect the XIAO SAMD21 to your computer via USB-C.
2. Quickly short the **RST** pads (top-left of the board) twice using tweezers or a jumper wire to enter bootloader mode. The yellow user LED will pulse and an **Arduino** USB mass-storage drive will appear.
3. Download your `.uf2` file from MakeCode and drag-and-drop it onto the **Arduino** drive.

## Pinout

| Pin | SAMD21 GPIO | Function | Notes |
| --- | --- | --- | --- |
| `D0` | `PA02` | `A0` / `DAC` / GPIO | 10-bit DAC output & ADC input (MakeCode returns 10-bit `0`–`1023`), no hardware PWM, PTC touch (`touchA0`) |
| `D1`–`D3` | `PA04`, `PA10`, `PA11` | `A1`–`A3` / GPIO / PWM | Analog input, digital I/O, hardware PWM (`A1` supports `touchA1`; `A2`/`A3` have no PTC touch) |
| `D4` / `D5` | `PA08` / `PA09` | `A4`/`SDA` / `A5`/`SCL` | Hardware I2C, ADC, PWM (`D4` has no external interrupt) |
| `D6` / `D7` | `PB08` / `PB09` | `A6`/`TX` / `A7`/`RX` | Hardware UART, Jacdac (`D6`), ADC, PWM, PTC touch (`touchA6`/`touchA7`) |
| `D8` / `D9` / `D10` | `PA07` / `PA05` / `PA06` | `A8`/`SCK` / `A9`/`MISO` / `A10`/`MOSI` | Hardware SPI, ADC, PWM, PTC touch (`touchA8`–`touchA10`) |
| `LED` | `PA17` | Yellow user LED (`L`) | Active-low (`false` = ON, `true` = OFF) |
| `RXLED` / `TXLED` | `PA18` / `PA19` | Blue status LEDs | Active-low |

## Hardware Notes

- **ADC resolution:** MakeCode's `core---samd` driver configures the SAMD21 ADC for 10-bit reads (`0`–`1023`).
- **Interrupts:** `D4` (`PA08`) does not support external interrupts. `D5` (`PA09`) and `D7` (`PB09`) share `EXTINT9`, so they cannot both have pin-edge interrupts active at the same time.
- **I2C & SPI SERCOM allocation:** MakeCode's `core---samd/i2c.cpp` routes `D4`/`D5` I2C to `SERCOM2` (avoiding `SERCOM0`, which is used by `D8`/`D9`/`D10` SPI) and reserves it in `used_sercoms[]`, so hardware I2C and hardware SPI can be used simultaneously.

## See Also

- [Seeed Studio XIAO SAMD21 Wiki](https://wiki.seeedstudio.com/Seeeduino-XIAO/)
