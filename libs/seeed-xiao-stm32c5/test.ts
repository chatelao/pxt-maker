can.init(CANChannel.CAN0, CANBitrate.Rate1M, true, true);
let _canMsg = Buffer.create(4);
_canMsg.setUint8(0, 0xCA);
_canMsg.setUint8(1, 0x5E);
can.send(0x123, _canMsg, false, true);

forever(function () {
    pins.LED.digitalWrite(true);
    let _adc = pins.A0.analogRead();
    pins.D0.analogWrite(_adc);
    pause(500);
    pins.LED.digitalWrite(false);
    pins.D8.digitalWrite(true);
    pause(500);
    pins.D8.digitalWrite(false);
});
