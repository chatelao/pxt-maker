# Board-zu-Modul-Kompatibilitätsbericht (`pxt-maker`)

> **Stand:** Analyse aller 24 aktiven Galerie-Boards aus [`targetconfig.json`](../targetconfig.json), aller 9 `core---*`-Architekturen, aller 61 gebündelten Module aus [`pxtarget.json`](../pxtarget.json) sowie aller 46 Übungen/Projekte unter [`docs/projects/`](./projects/).

---

## 1. Gesamtbefund

Die **Board-zu-Modul-Kompatibilität** ist in `pxt-maker` aktuell **nicht systematisch abgebildet**:

1. **Keine Modul-Filterung nach Variante/Hardware:** Keines der 61 gebündelten Module deklariert `disablesVariants` oder `requiredFeatures` in seiner `pxt.json`. Plattformspezifische C++-Module (micro:bit V2, ESP32/ESP32-C6, USB-HID, nRF52-Radio) werden daher im Extension-Dialog auch auf inkompatiblen Boards angeboten.
2. **Inkonsistente `features`-Tags auf Board-Ebene:** Mehrere Boards listen Features, die in `device.d.ts` oder `dependencies` gar nicht existieren (z. B. `uf2` auf `microbit-v2`, `pind0`/`pind1` auf `rpi-pico`, `pinled` auf `itsybitsy-m0/m4`), während tatsächlich vorhandene Hardware-Fähigkeiten fehlen (z. B. `radio` auf `adafruit-circuit-playground-bluefruit`).
3. **Abweichung zwischen `core---<arch>` (`cppDependencies`) und Board-Dependencies:** Insbesondere `rpi-pico`, `rpi-pico2` und `rpi-pico2-w` nutzen nur einen Bruchteil der bereits in `core---rp2040`/`core---rp2350` vorhandenen C++-Module.

---

## 2. Architektur-Matrix: `core---<arch>` vs. C++-Module

| Core-Paket | Varianten | Vorhandene `cppDependencies` | Wichtige fehlende / exklusive C++-Module |
| :--- | :--- | :--- | :--- |
| `core---samd` / `core---samd51` | `samd21`, `samd51` | `accelerometer`, `mixer---samd`, `buttons`, `game`, `light`, `lightsensor`, `microphone`, `screen---st7735`, `serial`, `switch`, `touch`, `thermometer`, `lcd` (13) | Kein `radio`, kein Wi-Fi/BLE |
| `core---nrf52` | `nrf52832`, `nrf52833`, `nrf52840`, `microbitv2` | `accelerometer`, `buttons`, `light`, `lightsensor`, `screen---st7735`, `switch`, `thermometer`, `lcd`, `mixer---nrf52` (9) | `radio`, `serial`, `microphone` fehlen in `cppDependencies` (werden nur über Board-Deps gezogen); `ledmatrix`, `microbit-sound`, `audio-recording`, `flashlog` nur unter `microbitv2` |
| `core---rp2040` / `core---rp2350` | `rp2040`, `rp2350` | `accelerometer`, `buttons`, `light`, `lightsensor`, `screen---st7735`, `switch`, `thermometer`, `lcd`, `mixer---rp2040` (9) | `serial` fehlt in `cppDependencies` (obwohl `rpi-pico2`/`rpi-pico2-w` Feature `serial` deklarieren); kein `radio`, kein `storage`, kein USB-HID |
| `core---esp32` / `esp32s2` / `esp32c6` | `esp32`, `esp32s2`, `esp32c6` | `[]` (ESP-IDF kompiliert Board-Dependencies direkt mit) | Exklusiv: `wifi---esp32`, `bluetooth---esp32`, `serial---esp32`, `settings---esp32`, `thread---esp32c6`, `zigbee---esp32c6`; kein CODAL-`screen---st7735` / USB-HID |
| `core---stm32` | `stm32f103`, `stm32f401` | `[]` | Nur minimale Board-Unterstützung (nicht in `targetconfig.json`-Galerien aktiv) |

---

## 3. Module, die auf **weniger** Boards laufen als dargestellt (Überversprechen)

