namespace config {
    // Onboard NeoPixel (data = PA18 / D11, power enable = PA15 / D12 active-high)
    export const PIN_NEOPIXEL = DAL.PA18;
    export const NUM_NEOPIXELS = 1;
    export const PIN_D11 = PIN_NEOPIXEL;
    export const PIN_D12 = DAL.PA15;

    // Edge pins D0..D10 mapped to ATSAMD21E18A GPIOs (matches Adafruit qtpy_m0 variant)
    export const PIN_D0 = DAL.PA02; // A0, DAC (no PWM)
    export const PIN_D1 = DAL.PA03; // A1, AREF (no PWM)
    export const PIN_D2 = DAL.PA04; // A2, PWM
    export const PIN_D3 = DAL.PA05; // A3, PWM
    export const PIN_D4 = DAL.PA16; // SDA / STEMMA QT, PWM (no ADC)
    export const PIN_D5 = DAL.PA17; // SCL / STEMMA QT, PWM (no ADC)
    export const PIN_D6 = DAL.PA06; // A6, TX, PWM
    export const PIN_D7 = DAL.PA07; // A7, RX, PWM
    export const PIN_D8 = DAL.PA11; // A8, SCK, PWM
    export const PIN_D9 = DAL.PA09; // A9, MISO, PWM
    export const PIN_D10 = DAL.PA10; // A10, MOSI, PWM

    // Analog inputs (D4/SDA and D5/SCL do not support ADC on QT Py SAMD21)
    export const PIN_A0 = PIN_D0;
    export const PIN_A1 = PIN_D1;
    export const PIN_A2 = PIN_D2;
    export const PIN_A3 = PIN_D3;
    export const PIN_A6 = PIN_D6;
    export const PIN_A7 = PIN_D7;
    export const PIN_A8 = PIN_D8;
    export const PIN_A9 = PIN_D9;
    export const PIN_A10 = PIN_D10;

    // Default I2C (SERCOM1, shared with STEMMA QT), UART (SERCOM0), and SPI (SERCOM2) pins
    export const PIN_SDA = PIN_D4;
    export const PIN_SCL = PIN_D5;
    export const PIN_TX = PIN_D6;
    export const PIN_RX = PIN_D7;
    export const PIN_SCK = PIN_D8;
    export const PIN_MISO = PIN_D9;
    export const PIN_MOSI = PIN_D10;

    // Jacdac single-wire serial
    export const PIN_JACK_TX = PIN_TX;
}
