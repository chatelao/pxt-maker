# Snap the Dot

Catch the moving LED dot right in the center (2, 2) by pressing Button A!

```blocks
let sprite = game.createSprite(2, 2)
input.buttonA.onEvent(ButtonEvent.Click, function () {
    if (sprite.get(LedSpriteProperty.X) == 2) {
        game.addScore(1)
    } else {
        game.gameOver()
    }
})
basic.forever(function () {
    sprite.move(1)
    sprite.ifOnEdgeBounce()
    basic.pause(200)
})
```

```package
microbit-v2
```
