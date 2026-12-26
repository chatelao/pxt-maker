namespace config {
    export const NUM_NEOPIXELS = 0;

    // Edge pins D0..D10 mapped to SAMD21G18A GPIOs
    export const PIN_D0 = DAL.PA02; // A0, DAC
    export const PIN_D1 = DAL.PA04; // A1
    export const PIN_D2 = DAL.PA10; // A2
    export const PIN_D3 = DAL.PA11; // A3
    export const PIN_D4 = DAL.PA08; // A4, SDA
    export const PIN_D5 = DAL.PA09; // A5, SCL
    export const PIN_D6 = DAL.PB08; // A6, TX
    export const PIN_D7 = DAL.PB09; // A7, RX
    export const PIN_D8 = DAL.PA07; // A8, SCK
    export const PIN_D9 = DAL.PA05; // A9, MISO
    export const PIN_D10 = DAL.PA06; // A10, MOSI

    // Analog inputs (all 11 edge pins support ADC on XIAO SAMD21)
    export const PIN_A0 = PIN_D0;
    export const PIN_A1 = PIN_D1;
    export const PIN_A2 = PIN_D2;
    export const PIN_A3 = PIN_D3;
    export const PIN_A4 = PIN_D4;
    export const PIN_A5 = PIN_D5;
    export const PIN_A6 = PIN_D6;
    export const PIN_A7 = PIN_D7;
    export const PIN_A8 = PIN_D8;
    export const PIN_A9 = PIN_D9;
    export const PIN_A10 = PIN_D10;

    // Default I2C, UART, and SPI pins
    export const PIN_SDA = PIN_D4;
    export const PIN_SCL = PIN_D5;
    export const PIN_TX = PIN_D6;
    export const PIN_RX = PIN_D7;
    export const PIN_SCK = PIN_D8;
    export const PIN_MISO = PIN_D9;
    export const PIN_MOSI = PIN_D10;

    // Onboard LEDs (active-low: yellow user L=PA17, blue RX=PA18, blue TX=PA19)
    export const PIN_LED = DAL.PA17 | DAL.CFG_PIN_CONFIG_ACTIVE_LO;
    export const PIN_RXLED = DAL.PA18 | DAL.CFG_PIN_CONFIG_ACTIVE_LO;
    export const PIN_TXLED = DAL.PA19 | DAL.CFG_PIN_CONFIG_ACTIVE_LO;

    // Jacdac single-wire serial
    export const PIN_JACK_TX = PIN_TX;
    export const PIN_JACK_COMMLED = PIN_TXLED;
}
