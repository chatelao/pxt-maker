// Exercise Phase 1 + Phase 2 peripherals on XIAO STM32C5:
//   - FDCAN2 init & FD frame TX (ID 0x123, payload 0xCA 0x5E 0xC5 0x01)
//   - Battery voltage monitor (PA15 BAT_EN + PA4 ADC1_IN4 16-sample average)
//   - Heated IMU safe init & heater fault shutoff (I2C2 PB4/PB3 + PA8 heater)
//   - Hardware USART1 serial TX (PA9/PA10 via STM32C5Serial)
//   - Active-low green LED on PB12
//   - ADC1_IN0 read on A0 (PA0) + TIM2_CH1 PWM write on D0 (PA0)
//   - Digital write on D8 (PE2 = pin 66) & rear pogo pad D11 (PB8)
can.init(CANChannel.CAN0, CANBitrate.Rate1M, true, true);
let msg = Buffer.create(4);
msg.setUint8(0, 0xCA);
msg.setUint8(1, 0x5E);
msg.setUint8(2, 0xC5);
msg.setUint8(3, 0x01);
can.send(0x123, msg, false, true);

let vbat = battery.voltageMv();
imu.init();
imu.enableHeater(false, 4000);
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650);
comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC, ComparatorFilter.Medium, false);
let cmpOut = comparator.output(ComparatorChannel.Comp0);
serial.redirect(pins.TX, pins.RX, BaudRate.BaudRate115200);
serial.writeLine("XIAO-C5-OK:" + vbat + ":" + (cmpOut ? "1" : "0"));

pins.LED.digitalWrite(true);
let adcVal = pins.A0.analogRead();
pins.D0.analogWrite(adcVal);
pins.D8.digitalWrite(true);
pins.D11.digitalWrite(true);

forever(function () {
    pins.LED.digitalWrite(false);
    pause(500);
    pins.LED.digitalWrite(true);
    pause(500);
});
