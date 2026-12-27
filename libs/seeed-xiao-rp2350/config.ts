namespace config {
    // Classic 14-pin edge headers D0..D10 mapped to RP2350 GPIOs
    export const PIN_D0 = 26 // A0 (ADC0)
    export const PIN_D1 = 27 // A1 (ADC1)
    export const PIN_D2 = 28 // A2 (ADC2)
    export const PIN_D3 = 5  // SPI0_CSn
    export const PIN_D4 = 6  // SDA1
    export const PIN_D5 = 7  // SCL1
    export const PIN_D6 = 0  // TX0
    export const PIN_D7 = 1  // RX0
    export const PIN_D8 = 2  // SPI0_SCK
    export const PIN_D9 = 4  // SPI0_MISO
    export const PIN_D10 = 3 // SPI0_MOSI

    // 8 bottom expansion pads D11..D18
    export const PIN_D11 = 21 // RX1
    export const PIN_D12 = 20 // TX1
    export const PIN_D13 = 17 // SCL0
    export const PIN_D14 = 16 // SDA0
    export const PIN_D15 = 11 // SPI1_MOSI
    export const PIN_D16 = 12 // SPI1_MISO
    export const PIN_D17 = 10 // SPI1_SCK
    export const PIN_D18 = 9  // SPI1_CSn

    // Analog inputs (ADC0..ADC2 on edge pads, ADC3 = battery divider)
    export const PIN_A0 = PIN_D0
    export const PIN_A1 = PIN_D1
    export const PIN_A2 = PIN_D2
    export const PIN_P29 = 29 // ADC_BAT (ADC3)
    export const PIN_P19 = 19 // ADC_BAT_EN (active-high)

    // Default I2C1, UART0, and SPI0 pins
    export const PIN_SDA = PIN_D4
    export const PIN_SCL = PIN_D5
    export const PIN_TX = PIN_D6
    export const PIN_RX = PIN_D7
    export const PIN_SCK = PIN_D8
    export const PIN_MISO = PIN_D9
    export const PIN_MOSI = PIN_D10

    // Yellow User LED (active-low on GPIO25)
    export const PIN_LED = 25 | DAL.CFG_PIN_CONFIG_ACTIVE_LO

    // Onboard WS2812 RGB NeoPixel (data = GPIO22, power enable = GPIO23 active-high)
    export const PIN_NEOPIXEL = 22
    export const NUM_NEOPIXELS = 1
    export const PIN_P23 = 23

    // Jacdac single-wire serial
    export const PIN_JACK_TX = PIN_D6
}
