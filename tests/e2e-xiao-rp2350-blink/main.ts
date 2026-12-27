// End-to-end XIAO RP2350 user app (LED GP25 active-low, NeoPixel GP22/GP23, battery---adc GP29/GP19)
pins.LED.digitalWrite(false);
pixel.setColor(0x00ff00);
let mv = battery.voltageMv();
let pct = battery.percent();
let _batOk = mv > 0 && pct >= 0;

forever(function () {
    pins.LED.digitalWrite(false);
    pause(200);
    pins.LED.digitalWrite(true);
    pause(200);
});
