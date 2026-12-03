# Light Level Meter

Plot the ambient light level as a bar graph on the 5×5 LED matrix.

```blocks
basic.forever(function () {
    led.plotBarGraph(input.lightLevel(), 255)
})
```

```package
microbit-v2
```
