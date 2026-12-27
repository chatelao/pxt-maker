# Seeed Studio XIAO RP2350

Support for the [Seeed Studio XIAO RP2350](https://wiki.seeedstudio.com/xiao_rp2350_arduino/) (dual Arm Cortex-M33 @ 150 MHz, 520 KB SRAM, 2 MB Flash, 19 multifunction GPIOs, onboard WS2812 RGB NeoPixel, yellow user LED, and switched battery voltage monitor).

## Reusable Hardware Modules

- **`battery---adc`**: Configured automatically in `init.ts` on `GP29` (`ADC3`, 2:1 divider) with active-high enable on `GP19`. Use `battery.voltageMv()`, `battery.percent()`, and `battery.isLow()`.
- **`pixel` / `light`**: Onboard WS2812 RGB NeoPixel on `GP22` with power rail on `GP23` (automatically enabled at startup by `init.ts`).
- **OpAmp / Comparator**: RP2350 does not include hardware OpAmp or analog comparator peripherals.
