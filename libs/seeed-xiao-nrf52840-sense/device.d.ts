declare namespace pins {
    // 3-in-1 active-low RGB user LED
    //% fixedInstance shim=pxt::getPin(PIN_LED)
    const LED: PwmOnlyPin;
    //% fixedInstance shim=pxt::getPin(PIN_LED_R)
    const LED_R: PwmOnlyPin;
    //% fixedInstance shim=pxt::getPin(PIN_LED_G)
    const LED_G: PwmOnlyPin;
    //% fixedInstance shim=pxt::getPin(PIN_LED_B)
    const LED_B: PwmOnlyPin;

    // Battery management
    //% fixedInstance shim=pxt::getPin(PIN_P31)
    const BAT_ADC: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_P14)
    const BAT_ENABLE: DigitalInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_P13)
    const CHARGING_CURRENT: DigitalInOutPin;

    // Sense onboard sensor power / interrupt control
    //% fixedInstance shim=pxt::getPin(PIN_D12)
    const MIC_POWER: DigitalInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D11)
    const IMU_POWER: DigitalInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_P11)
    const IMU_INT1: DigitalInOutPin;

    // Edge pins D0..D10
    //% fixedInstance shim=pxt::getPin(PIN_D0)
    const D0: AnalogInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D1)
    const D1: AnalogInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D2)
    const D2: AnalogInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D3)
    const D3: AnalogInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D4)
    const D4: AnalogInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D5)
    const D5: AnalogInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D6)
    const D6: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D7)
    const D7: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D8)
    const D8: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D9)
    const D9: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D10)
    const D10: PwmPin;

    // Analog inputs
    //% fixedInstance shim=pxt::getPin(PIN_A0)
    const A0: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A1)
    const A1: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A2)
    const A2: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A3)
    const A3: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A4)
    const A4: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A5)
    const A5: AnalogInPin;

    // Buses
    //% fixedInstance shim=pxt::getPin(PIN_TX)
    const TX: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_RX)
    const RX: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_MISO)
    const MISO: DigitalInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_MOSI)
    const MOSI: DigitalInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_SCK)
    const SCK: DigitalInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_SCL)
    const SCL: DigitalInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_SDA)
    const SDA: DigitalInOutPin;
}
