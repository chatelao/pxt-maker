# Love Meter

Touch the golden micro:bit V2 logo to measure love!

```blocks
input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    basic.showNumber(Math.randomRange(0, 100))
})
```

```package
microbit-v2
```
