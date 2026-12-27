// Enable power rail (GPIO23) for the onboard WS2812 RGB NeoPixel at startup
pins.NEOPIXEL_POWER.digitalWrite(true);
// Configure generic battery monitor: GP29 (ADC3), GP19 active-high enable, 2:1 divider
battery.configure(pins.ADC_BAT, pins.ADC_BAT_EN, false, 2, 1, 3300, 1023, false);
