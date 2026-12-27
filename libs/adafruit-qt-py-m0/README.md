# Adafruit QT Py SAMD21

Support for the [Adafruit QT Py SAMD21](https://learn.adafruit.com/adafruit-qt-py) (`ATSAMD21E18A`, Arm Cortex-M0+ at 48 MHz, 256 KB Flash, 32 KB SRAM, onboard RGB NeoPixel, STEMMA QT I2C connector, and native USB-C).

## Features

- 11 digital GPIO pins (`D0`–`D10`), 9 analog inputs (`A0`–`A3`, `A6`–`A10`; 10-bit ADC in MakeCode `core---samd`), 10-bit DAC on `D0`/`A0`, 9 hardware PWM outputs (`D2`–`D10`)
- 6 PTC capacitive touch inputs (`touchA0`–`touchA3`, `touchA6`, `touchA7`)
- Onboard RGB NeoPixel on `D11` (`PA18`) with power rail enable on `D12` (`PA15`, automatically enabled at startup by `init.ts`)
- Hardware I2C / STEMMA QT (`SDA` = `D4`/`PA16`, `SCL` = `D5`/`PA17`, `SERCOM1`), UART (`TX` = `D6`/`PA06`, `RX` = `D7`/`PA07`, `SERCOM0`), and SPI (`SCK` = `D8`/`PA11`, `MISO` = `D9`/`PA09`, `MOSI` = `D10`/`PA10`, `SERCOM2`)
- UF2 bootloader (`QTPY_BOOT`, family ID `0x68ed2b88`, start address `0x2000`)

## Note on Optional SPI Flash

Standard QT Py SAMD21 boards ship without SPI flash, but include an unpopulated SOIC-8 footprint on the back (`SPI1`: `SCK1` = `PA23`, `MISO1` = `PA19`, `MOSI1` = `PA22`, `CS` = `PA08`).
