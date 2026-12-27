# Adafruit QT Py SAMD21

The [Adafruit QT Py SAMD21](https://learn.adafruit.com/adafruit-qt-py) is a tiny development board powered by the Microchip `ATSAMD21E18A` Arm Cortex-M0+ microcontroller running at 48 MHz with 256 KB Flash, 32 KB SRAM, 11 digital GPIO pins (9 analog, 9 PWM, 10-bit DAC on `D0`/`A0`), an onboard RGB NeoPixel (powered via `PA15`), a STEMMA QT I2C connector, and native USB-C.

```sim
forever(function () {
    pixel.setColor(0x00ff00)
    pause(500)
    pixel.setColor(0x000000)
    pause(500)
})
```

```package
adafruit-qt-py-m0
```

## Flashing (UF2 Bootloader)

1. Connect the QT Py SAMD21 to your computer via USB-C.
2. Double-tap the **RST** button (top-left of the board) to enter bootloader mode. The onboard NeoPixel will turn green and a **QTPY_BOOT** USB mass-storage drive will appear.
3. Download your `.uf2` file from MakeCode and drag-and-drop it onto the **QTPY_BOOT** drive.

## Pinout

| Pin | SAMD21 GPIO | Function | Notes |
| --- | --- | --- | --- |
| `D0` | `PA02` | `A0` / `DAC` / GPIO | 10-bit DAC output & ADC input (MakeCode returns 10-bit `0`–`1023`), no hardware PWM, PTC touch (`touchA0`) |
| `D1` | `PA03` | `A1` / `AREF` / GPIO | Analog input, no hardware PWM, PTC touch (`touchA1`) |
| `D2` / `D3` | `PA04` / `PA05` | `A2` / `A3` / GPIO / PWM | Analog input, hardware PWM, PTC touch (`touchA2` / `touchA3`) |
| `D4` / `D5` | `PA16` / `PA17` | `SDA` / `SCL` (STEMMA QT) | Hardware I2C (`SERCOM1`), PWM, **no ADC**, no PTC touch |
| `D6` / `D7` | `PA06` / `PA07` | `A6`/`TX` / `A7`/`RX` | Hardware UART (`SERCOM0`), Jacdac (`D6`), ADC, PWM, PTC touch (`touchA6` / `touchA7`) |
| `D8` / `D9` / `D10` | `PA11` / `PA09` / `PA10` | `A8`/`SCK` / `A9`/`MISO` / `A10`/`MOSI` | Hardware SPI (`SERCOM2`), ADC, PWM, no PTC touch |
| `NEOPIXEL` (`D11`) | `PA18` | Onboard RGB NeoPixel | Controlled with `pixel.setColor(...)` or `light` |
| `NEOPIXEL_POWER` (`D12`) | `PA15` | NeoPixel power enable | Active-high; enabled automatically at startup by `init.ts` |

## Hardware Notes

- **No discrete user LED:** Unlike XIAO SAMD21 or Trinket M0, the QT Py SAMD21 has no single-color user LED — use the onboard NeoPixel (`pixel.setColor(...)`). To save power, call `pins.NEOPIXEL_POWER.digitalWrite(false)`.
- **ADC resolution:** While Adafruit's hardware datasheet notes 12-bit ADC capability, MakeCode's `core---samd` driver configures the SAMD21 ADC for 10-bit reads (`0`–`1023`).
- **STEMMA QT pull-ups:** `D4`/`D5` have no onboard pull-up resistors (STEMMA QT breakouts include them on the breakout PCB). For breadboard I2C devices, add 2.2 kΩ–10 kΩ pull-ups to `3V`.
- **Interrupts:** All 11 edge pins have distinct `EXTINT` channels. Only `D0` (`PA02`) and `NEOPIXEL` (`PA18`) share `EXTINT2`.
- **Optional SPI flash:** Standard boards ship without SPI flash; an unpopulated SOIC-8 footprint on the underside connects to `SPI1` (`SCK1` = `PA23`, `MISO1` = `PA19`, `MOSI1` = `PA22`, `CS` = `PA08`).

## See Also

- [Adafruit QT Py SAMD21 Guide](https://learn.adafruit.com/adafruit-qt-py)
