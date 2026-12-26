# Seeed Studio XIAO STM32C5

The [Seeed Studio XIAO STM32C5](https://wiki.seeedstudio.com/xiao_stm32c5_getting_started/) is a thumb-sized development board powered by the STMicroelectronics `STM32C5A3CG` Arm Cortex-M33 microcontroller running at 144 MHz with 1 MB internal Flash, 256 KB SRAM, 16 MB external Flash, dual native CAN FD controllers (one with an onboard TCAN3403-Q1 transceiver), a heated LSM6DS3TR-C 6-axis IMU, and USB-C.

```sim
forever(function () {
    pins.LED.digitalWrite(true)
    pause(500)
    pins.LED.digitalWrite(false)
    pause(500)
})
```

```package
seeed-xiao-stm32c5
```

## Flashing

Quickly double-tap the **Reset** button on the XIAO STM32C5 to mount the `XIAOC5BOOT` TinyUF2 mass-storage drive, then drag and drop the downloaded `.uf2` file onto it.

## Pinout

- `D0`..`D3`: Analog inputs (`A0`..`A3`) and digital I/O (`PA0`..`PA3`; hardware PWM on `D0` `TIM2_CH1` and `D3` `TIM2_CH4`)
- `D4` / `D5`: I2C1 (`SDA` `PB7` / `SCL` `PB6`)
- `D6` / `D7`: USART1 (`TX` `PA9` / `RX` `PA10`)
- `D8` / `D9` / `D10`: SPI3 (`SCK` `PE2` / `MISO` `PB0` / `MOSI` `PB15`)
- `LED`: Green user LED (`PB12`, active-low)
- `D11`..`D15` (rear pogo pads): `FDCAN1` (`PB8`/`PB9`), `FDCAN2` (`PB5`/`PB13`), `CAN_STB` (`PB14`)
- Onboard peripherals: `FDCAN2` + `TCAN3403-Q1` (`can` package), heated `LSM6DS3TR-C` IMU (`heated-imu` package: `I2C2` `PB4`/`PB3`, `INT1` `PC13`, heater `PA8`), LiPo battery monitor (`battery` package: `BAT_EN` `PA15`, `BAT_READ` `PA4`), hardware analog comparator `COMP1` + 12-bit `DAC1` threshold (`analog-frontend` package: `IN+` `PA0`/`A0`, `IN-` `PA1`/`A1` or `VREFINT` or `DAC1_CH1`)

## See Also

- [Seeed Studio XIAO STM32C5 Wiki](https://wiki.seeedstudio.com/xiao_stm32c5_getting_started/)
