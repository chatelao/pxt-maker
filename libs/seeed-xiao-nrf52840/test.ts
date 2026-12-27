// Smoke tests for Seeed Studio XIAO nRF52840 (RGB LED, GPIO, ADC, battery---adc, COMP, radio, I2C, SPI)

// 3-in-1 active-low RGB LED
pins.LED_R.digitalWrite(false);
pins.LED_G.digitalWrite(true);
pins.LED_B.digitalWrite(true);
pins.LED_R.digitalWrite(true);

// GPIO & ADC
pins.D6.digitalWrite(true);
let a0 = pins.A0.analogRead();

// Generic battery---adc monitor (P0.31 / P0.14 kept LOW)
let vbat = battery.voltageMv();
let pct = battery.percent();
let low = battery.isLow();

// Reusable analog-frontend---nrf52 hardware COMP comparator (no OpAmp on nRF52840)
comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC, ComparatorFilter.Medium, false);
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650);
let cmpOut = comparator.output(ComparatorChannel.Comp0);
comparator.stop(ComparatorChannel.Comp0);

// 2.4 GHz Radio
radio.setGroup(1);
radio.sendNumber(a0 + vbat + pct + (low ? 1 : 0) + (cmpOut ? 1 : 0));

// I2C & SPI
let b = pins.i2cReadNumber(0x40, NumberFormat.UInt8LE, false);
pins.spiWrite(0xaa + (b & 0));
