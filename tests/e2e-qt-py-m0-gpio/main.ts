// End-to-end firmware test for Adafruit QT Py SAMD21 (Renode Cortex-M0+):
//   - init.ts automatically enables NEOPIXEL_POWER (PA15) HIGH at startup
//   - Drive D1 (PA03), D2 (PA04), D4 (PA16), D6 (PA06), D10 (PA10) HIGH
//   - Trigger onboard NeoPixel (PA18) output
pins.D1.digitalWrite(true);
pins.D2.digitalWrite(true);
pins.D4.digitalWrite(true);
pins.D6.digitalWrite(true);
pins.D10.digitalWrite(true);
pixel.setColor(0x00ff00);

forever(function () {
    pause(200);
});
