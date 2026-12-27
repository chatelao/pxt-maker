// Configure generic battery monitor: P0.31 (AIN7), P0.14 active-low enable kept LOW
// (per Seeed wiki Q3: keeping P0.14 LOW prevents P0.31 from exceeding 3.6V during charging),
// 1M / 510k resistor divider (1510:510).
battery.configure(pins.BAT_ADC, pins.BAT_ENABLE, true, 1510, 510, 3300, 1023, true);
