# Smiley Buttons

Show different faces when pressing Button A, Button B, or A+B.

```blocks
input.buttonA.onEvent(ButtonEvent.Click, function () {
    basic.showIcon(IconNames.Happy)
})
input.buttonB.onEvent(ButtonEvent.Click, function () {
    basic.showIcon(IconNames.Sad)
})
input.buttonsAB.onEvent(ButtonEvent.Click, function () {
    basic.showIcon(IconNames.Silly)
})
```

```package
microbit-v2
```
