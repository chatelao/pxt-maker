# Seeed Studio XIAO nRF52840 Sense

The [Seeed Studio XIAO nRF52840 Sense](https://wiki.seeedstudio.com/XIAO_BLE/) extends the [XIAO nRF52840](/boards/seeed-xiao-nrf52840) with an onboard PDM digital microphone and a 6-axis `LSM6DS3TR-C` IMU.

```sim
forever(function () {
    pins.LED.digitalWrite(false) // active-low ON
    pause(500)
    pins.LED.digitalWrite(true)  // active-low OFF
    pause(500)
})
```

```package
seeed-xiao-nrf52840-sense
```

## Flashing (UF2 Bootloader)

1. Connect the XIAO nRF52840 Sense via USB-C.
2. Double-tap the **R** (Reset) button to enter bootloader mode. A **XIAO-SENSE** USB mass-storage drive will appear.
3. Download your `.uf2` file from MakeCode and drag-and-drop it onto **XIAO-SENSE**.

## Extra Sense Hardware

| Component | Pins | MakeCode Support |
| --- | --- | --- |
| PDM Microphone | `DATA` = `P0.16`, `CLK` = `P1.00`, `PWR` = `P1.10` | `microphone` (`input.soundLevel()`), power enabled automatically in `init.ts` |
| 6-Axis IMU (`LSM6DS3TR-C`) | `PWR` = `P1.08`, `INT1` = `P0.11`, internal I2C `P0.07`/`P0.27` | `pins.IMU_POWER` & `pins.IMU_INT1` exposed (no built-in `LSM6DS3TR-C` driver in `codal-nrf52` yet) |

All edge pins, RGB LED, `battery---adc` monitor (`P0.31`/`P0.14`), and `analog-frontend---nrf52` hardware `COMP` comparator match [XIAO nRF52840](/boards/seeed-xiao-nrf52840).

## See Also

- [Seeed Studio XIAO nRF52840 Sense Wiki](https://wiki.seeedstudio.com/XIAO_BLE/)
