# Spirit Level

Use the accelerometer to plot a bubble on the 5×5 LED matrix.

```blocks
basic.forever(function () {
    basic.clearScreen()
    let x = Math.map(input.acceleration(Dimension.X), -1023, 1023, 0, 4)
    let y = Math.map(input.acceleration(Dimension.Y), -1023, 1023, 0, 4)
    led.plot(Math.clamp(0, 4, Math.round(x)), Math.clamp(0, 4, Math.round(y)))
    basic.pause(50)
})
```

```package
microbit-v2
```
