# Flashing Heart

Blink a heart animation on the 5×5 LED matrix.

```blocks
basic.forever(function () {
    basic.showIcon(IconNames.Heart)
    basic.pause(400)
    basic.showIcon(IconNames.SmallHeart)
    basic.pause(400)
})
```

```package
microbit-v2
```
