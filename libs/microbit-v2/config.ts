namespace config {
    export const DEFAULT_BUTTON_MODE = DAL.BUTTON_ACTIVE_LOW_PULL_UP;

    // Timer allocation: TIMER1, TIMER2, TIMER4, TIMER3 (leave TIMER0 free for Radio)
    export const TIMERS_TO_USE = 0x11121413;

    // Onboard Buttons
    export const PIN_BTN_A = DAL.P0_14;
    export const PIN_BTN_B = DAL.P0_23;

    // Edge Connector Pins (P0..P20)
    export const PIN_P0 = DAL.P0_2;
    export const PIN_P1 = DAL.P0_3;
    export const PIN_P2 = DAL.P0_4;
    export const PIN_P3 = DAL.P0_31;
    export const PIN_P4 = DAL.P0_28;
    export const PIN_P5 = DAL.P0_14;
    export const PIN_P6 = DAL.P1_5;
    export const PIN_P7 = DAL.P0_11;
    export const PIN_P8 = DAL.P0_10;
    export const PIN_P9 = DAL.P0_9;
    export const PIN_P10 = DAL.P0_30;
    export const PIN_P11 = DAL.P0_23;
    export const PIN_P12 = DAL.P0_12;
    export const PIN_P13 = DAL.P0_17;
    export const PIN_P14 = DAL.P0_1;
    export const PIN_P15 = DAL.P0_13;
    export const PIN_P16 = DAL.P1_2;
    export const PIN_P19 = DAL.P0_26;
    export const PIN_P20 = DAL.P1_0;

    // Analog aliases
    export const PIN_A0 = PIN_P0;
    export const PIN_A1 = PIN_P1;
    export const PIN_A2 = PIN_P2;
    export const PIN_A3 = PIN_P3;
    export const PIN_A4 = PIN_P4;
    export const PIN_A5 = PIN_P10;

    // Digital aliases
    export const PIN_D0 = PIN_P0;
    export const PIN_D1 = PIN_P1;
    export const PIN_D2 = PIN_P2;

    // I2C & SPI (Edge Connector)
    export const PIN_SCL = PIN_P19;
    export const PIN_SDA = PIN_P20;
    export const PIN_SCK = PIN_P13;
    export const PIN_MISO = PIN_P14;
    export const PIN_MOSI = PIN_P15;

    // USB Serial (DAPLink)
    export const PIN_TX = DAL.P0_6;
    export const PIN_RX = DAL.P1_8;

    // Speaker & Microphone
    export const PIN_SPEAKER_AMP = DAL.P0_0;
    export const PIN_JACK_SND = DAL.P0_0;
    export const PIN_MICROPHONE = DAL.P0_5;

    // Internal I2C & Accelerometer (LSM303AGR)
    export const PIN_ACCELEROMETER_SDA = DAL.P0_16;
    export const PIN_ACCELEROMETER_SCL = DAL.P0_8;
    export const PIN_ACCELEROMETER_INT = DAL.P0_25;
}
