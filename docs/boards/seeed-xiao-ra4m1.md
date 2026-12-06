# Seeed Studio XIAO RA4M1

The [Seeed Studio XIAO RA4M1](https://wiki.seeedstudio.com/getting_started_xiao_ra4m1/) is a thumb-sized development board powered by the Renesas R7FA4M1AB3CNE Arm Cortex-M4F microcontroller running at 48 MHz with 256 KB Flash, 32 KB SRAM, an onboard WS2812 RGB LED, 14-bit ADC, and USB-C.

```sim
forever(function() {

})
```

```package
seeed-xiao-ra4m1
```

## Flashing

Connect the XIAO RA4M1 via USB-C and click **Download** to flash directly via WebUSB DFU (or double-tap / hold `BOOT` while pressing `RESET` to enter DFU mode).

## Pinout

- `D0`..`D3`, `D5`: Analog inputs (`A0`..`A3`, `A5`)
- `D4` / `D5`: I2C (`SDA` / `SCL`)
- `D6` / `D7`: UART (`TX` / `RX`)
- `D8` / `D9` / `D10`: SPI (`SCK` / `MISO` / `MOSI`)
- `LED`: User LED (`P011`, active-low)
- `NEOPIXEL`: Onboard WS2812 RGB LED (`P112`, power enabled via `P500`)
- `OpAmp 0`: `D1` (`IN+` / `P000`), `D2` (`IN-` / `P001`), `D3` (`OUT` / `P002`, `A3`)
- `Comparator 0` / `DAC12`: `D5` (`CMP0 IN+` / `P100`), `D0` (`DAC12` threshold output `DA0` / `P014`)

## See Also

- [Tutorial: OpAmp Signal Amplifier](/projects/seeed/opamp-tutorial)
- [Tutorial: Comparator Threshold Detector](/projects/seeed/comparator-tutorial)
- [Seeed Studio XIAO RA4M1 Wiki](https://wiki.seeedstudio.com/getting_started_xiao_ra4m1/)
