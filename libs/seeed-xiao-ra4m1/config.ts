namespace config {
    // Edge pins D0..D10 mapped to Renesas RA4M1 pins (encoded as (port << 4) | pin)
    export const PIN_D0 = 0x0E // P014 (AN009, DAC)
    export const PIN_D1 = 0x00 // P000 (AN000)
    export const PIN_D2 = 0x01 // P001 (AN001)
    export const PIN_D3 = 0x02 // P002 (AN002)
    export const PIN_D4 = 0x26 // P206 (SDA1)
    export const PIN_D5 = 0x10 // P100 (SCL1, AN022)
    export const PIN_D6 = 0x32 // P302 (TXD2)
    export const PIN_D7 = 0x31 // P301 (RXD2)
    export const PIN_D8 = 0x1B // P111 (SPI1_SCK)
    export const PIN_D9 = 0x1A // P110 (SPI1_MISO)
    export const PIN_D10 = 0x19 // P109 (SPI1_MOSI)

    // Analog inputs (A0..A3, A5)
    export const PIN_A0 = PIN_D0
    export const PIN_A1 = PIN_D1
    export const PIN_A2 = PIN_D2
    export const PIN_A3 = PIN_D3
    export const PIN_A5 = PIN_D5

    // Default I2C1, UART2, and SPI1 pins
    export const PIN_SDA = PIN_D4
    export const PIN_SCL = PIN_D5
    export const PIN_TX = PIN_D6
    export const PIN_RX = PIN_D7
    export const PIN_SCK = PIN_D8
    export const PIN_MISO = PIN_D9
    export const PIN_MOSI = PIN_D10

    // Onboard User LED (orange, active-low on P011)
    export const PIN_LED = 0x0B | DAL.CFG_PIN_CONFIG_ACTIVE_LO

    // Onboard WS2812 RGB LED (data = P112, power enable = P500)
    export const PIN_NEOPIXEL = 0x1C // P112
    export const NUM_NEOPIXELS = 1
    export const PIN_P11 = 0x50 // P500 (RGB_EN, active-high)
}
