# Christmas Tree ESP32-C6

The **Christmas Tree ESP32-C6** is a standalone 60-LED WS2812B Christmas Tree PCB powered by an **ESP32-C6** baseboard (160 MHz RISC-V, 512 KB SRAM, 4 MB Flash) with integrated 2.4 GHz **Wi-Fi 6 (802.11ax)**, **Bluetooth 5.3 (BLE)**, and **IEEE 802.15.4 (Thread & Zigbee 3.0)** radios.

```sim
christmasTree.fillVirtualSegment(VirtualTreeSegment.BoughMid, Colors.Yellow)
```

```package
xmas-tree-pro
```

## Onboard Peripherals

| Peripheral | Pin / Mapping | Notes |
| --- | --- | --- |
| 60× WS2812B LEDs | `D10` (`GPIO18`) | 5 segments (`BoughLow` 0..17, `BoughMid` 18..31, `BoughHigh` 32..44, `Stem` 45..49, `Star` 50..59) |
| Button A | `D5` (`GPIO23`) | Active-low with internal pull-up (`TreeButton.A`) |
| Button B | `D6` (`GPIO16`) | Active-low with internal pull-up (`TreeButton.B`) |
| User LED | `LED` (`GPIO15`) | Active-low yellow user LED on ESP32-C6 baseboard |
| BOOT Button | `input.buttonA` (`GPIO9`) | Baseboard BOOT button |

## Baseboard Expansion Pinout

| Pin | Function | Notes |
| --- | --- | --- |
| `D0`–`D2` | GPIO / ADC | Analog-capable (`pins.A0`–`pins.A2`) |
| `D3`–`D10` | GPIO / PWM | Digital I/O, PWM, Servo, SPI (`D8` SCK, `D9` MISO, `D10` MOSI), I2C (`D4` SDA, `D5` SCL) |
| `D6` / `D7` | UART TX / RX | Hardware serial (`serial`) |
| `GPIO3` / `GPIO14` | RF Switch | Internal vs. external U.FL antenna switch (`net.useExternalAntenna(true)`) |

## Example: TwinkleFOX + Button Mode Switch

```typescript
let palette = TreePalette.RetroC9
christmasTree.initTree(TreeType.PCB, 90, true)

christmasTree.onButtonPressed(TreeButton.A, function () {
    palette = christmasTree.nextPalette(palette)
})

forever(function () {
    christmasTree.renderTwinkleTree(palette, palette, 4, 5, 0x000000)
    christmasTree.show()
    pause(30)
})
```

## Example: Web Microphone Equalizer

Starts a Web Dashboard with a microphone analyzer. Browser microphone permission is only requested when the user clicks **Enable Microphone** on the dashboard. The 5 audible frequency bands drive the 5 segments of the Christmas Tree, and buttons A/B raise or lower brightness using `christmasTree.getBrightness()`.

```typescript
christmasTree.initTree(TreeType.PCB, 120, false)
web.startWebDashboard("Equalizer")

christmasTree.onButtonPressed(TreeButton.A, function () {
    christmasTree.setBrightness(christmasTree.getBrightness() + 25)
})

christmasTree.onButtonPressed(TreeButton.B, function () {
    christmasTree.setBrightness(christmasTree.getBrightness() - 25)
})

function scaleColor(rgb: number, level: number): number {
    const f = Math.max(0, Math.min(255, level)) / 255
    const r = Math.round(((rgb >> 16) & 0xff) * f)
    const g = Math.round(((rgb >> 8) & 0xff) * f)
    const b = Math.round((rgb & 0xff) * f)
    return (r << 16) | (g << 8) | b
}

web.onAudioBandChanged("Microphone", web.AudioBand.Volume, function (level) {
    christmasTree.fillSegment(TreeSegment.BoughLow, scaleColor(0xff2424, web.audioLevel("Microphone", web.AudioBand.SubBass)))
    christmasTree.fillSegment(TreeSegment.BoughMid, scaleColor(0xff8c00, web.audioLevel("Microphone", web.AudioBand.Bass)))
    christmasTree.fillSegment(TreeSegment.BoughHigh, scaleColor(0x22c55e, web.audioLevel("Microphone", web.AudioBand.Midrange)))
    christmasTree.fillSegment(TreeSegment.Stem, scaleColor(0x06b6d4, web.audioLevel("Microphone", web.AudioBand.Presence)))
    christmasTree.fillSegment(TreeSegment.Star, scaleColor(0xa855f7, web.audioLevel("Microphone", web.AudioBand.Brilliance)))
    christmasTree.show()
})
```
