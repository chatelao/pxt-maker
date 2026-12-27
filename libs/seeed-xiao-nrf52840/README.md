# Seeed Studio XIAO nRF52840

Support for the [Seeed Studio XIAO nRF52840](https://wiki.seeedstudio.com/XIAO_BLE/) (Nordic `nRF52840`, Arm Cortex-M4F @ 64 MHz, 1 MB Flash + 2 MB QSPI Flash, 256 KB RAM, BLE / 2.4 GHz radio, NFC, 3-in-1 active-low RGB LED, and BQ25101 LiPo charger).

## Reusable Hardware Modules

- **`analog-frontend---nrf52`**: Hardware `COMP` peripheral (`AIN0` = `D0`/`P0.02`, `AIN1` = `D1`/`P0.03`, external ref `AIN2` = `D4`/`P0.04`, internal 1.2 V ref, 64-step `VDD` threshold ladder, edge interrupts). No hardware OpAmp on nRF52840.
- **`battery---adc`**: Configured automatically in `init.ts` on `P0.31` (`AIN7`, 1 MΩ/510 kΩ divider = `1510:510`) with active-low enable `P0.14` kept LOW per Seeed wiki Q3 so `P0.31` never exceeds 3.6 V during charging.
- **`radio` / `radio-broadcast`**: Nordic 2.4 GHz radio.