| Modul(e) | Aktuelle Deklaration | Tatsächlich kompatible Boards | Problem / Ursache |
| :--- | :--- | :--- | :--- |
| `ledmatrix`, `microbit-game`, `microbit-sound`, `audio-recording`, `flashlog`, `microbit-datalogger` | `public: true`, keine `disablesVariants` | **Nur `microbit-v2`** (`microbitv2`) | Binden direkt `codal-microbit-v2`-Header (`MicroBitDisplay.h`, `MicroBitAudio.h`, `StreamRecording.h`, `MicroBitLog.h`). Kompilieren auf keinem anderen Board. |
| `wifi---esp32`, `bluetooth---esp32`, `settings---esp32`, `serial---esp32` | `public: true` (Wi-Fi/BLE), keine `disablesVariants` | **Nur `esp32`, `esp32s2`, `esp32c6`** | Reine ESP-IDF-C++-Implementierungen. |
| `thread---esp32c6`, `zigbee---esp32c6` | `public: true`, keine `disablesVariants` | **Nur `esp32c6`** (`seeed-xiao-esp32c6`, `xmas-tree-pro`) | IEEE 802.15.4 / ESP32-C6-spezifisch. |
| `christmas-tree` | `public: true`, fest als Dependency in `seeed-xiao-rp2040` & `seeed-xiao-esp32c6` | **Nur `xmas-tree`, `xmas-tree-pro`** (sowie XIAO-Boards mit angeschlossenem Baum-PCB) | Referenziert hart `pins.D10`, `pins.D5`, `pins.D6`. Bricht auf Boards ohne diese Pins (`rpi-pico`, `microbit-v2`, `trinket-m0`, `gemma-m0`) mit `TS2339` ab. |
| `keyboard`, `mouse`, `gamepad` | `public: true`, keine `disablesVariants` | **Nur Boards mit `DEVICE_USB=1` + HID** (primär `samd21`, `samd51`, `nrf52840`) | Auf `microbit-v2` (`DEVICE_USB=0`, DAPLink), `esp32`, `esp32c6`, `rp2040`/`rp2350` nativ nicht unterstützt. |
| `storage`, `datalogger` (common-packages) | `public: true`, keine `disablesVariants` | **Primär `samd21`/`samd51` Express-Boards** (SPI-Flash + MSC) | Fehlen in `core---rp2040`, `core---rp2350`, `core---nrf52`, `core---esp32c6`. Auf `microbit-v2` existiert stattdessen `microbit-datalogger` + `flashlog`. |
| `radio`, `radio-broadcast` | `public: true`, keine `disablesVariants` | **Nur `nrf52833`/`nrf52840`/`microbitv2` (NRF52Radio) & `esp32c6` (ESP-NOW)** | SAMD21/51, RP2040, RP2350 (`rpi-pico2`) und STM32 haben keinen Funk-Chip; `rpi-pico2-w` hat noch keinen CYW43-Treiber. |

### Konkrete Fehler in den Board-`features`-Listen (`libs/*/pxt.json`)

| Board | Fehlerhafte / fehlende `features` | Befund |
| :--- | :--- | :--- |
| `microbit-v2` | `"uf2"` gesetzt | Falsch — `microbitv2` nutzt Intel `.hex` (`useUF2: false`). |
| `rpi-pico` | `"pind0"`, `"pind1"` gesetzt | Falsch — `libs/rpi-pico/device.d.ts` exportiert nur `P0..P28` + `LED`, kein `D0`/`D1`. |
| `adafruit-feather-m0-express`, `adafruit-feather-m4-express` | `"pind0"`, `"pind1"`, `"buttond0"`, `"buttond1"` gesetzt | Inkonsistent — `device.d.ts` hat kein `D0`/`D1` (Feather nutzt `D5..D13`, `A0..A5`). |
| `adafruit-itsybitsy-m0-express`, `adafruit-itsybitsy-m4-express` | `"pinled"` gesetzt | Falsch — kein `pins.LED` in `device.d.ts`. |
| `adafruit-circuit-playground-bluefruit` | `"storage"` doppelt gesetzt; `"radio"` fehlt | `storage` ist nicht in `dependencies`; nRF52840-Radio-Hardware ist vorhanden, aber nicht deklariert. |
| `rpi-pico2-w` | Identisch zu `rpi-pico2` | Kein Wi-Fi/BLE-Treiber (CYW43439) eingebunden — Feature-Unterschied zu `rpi-pico2` derzeit nicht vorhanden. |

