# Seeed Studio XIAO nRF52840 Sense

Support for the [Seeed Studio XIAO nRF52840 Sense](https://wiki.seeedstudio.com/XIAO_BLE/) (Nordic `nRF52840`, Arm Cortex-M4F @ 64 MHz, 1 MB Flash + 2 MB QSPI Flash, 256 KB RAM, BLE / 2.4 GHz radio, onboard PDM microphone, 6-axis `LSM6DS3TR-C` IMU, 3-in-1 active-low RGB LED, and BQ25101 LiPo charger).

## Reusable Hardware Modules

- **`analog-frontend---nrf52`**: Hardware `COMP` peripheral (`AIN0` = `D0`/`P0.02`, `AIN1` = `D1`/`P0.03`, external ref `AIN2` = `D4`/`P0.04`, internal 1.2 V ref, 64-step `VDD` threshold ladder, edge interrupts). No hardware OpAmp on nRF52840.
- **`battery---adc`**: Configured automatically in `init.ts` on `P0.31` (`AIN7`, 1 MΩ/510 kΩ divider = `1510:510`) with active-low enable `P0.14` kept LOW per Seeed wiki Q3.
- **`microphone`**: Onboard PDM microphone (`NRF52PDM`, `DATA` = `P0.16`, `CLK` = `P1.00`, power enable `P1.10` turned ON automatically in `init.ts`).
- **`radio` / `radio-broadcast`**: Nordic 2.4 GHz radio.
- **Onboard IMU (`LSM6DS3TR-C`)**: Control pins `IMU_POWER` (`P1.08`) and `IMU_INT1` (`P0.11`) are exposed (internal I2C `SDA` = `P0.07`, `SCL` = `P0.27`); `codal-nrf52` does not include a built-in `LSM6DS3TR-C` driver yet.
