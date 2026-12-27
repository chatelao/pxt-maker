# Seeed Studio XIAO nRF52840

The [Seeed Studio XIAO nRF52840](https://wiki.seeedstudio.com/XIAO_BLE/) is a thumb-sized wireless development board powered by the Nordic `nRF52840` Arm Cortex-M4F (64 MHz, 1 MB internal Flash, 2 MB QSPI Flash, 256 KB RAM) with Bluetooth LE / 2.4 GHz radio, NFC pads, a 3-in-1 active-low RGB LED, and a BQ25101 LiPo battery charger.

```sim
forever(function () {
    pins.LED.digitalWrite(false) // active-low ON
    pause(500)
    pins.LED.digitalWrite(true)  // active-low OFF
    pause(500)
})
```

```package
seeed-xiao-nrf52840
```

## Flashing (UF2 Bootloader)

1. Connect the XIAO nRF52840 via USB-C.
2. Double-tap the **R** (Reset) button to enter bootloader mode. A **XIAO-SENSE** USB mass-storage drive will appear.
3. Download your `.uf2` file from MakeCode and drag-and-drop it onto the drive.

## Pinout

| Pin | nRF52840 GPIO | Function | Notes |
| --- | --- | --- | --- |
| `D0` | `P0.02` | `A0` / `AIN0` / `COMP` | Analog input + `COMP` channel 0 (`ComparatorChannel.Comp0`) |
| `D1` | `P0.03` | `A1` / `AIN1` / `COMP` | Analog input + `COMP` channel 1 (`ComparatorChannel.Comp1`) |
| `D2` / `D3` | `P0.28` / `P0.29` | `A2`/`AIN4` / `A3`/`AIN5` | Analog input, digital I/O, PWM |
| `D4` / `D5` | `P0.04` / `P0.05` | `A4`/`SDA`/`AIN2` / `A5`/`SCL`/`AIN3` | Hardware I2C (`D4` is also `COMP` external reference `AIN2`) |
| `D6` / `D7` | `P1.11` / `P1.12` | `TX` / `RX` | Hardware UART |
| `D8` / `D9` / `D10` | `P1.13` / `P1.14` / `P1.15` | `SCK` / `MISO` / `MOSI` | Hardware SPI |
| `LED` / `LED_R` | `P0.26` | Red user LED | Active-low (`false` = ON, `true` = OFF) |
| `LED_G` / `LED_B` | `P0.30` / `P0.06` | Green / Blue user LEDs | Active-low |
| `BAT_ADC` / `BAT_ENABLE` | `P0.31` / `P0.14` | Battery monitor (1 MΩ/510 kΩ divider) | Exposed via generic `battery---adc`; `P0.14` kept LOW for safety |
| `CHARGING_CURRENT` | `P0.13` | BQ25101 charge current | Hi-Z = 50 mA, LOW = 100 mA |

## Hardware Notes

- **Hardware Comparator (`analog-frontend---nrf52`):** Uses the nRF52840 `COMP` peripheral (`0x40013000`) with `AIN0` (`D0`), `AIN1` (`D1`), external reference `AIN2` (`D4`), internal 1.2 V bandgap, or 64-step `VDD` threshold ladder (`0`–`3300 mV`). nRF52840 has no hardware OpAmp.
- **Battery safety (`battery---adc`):** Per Seeed's wiki (Q3), `P0.14` is configured active-low with `keepEnabled = true` so `P0.31` never exceeds its 3.6 V limit during charging.
- **NFC & Charge LED:** `P0.09`/`P0.10` connect to the NFC antenna pads; `P0.17` drives the active-low charge status LED.
- **Sense variant:** For the onboard PDM microphone (`NRF52PDM`) and IMU power pin (`P1.08`), use [`seeed-xiao-nrf52840-sense`](/boards/seeed-xiao-nrf52840-sense).

## See Also

- [Seeed Studio XIAO nRF52840 Wiki](https://wiki.seeedstudio.com/XIAO_BLE/)
