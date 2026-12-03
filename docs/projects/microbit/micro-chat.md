# Micro Chat

Send and receive short text messages between micro:bits over radio.

```blocks
radio.setGroup(1)
input.buttonA.onEvent(ButtonEvent.Click, function () {
    radio.sendString("Hi!")
})
input.buttonB.onEvent(ButtonEvent.Click, function () {
    radio.sendString("Bye!")
})
radio.onReceivedString(function (receivedString) {
    basic.showString(receivedString)
})
```

```package
microbit-v2
```
