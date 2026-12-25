// Exercise Phase 1 + Phase 2 peripherals on XIAO STM32C5:
//   - FDCAN2 init & FD frame TX (ID 0x123, payload 0xCA 0x5E)
//   - Active-low green LED on PB12
//   - ADC1_IN0 read on A0 (PA0) + TIM2_CH1 PWM write on D0 (PA0)
//   - Digital write on D8 (PE2 = pin 66, verifying DEV_NUM_PINS=80 & UB-safe IS_ANALOG_PIN)
can.init(CANChannel.CAN0, CANBitrate.Rate1M, true, true);
let msg = Buffer.create(4);
msg.setUint8(0, 0xCA);
msg.setUint8(1, 0x5E);
msg.setUint8(2, 0xC5);
msg.setUint8(3, 0x01);
can.send(0x123, msg, false, true);

pins.LED.digitalWrite(true);
let adcVal = pins.A0.analogRead();
pins.D0.analogWrite(adcVal);
pins.D8.digitalWrite(true);

forever(function () {
    pins.LED.digitalWrite(false);
    pause(500);
    pins.LED.digitalWrite(true);
    pause(500);
});
