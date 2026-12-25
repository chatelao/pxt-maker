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
