# BBC micro:bit V2

The **BBC micro:bit V2** is a pocket-sized computer powered by a **Nordic nRF52833** (64 MHz ARM Cortex-M4F, 128 KB RAM, 512 KB Flash) featuring a 5×5 LED matrix, two programmable buttons (A & B), a capacitive touch logo, built-in speaker and microphone, accelerometer/magnetometer, and 2.4 GHz radio.

```sim
basic.showIcon(IconNames.Heart)
```

```package
microbit-v2
```

## Onboard Peripherals

| Peripheral | Pin / Mapping | Notes |
| --- | --- | --- |
| 5×5 LED Matrix | Rows `P0_21..P0_19`, Cols `P0_28..P0_30` | `basic.showLeds`, `basic.showIcon`, `led.plot` |
| Button A / B | `P5` (`P0_14`) / `P11` (`P0_23`) | `input.buttonA`, `input.buttonB`, `input.buttonsAB` |
| Speaker / Mic | `P0_0` / `P0_5` | Built-in speaker and MEMS microphone |
| Accelerometer | Internal I2C (`P0_16`, `P0_8`) | LSM303AGR 3-axis accelerometer & magnetometer |
| Edge Connector | `P0`–`P20` | GPIO, PWM, ADC (`P0`–`P4`, `P10`), I2C (`P19`/`P20`), SPI (`P13`–`P15`) |

## Example: Flashing Heart + Button A

```typescript
input.buttonA.onEvent(ButtonEvent.Click, function () {
    basic.showString("Hi!")
})

forever(function () {
    basic.showIcon(IconNames.Heart)
    pause(400)
    basic.showIcon(IconNames.SmallHeart)
    pause(400)
})
```
