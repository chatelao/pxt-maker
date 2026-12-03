# Dice

Shake the micro:bit to roll a random number from 1 to 6.

```blocks
input.onGesture(Gesture.Shake, function () {
    basic.showNumber(Math.randomRange(1, 6))
})
```

```package
microbit-v2
```