---

## 4. Module, die auf **mehr** Boards laufen könnten (Ungenutztes Potenzial)

| Modul(e) | Aktuell eingebunden bei | Könnte zusätzlich laufen auf | Warum / Voraussetzung |
| :--- | :--- | :--- | :--- |
| `light` (NeoPixel), `buttons`, `mixer---rp2040`, `lcd`, `accelerometer`, `thermometer`, `lightsensor`, `switch` | `seeed-xiao-rp2040`, `xmas-tree` (nur `light`/`pixel`) | **`rpi-pico`, `rpi-pico2`, `rpi-pico2-w`** | Bereits vollständig in `core---rp2040` und `core---rp2350` als `cppDependencies` vorhanden! |
| `servo` (reines TS) | Nirgends standardmäßig (nur per Extension) | **Alle 24 Galerie-Boards** mit PWM-Pins (inkl. `rpi-pico*`, `seeed-xiao-*`, `microbit-v2`) | Reines TypeScript auf `PwmOnlyPin` — sofort nutzbar. |
| `radio` & `radio-broadcast` | `microbit-v2`, `seeed-xiao-esp32c6`, `xmas-tree-pro`, `adafruit-circuit-playground-bluefruit`, `adafruit-feather-nrf52840-express`, `adafruit-itsybitsy-nrf52840-express` | **`espressif-esp32-devkit-c` (`esp32`), `jacdac-iot-s2` (`esp32s2`)** | `EspNowRadio` (`esp_now.h`) ist bereits unter `#elif defined(PXT_ESP32)` in `libs/radio/radio.cpp` implementiert; alle ESP-Varianten nutzen `PXT_ESP32` und `espidf` (ESP-NOW funkt zwischen ESP-Boards, nicht zu nRF52). |
| `mqtt`, `azureiot`, `net` (reines TS) | `seeed-xiao-esp32c6`, `xmas-tree-pro` (`mqtt`) | **`espressif-esp32-devkit-c`** (und perspektivisch `rpi-pico2-w` sobald Wi-Fi steht) | Reines TypeScript auf `net`. |
| `lora`, `color-sensor`, `proximity`, `light-spectrum-sensor`, `power`, `buttonpad` (reines TS) | Nur per Extension | **Alle Boards mit I2C/SPI/GPIO** (SAMD, nRF52, RP2040, RP2350, ESP32-C6, micro:bit V2) | Kein C++-Code, nutzen nur `pins.i2c*`/`pins.spi*`. |

---

## 5. Portierungsanalyse: Was lässt sich mit wenig Aufwand auf weitere Boards portieren?

### 5.1 Quick Wins — Module & Board-Definitionen (Aufwand: sehr gering)

