declare const enum TouchButtonEvent {
    //% block=pressed
    Pressed = 3,
    //% block=touched
    Touched = 1,
    //% block=released
    Released = 2,
    //% block="long pressed"
    LongPressed = 4
}

declare namespace input {
    /**
     * Do something when the logo is touched and released again.
     * @param action the touch event
     * @param body the code to run when the logo is pressed
     */
    //% weight=83 blockGap=32
    //% blockId=input_logo_event block="on logo $action"
    //% group="micro:bit (V2)"
    //% parts="logotouch"
    //% shim=input::onLogoEvent
    function onLogoEvent(action: TouchButtonEvent, body: () => void): void;

    /**
     * Get the logo state (pressed or not).
     */
    //% weight=58
    //% blockId="input_logo_is_pressed" block="logo is pressed"
    //% blockGap=8
    //% group="micro:bit (V2)"
    //% parts="logotouch"
    //% shim=input::logoIsPressed
    function logoIsPressed(): boolean;

    /**
     * Gets the compass heading in degrees (0-359).
     */
    //% weight=56
    //% blockId=device_heading block="compass heading (°)"
    //% parts="compass"
    //% shim=input::compassHeading
    function compassHeading(): int32;

    /**
     * Get the magnetic force value in microteslas (µT) in the specified direction.
     * @param dimension the axis or strength
     */
    //% weight=35
    //% blockId=device_get_magnetic_force block="magnetic force (µT)|%dimension"
    //% parts="compass" advanced=true
    //% shim=input::magneticForce
    function magneticForce(dimension: Dimension): number;

    /**
     * Obsolete, compass calibration is automatic.
     */
    //% blockId="input_compass_calibrate" block="calibrate compass"
    //% parts="compass" advanced=true
    //% shim=input::calibrateCompass
    function calibrateCompass(): void;
}
