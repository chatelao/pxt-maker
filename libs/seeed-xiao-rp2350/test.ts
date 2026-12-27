// Smoke tests for Seeed Studio XIAO RP2350

// Yellow user LED (active-low on GP25)
pins.LED.digitalWrite(false);
pins.LED.digitalWrite(true);

// Onboard WS2812 NeoPixel (GP22, powered by GP23 via init.ts)
pixel.setBrightness(32);
pixel.setColor(0x00ff00);
pixel.setColor(0x000000);

// External NeoPixel strip on D0
let strip = light.createStrip(pins.D0, 8);
strip.setAll(0x0000ff);

// Edge & bottom expansion GPIOs
pins.D1.digitalWrite(true);
pins.D11.digitalWrite(true);
pins.D18.digitalWrite(false);
let a2 = pins.A2.analogRead();

// Generic battery---adc monitor (GP29 / GP19)
let vbat = battery.voltageMv();
let pct = battery.percent();
let low = battery.isLow();

// I2C1, SPI0
let b = pins.i2cReadNumber(0x40, NumberFormat.UInt8LE, false);
pins.spiWrite(0x55 + (b & 0) + (a2 & 0) + (vbat & 0) + (pct & 0) + (low ? 1 : 0));