| # | Maßnahme | Status / Aufwand | Betroffene Dateien | Nutzen |
| :--- | :--- | :--- | :--- | :--- |
| **M1** | **`disablesVariants` für plattformspezifische Module setzen & im Erweiterungs-Browser filtern** (`ledmatrix`, `microbit-*`, `audio-recording`, `flashlog`, `edge-connector`, `touch`, `microphone`, `wifi/bluetooth/settings/serial---esp32`, `thread/zigbee---esp32c6`, `keyboard`/`mouse`/`gamepad`, `radio`/`radio-broadcast`, `light`, `screen---st7735`, `accelerometer`, `lightsensor`, `thermometer`, `switch`, `lcd`) | **✅ Erledigt** | `pxt-maker/libs/*/pxt.json`, `pxt/pxtlib/shared/packageutils.ts`, `pxt/webapp/src/{extensionsBrowser,scriptsearch}.tsx` | Verhindert inkompatible Extension-Auswahl im Editor (inkl. transitiver Abhängigkeiten wie `christmas-tree`, `display`, `game`). |
| **M2** | **Board-`features` bereinigen & Pin-Aliase ergänzen** (`D0`/`D1` auf `rpi-pico`, `uf2` von `microbit-v2` entfernt, doppelte/ungültige Tags auf Adafruit-Boards bereinigt) | **✅ Erledigt** | `libs/rpi-pico/{device.d.ts,config.ts}`, `libs/*/pxt.json` | Einheitliche Feature-Filterung; alle `digital-io`-Tutorials laufen direkt auf `rpi-pico`. |
| **M3** | **`light`, `buttons`, `servo`, `mixer---rp2040` in `rpi-pico`, `rpi-pico2`, `rpi-pico2-w` freischalten** | **✅ Erledigt** | `libs/rpi-pico*/pxt.json` | Schaltet NeoPixel, Buttons, Servos und Sound auf allen 3 Raspberry-Pi-Pico-Boards frei (nativ & per Build verifiziert). |
| **M4** | **`radio` & `radio-broadcast` für nRF52840-Boards aktivieren** (`circuit-playground-bluefruit`, `feather-nrf52840-express`, `itsybitsy-nrf52840-express`) | **✅ Erledigt** | `libs/adafruit-*-nrf52840*/pxt.json`, `libs/adafruit-circuit-playground-bluefruit/pxt.json` | Cross-Board-Funk zwischen **BBC micro:bit V2** und **Circuit Playground Bluefruit / Feather / ItsyBitsy nRF52840**. |
| **M5** | **`christmas-tree` aus den Standard-Dependencies von `seeed-xiao-rp2040` & `seeed-xiao-esp32c6` lösen** | **✅ Erledigt** | `libs/seeed-xiao-rp2040/pxt.json`, `libs/seeed-xiao-esp32c6/pxt.json` | Saubere Toolbox auf generischen XIAO-Boards ohne Weihnachtsbaum-Blöcke. |
| **M6** | **`radio` & `radio-broadcast` via ESP-NOW auch auf `esp32` & `esp32s2` freischalten** (`espressif-esp32-devkit-c`, `jacdac-iot-s2`) | **Offen — Sehr gering** (< 30 Min.) | `libs/radio*/pxt.json`, `libs/espressif-esp32-devkit-c/pxt.json`, `libs/jacdac-iot-s2/pxt.json` | Einheitliches `radio`-API über ESP-NOW auf allen 3 ESP-Varianten (`esp32` ↔ `esp32s2` ↔ `esp32c6`); Test-Build gegen `espidf` nötig. |

### 5.2 Quick Wins — Übungen & Projekte (`docs/projects/*`)

