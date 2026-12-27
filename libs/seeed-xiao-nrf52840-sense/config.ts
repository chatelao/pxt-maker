namespace config {
    // Classic 14-pin edge headers D0..D10 mapped to nRF52840 GPIOs
    export const PIN_D0 = DAL.P0_2;   // A0, AIN0, COMP AIN0
    export const PIN_D1 = DAL.P0_3;   // A1, AIN1, COMP AIN1
    export const PIN_D2 = DAL.P0_28;  // A2, AIN4
    export const PIN_D3 = DAL.P0_29;  // A3, AIN5
    export const PIN_D4 = DAL.P0_4;   // A4, SDA, AIN2, COMP EXTREF
    export const PIN_D5 = DAL.P0_5;   // A5, SCL, AIN3
    export const PIN_D6 = DAL.P1_11;  // TX
    export const PIN_D7 = DAL.P1_12;  // RX
    export const PIN_D8 = DAL.P1_13;  // SCK
    export const PIN_D9 = DAL.P1_14;  // MISO
    export const PIN_D10 = DAL.P1_15; // MOSI

    // Analog inputs
    export const PIN_A0 = PIN_D0;
    export const PIN_A1 = PIN_D1;
    export const PIN_A2 = PIN_D2;
    export const PIN_A3 = PIN_D3;
    export const PIN_A4 = PIN_D4;
    export const PIN_A5 = PIN_D5;

    // Default I2C, UART, and SPI pins
    export const PIN_SDA = PIN_D4;
    export const PIN_SCL = PIN_D5;
    export const PIN_TX = PIN_D6;
    export const PIN_RX = PIN_D7;
    export const PIN_SCK = PIN_D8;
    export const PIN_MISO = PIN_D9;
    export const PIN_MOSI = PIN_D10;

    // 3-in-1 active-low RGB user LED (common anode)
    export const PIN_LED_R = DAL.P0_26 | DAL.CFG_PIN_CONFIG_ACTIVE_LO;
    export const PIN_LED_G = DAL.P0_30 | DAL.CFG_PIN_CONFIG_ACTIVE_LO;
    export const PIN_LED_B = DAL.P0_6 | DAL.CFG_PIN_CONFIG_ACTIVE_LO;
    export const PIN_LED = PIN_LED_R;

    // Battery monitor: P0.31 (AIN7), P0.14 (active-low READ_BAT_ENABLE), P0.13 (charge current)
    export const PIN_P31 = DAL.P0_31;
    export const PIN_P14 = DAL.P0_14;
    export const PIN_P13 = DAL.P0_13;

    // Sense onboard PDM Microphone (NRF52PDM): DATA=P0.16, CLK=P1.00, PWR=P1.10
    export const PIN_MIC_DATA = DAL.P0_16;
    export const PIN_MIC_CLOCK = DAL.P1_0;
    export const PIN_D12 = DAL.P1_10; // MIC_PWR (active-high)

    // Sense onboard LSM6DS3TR-C 6-axis IMU control pins (internal I2C: SDA=P0.07, SCL=P0.27)
    export const PIN_D11 = DAL.P1_8;  // IMU_PWR (active-high)
    export const PIN_P11 = DAL.P0_11; // IMU_INT1
}
