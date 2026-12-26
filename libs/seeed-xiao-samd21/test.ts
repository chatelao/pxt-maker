// Comprehensive XIAO SAMD21 peripheral verification

// 1. Onboard LEDs (active-low: yellow user LED L=PA17, RX=PA18, TX=PA19)
pins.LED.digitalWrite(false);
pause(50);
pins.LED.digitalWrite(true);
pins.RXLED.digitalWrite(true);
pins.TXLED.digitalWrite(true);

// 2. External WS2812B Strip on D10
const strip = light.createStrip(pins.D10, 8);
strip.setBrightness(32);
strip.setAll(Colors.Green);

// 3. Digital I/O & Edge Interrupts (D0 = PA02)
pins.D0.setPull(PinPullMode.PullUp);
let d0Val = pins.D0.digitalRead();
pins.D0.onEvent(PinEvent.Rise, () => {
    pins.LED.digitalWrite(false);
});

// 4. 10-bit ADC (A0..A10; core---samd configures ADC_CTRLB_RESSEL_10BIT_Val)
let adc0 = pins.A0.analogRead();
let adc1 = pins.A1.analogRead();
let adc2 = pins.A2.analogRead();
let adc3 = pins.A3.analogRead();
let adc4 = pins.A4.analogRead();

// 4b. PTC capacitive touch pins (A0, A1, A6..A10; A2/A3 are NO_TOUCH on SAMD21)
let t0 = input.touchA0.isPressed();
let t1 = input.touchA1.isPressed();
let t6 = input.touchA6.isPressed();

// 5. PWM & Servo (D1..D10)
pins.D2.analogWrite(512);
pins.D4.analogSetPeriod(20000);
pins.D4.servoWrite(90);
pins.D4.servoSetPulse(1500);

// 6. Serial Console Output
console.log("XIAO SAMD21 OK");
console.logValue("a0", adc0);

// 7. Hardware I2C (SDA=D4/PA08, SCL=D5/PA09)
pins.i2cWriteNumber(0x3c, 0x00, NumberFormat.UInt8BE);
let i2cData = pins.i2cReadBuffer(0x3c, 2);

// 8. Hardware SPI (MOSI=D10/PA06, MISO=D9/PA05, SCK=D8/PA07)
pins.spiFrequency(1000000);
pins.spiMode(0);
let spiRx = pins.spiWrite(0x9f);
