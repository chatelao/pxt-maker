// Smoke tests for Adafruit QT Py SAMD21 (pixel, light, GPIO, ADC, PWM, touch, Serial, I2C, SPI)

// Onboard RGB NeoPixel (PA18, powered by PA15 via init.ts)
pixel.setBrightness(32);
pixel.setColor(0x00ff00);
pixel.setColor(0x000000);

// External WS2812B strip on D2
let strip = light.createStrip(pins.D2, 8);
strip.setAll(0x0000ff);

// Digital I/O & NeoPixel power rail
pins.NEOPIXEL_POWER.digitalWrite(true);
pins.D1.digitalWrite(true);
let d3 = pins.D3.digitalRead();

// Analog read (10-bit ADC in core---samd) & DAC write on A0
let adc = pins.A0.analogRead();
let adc6 = pins.A6.analogRead();
pins.A0.analogWrite(512);

// PWM output on D2..D10
pins.D4.analogWrite(256);
pins.D10.analogWrite(512);

// Verified PTC capacitive touch pins (PA02..PA07)
let t0 = input.touchA0.isPressed();
let t1 = input.touchA1.isPressed();
let t2 = input.touchA2.isPressed();
let t3 = input.touchA3.isPressed();
let t6 = input.touchA6.isPressed();
let t7 = input.touchA7.isPressed();

// Serial, I2C (STEMMA QT / SERCOM1), and SPI (SERCOM2)
serial.writeLine("QTPY_OK " + d3 + " " + adc + " " + adc6 + " " + t0 + t1 + t2 + t3 + t6 + t7);
let i2cVal = pins.i2cReadNumber(0x40, NumberFormat.UInt8LE, false);
pins.spiWrite(0xaa + (i2cVal & 0));
