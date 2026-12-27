// Configure generic battery monitor safely (keep P0.14 LOW per Seeed wiki Q3)
battery.configure(pins.BAT_ADC, pins.BAT_ENABLE, true, 1510, 510, 3300, 1023, true);
// Power up onboard PDM microphone (P1.10) on XIAO nRF52840 Sense
pins.MIC_POWER.digitalWrite(true);
