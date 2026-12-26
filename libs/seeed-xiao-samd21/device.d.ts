declare namespace pins {
    //% fixedInstance shim=pxt::getPin(PIN_LED)
    const LED: PwmOnlyPin;
    //% fixedInstance shim=pxt::getPin(PIN_RXLED)
    const RXLED: PwmOnlyPin;
    //% fixedInstance shim=pxt::getPin(PIN_TXLED)
    const TXLED: PwmOnlyPin;

    //% fixedInstance shim=pxt::getPin(PIN_D0)
    const D0: AnalogInOutPin;
    //% fixedInstance shim=pxt::getPin(PIN_D1)
    const D1: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D2)
    const D2: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D3)
    const D3: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D4)
    const D4: PwmPin;
    //% fixedInstance shim=pxt::getPin(PIN_D5)
    const D5: PwmPin;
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

    //% fixedInstance shim=pxt::getPin(PIN_A0)
    const A0: AnalogInOutPin;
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
    //% fixedInstance shim=pxt::getPin(PIN_A6)
    const A6: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A7)
    const A7: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A8)
    const A8: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A9)
    const A9: AnalogInPin;
    //% fixedInstance shim=pxt::getPin(PIN_A10)
    const A10: AnalogInPin;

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

declare namespace input {
    /**
     * Capacitive pin A0 (PA02)
     */
    //% block="touch A0" fixedInstance shim=pxt::getTouchButton(PIN_A0)
    const touchA0: TouchButton;

    /**
     * Capacitive pin A1 (PA04)
     */
    //% block="touch A1" fixedInstance shim=pxt::getTouchButton(PIN_A1)
    const touchA1: TouchButton;

    /**
     * Capacitive pin A6 (PB08)
     */
    //% block="touch A6" fixedInstance shim=pxt::getTouchButton(PIN_A6)
    const touchA6: TouchButton;

    /**
     * Capacitive pin A7 (PB09)
     */
    //% block="touch A7" fixedInstance shim=pxt::getTouchButton(PIN_A7)
    const touchA7: TouchButton;

    /**
     * Capacitive pin A8 (PA07)
     */
    //% block="touch A8" fixedInstance shim=pxt::getTouchButton(PIN_A8)
    const touchA8: TouchButton;

    /**
     * Capacitive pin A9 (PA05)
     */
    //% block="touch A9" fixedInstance shim=pxt::getTouchButton(PIN_A9)
    const touchA9: TouchButton;

    /**
     * Capacitive pin A10 (PA06)
     */
    //% block="touch A10" fixedInstance shim=pxt::getTouchButton(PIN_A10)
    const touchA10: TouchButton;

    /**
     * Button connecting D0 to GND.
     */
    //% block="button D0" fixedInstance
    //% shim=pxt::getButtonByPin(PIN_D0,BUTTON_ACTIVE_LOW_PULL_UP)
    //% parts="buttons"
    const buttonD0: Button;

    /**
     * Button connecting D1 to GND.
     */
    //% block="button D1" fixedInstance
    //% shim=pxt::getButtonByPin(PIN_D1,BUTTON_ACTIVE_LOW_PULL_UP)
    //% parts="buttons"
    const buttonD1: Button;

    /**
     * Button connecting D2 to GND.
     */
    //% block="button D2" fixedInstance
    //% shim=pxt::getButtonByPin(PIN_D2,BUTTON_ACTIVE_LOW_PULL_UP)
    //% parts="buttons"
    const buttonD2: Button;

    /**
     * Button connecting D3 to GND.
     */
    //% block="button D3" fixedInstance
    //% shim=pxt::getButtonByPin(PIN_D3,BUTTON_ACTIVE_LOW_PULL_UP)
    //% parts="buttons"
    const buttonD3: Button;
}