| Übungsgruppe | Aktuelle Bindung | Portierbar auf | Aufwand & nötige Anpassung |
| :--- | :--- | :--- | :--- |
| **`docs/projects/digital-io/*`** (`blinky`, `button-led`, `multi-blinky`, `switch-led`) & **`analog-io/*`** (`blink-to-light`, `glow-light`, `glowy`) | Generisch (erwarten `pins.D0`, `pins.A0`, `pins.LED`) | Alle 8 aktiven RP2040-, RP2350- & ESP32-C6-Boards (`rpi-pico`, `rpi-pico2`, `rpi-pico2-w`, `seeed-xiao-rp2040`, `seeed-xiao-esp32c6`, `xmas-tree*`) | **Minimal:** Seit **M2** (`D0`/`D1`-Aliase auf `rpi-pico`) ohne Codeänderung lauffähig. |
| **`docs/projects/radio/*`** (`send-number`, `send-string`) | Generisch (`pkg: radio`) | `microbit-v2`, `seeed-xiao-esp32c6`, `xmas-tree-pro`, + nRF52840-Boards (seit **M4**) + perspektivisch `esp32`/`esp32s2` (**M6**) | **Minimal:** Funktioniert direkt; ideal als Cross-Board-Übung (micro:bit V2 ↔ Circuit Playground Bluefruit bzw. ESP ↔ ESP). |
| **`docs/projects/light/*`** (`rainbow`, `range`) & **`servos/*`** (`buttons`, `sweep`) | Generisch (`pkg: light` / `pins.A0`) | `seeed-xiao-rp2040`, `seeed-xiao-esp32c6`, `rpi-pico`, `rpi-pico2`, `rpi-pico2-w`, `microbit-v2` | **Minimal:** Seit **M3** direkt auf allen Pico-Boards lauffähig; auf `microbit-v2` mit `pins.P0` (oder `A0`-Alias). |
| **`docs/projects/microbit/*`: `fireflies`, `micro-chat`, `dice`, `rock-paper-scissors`, `light-level-meter`** | `microbit-v2` (5×5 LED-Matrix) | **`adafruit-circuit-playground-bluefruit`** (und `fireflies`/`micro-chat` auch auf **`seeed-xiao-esp32c6` / `xmas-tree-pro`**) | **Gering:** Nur die Ausgabe (`basic.showIcon`/`led.plotBarGraph`) durch `light.showAnimation` / `light.graph` (10-LED-Ring) bzw. LED-Blinken ersetzen — Logik (Radio, Shake, LightSensor, Buttons) bleibt identisch. |
| **`docs/projects/microbit/*`: `flashing-heart`, `name-tag`, `smiley-buttons`, `compass`, `love-meter`, `snap-the-dot`** | `microbit-v2` | Bewusst **micro:bit-V2-exklusiv** belassen | Erfordern 5×5-Matrix, Magnetometer oder kapazitives Touch-Logo; Portierung ohne entsprechende Hardware bringt keinen Mehrwert. |
| **Neue Übungsreihe (Lücke): ESP32-C6 Wireless (`wifi`, `bluetooth`, `thread`, `zigbee`, `mqtt`)** | Noch nicht vorhanden | `seeed-xiao-esp32c6`, `xmas-tree-pro` | **Gering–Mittel:** 3–5 kurze Beispielkarten (z. B. MQTT-Publish, BLE-UART, Wi-Fi-Scanner) schließen die größte Dokumentationslücke der bereits fertig kompilierten ESP32-C6-Module. |

---

## 6. Empfohlene Umsetzungsreihenfolge

1. **✅ Abgeschlossen (Hygiene, Filterung & Quick-Win-Portierungen):**
   - **M1 + PXT-Filterung:** `disablesVariants` für alle plattformspezifischen Module sowie transitive Filterung in `pxt` (`extensionsBrowser.tsx`, `scriptsearch.tsx`, `packageutils.ts`).
   - **M2 & M5:** Board-`features` bereinigt, `D0`/`D1` auf `rpi-pico` ergänzt, `christmas-tree` von generischen XIAO-Boards entkoppelt.
   - **M3 & M4:** `rpi-pico`/`rpi-pico2`/`rpi-pico2-w` mit `light`, `buttons`, `servo`, `mixer---rp2040` erweitert; `radio`/`radio-broadcast` auf den 3 nRF52840-Boards aktiviert.
2. **Nächster Schritt (ESP-Funk & Testautomatisierung):**
   - **M6:** `radio` & `radio-broadcast` via ESP-NOW auch auf `espressif-esp32-devkit-c` (`esp32`) und `jacdac-iot-s2` (`esp32s2`) freischalten und gegen den `espidf`-Compiler verifizieren.
   - **CI-Absicherung:** Automatisierte Prüfung in `scripts/verify-gh-pages.js` ergänzen, die `disablesVariants` und Varianten-Kompatibilität in `target.json` überprüft.
3. **Inhaltlicher Ausbau (`docs/projects/`):**
   - Radio- & Sensor-Übungen für **Circuit Playground Bluefruit** adaptieren (`fireflies`, `micro-chat`, `dice`, `rock-paper-scissors`, `light-level-meter`).
   - Kleine Wireless-Übungsreihe (`wifi`, `bluetooth`, `thread`, `zigbee`, `mqtt`) für **XIAO ESP32-C6** ergänzen.
