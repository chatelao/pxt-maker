# Rock Paper Scissors

Shake the micro:bit to play Rock, Paper, Scissors.

```blocks
let hand = 0
input.onGesture(Gesture.Shake, function () {
    hand = Math.randomRange(1, 3)
    if (hand == 1) {
        basic.showLeds(`
            . . . . .
            . # # # .
            . # # # .
            . # # # .
            . . . . .
            `)
    } else if (hand == 2) {
        basic.showLeds(`
            # # # # #
            # . . . #
            # . . . #
            # . . . #
            # # # # #
            `)
    } else {
        basic.showLeds(`
            # # . . #
            # # . # .
            . . # . .
            # # . # .
            # # . . #
            `)
    }
})
```

```package
microbit-v2
```
