// End-to-end firmware test for Seeed Studio XIAO SAMD21 (Renode Cortex-M0+):
//   - Active-low yellow user LED on PA17
//   - PORTA digital outputs on D1 (PA04) and D2 (PA10)
//   - PORTB digital output on D6 (PB08)
pins.D1.digitalWrite(true);
pins.D2.digitalWrite(true);
pins.D6.digitalWrite(true);
pins.LED.digitalWrite(false);

forever(function () {
    pins.LED.digitalWrite(false);
    pause(200);
    pins.LED.digitalWrite(true);
    pause(200);
});
