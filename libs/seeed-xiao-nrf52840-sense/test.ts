// Smoke tests for Seeed Studio XIAO nRF52840 Sense (RGB LED, PDM mic, battery---adc, COMP, radio, IMU_POWER)

pins.LED_R.digitalWrite(false);
pins.LED_R.digitalWrite(true);
pins.IMU_POWER.digitalWrite(true);

let snd = input.soundLevel();
let vbat = battery.voltageMv();
let pct = battery.percent();

comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC, ComparatorFilter.Medium, false);
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650);
let cmpOut = comparator.output(ComparatorChannel.Comp0);
comparator.stop(ComparatorChannel.Comp0);

radio.setGroup(1);
radio.sendNumber(snd + vbat + pct + (cmpOut ? 1 : 0));
