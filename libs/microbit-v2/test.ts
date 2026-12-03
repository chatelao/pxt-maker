basic.showIcon(IconNames.Heart)
led.plot(0, 0)
led.unplot(0, 0)
input.buttonA.onEvent(ButtonEvent.Click, function () {
    basic.showString("A")
})
