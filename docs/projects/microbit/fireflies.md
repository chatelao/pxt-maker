# Fireflies

Synchronize glowing fireflies across multiple micro:bits over 2.4 GHz radio.

```blocks
radio.setGroup(1)
input.buttonA.onEvent(ButtonEvent.Click, function () {
    radio.sendNumber(0)
    basic.showIcon(IconNames.SmallDiamond)
    basic.pause(200)
    basic.clearScreen()
})
radio.onReceivedNumber(function (receivedNumber) {
    basic.pause(Math.randomRange(50, 200))
    basic.showIcon(IconNames.Diamond)
    basic.pause(200)
    basic.clearScreen()
})
```

```package
microbit-v2
```
