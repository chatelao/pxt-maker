namespace config {
    // Edge pins D0..D10 mapped to STM32C5A3CG pins (encoded as (port << 4) | pin)
    export const PIN_D0 = DAL.PA_0  // PA0 (ADC1_IN0, TIM2_CH1)
    export const PIN_D1 = DAL.PA_1  // PA1 (ADC1_IN1)
    export const PIN_D2 = DAL.PA_2  // PA2 (ADC1_IN2)
    export const PIN_D3 = DAL.PA_3  // PA3 (ADC1_IN3, TIM2_CH4)
    export const PIN_D4 = DAL.PB_7  // PB7 (I2C1_SDA)
    export const PIN_D5 = DAL.PB_6  // PB6 (I2C1_SCL)
    export const PIN_D6 = DAL.PA_9  // PA9 (USART1_TX)
    export const PIN_D7 = DAL.PA_10 // PA10 (USART1_RX)
    export const PIN_D8 = DAL.PE_2  // PE2 (SPI3_SCK)
    export const PIN_D9 = DAL.PB_0  // PB0 (SPI3_MISO)
    export const PIN_D10 = DAL.PB_15 // PB15 (SPI3_MOSI)

    // Analog inputs (A0..A3)
    export const PIN_A0 = PIN_D0
    export const PIN_A1 = PIN_D1
    export const PIN_A2 = PIN_D2
    export const PIN_A3 = PIN_D3

    // Default I2C1, USART1, and SPI3 pins
    export const PIN_SDA = PIN_D4
    export const PIN_SCL = PIN_D5
    export const PIN_TX = PIN_D6
    export const PIN_RX = PIN_D7
    export const PIN_SCK = PIN_D8
    export const PIN_MISO = PIN_D9
    export const PIN_MOSI = PIN_D10

    // Onboard User LED (green, active-low on PB12)
    export const PIN_LED = DAL.PB_12 | DAL.CFG_PIN_CONFIG_ACTIVE_LO

    // Rear pogo pads D11..D15 (FDCAN1 / FDCAN2 / CAN_STB)
    export const PIN_D11 = DAL.PB_8  // PB8  (FDCAN1_RX)
    export const PIN_D12 = DAL.PB_9  // PB9  (FDCAN1_TX)
    export const PIN_D13 = DAL.PB_5  // PB5  (FDCAN2_RX, onboard TCAN3403-Q1)
    export const PIN_D14 = DAL.PB_13 // PB13 (FDCAN2_TX, onboard TCAN3403-Q1)
    export const PIN_D15 = DAL.PB_14 // PB14 (CAN_STB, active-high standby)

    // Onboard peripheral pins managed by dedicated CODAL drivers:
    //   BAT_EN = DAL.PA_15, BAT_READ = DAL.PA_4 (ADC1_IN4, VBAT / 2)
    //   IMU_SDA = DAL.PB_4 (I2C2_SDA), IMU_SCL = DAL.PB_3 (I2C2_SCL), IMU_INT = DAL.PC_13, IMU_HEATER = DAL.PA_8 (TIM1_CH1)
}
