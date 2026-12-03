opamp.start(OpAmpChannel.OpAmp0, OpAmpMode.HighSpeed);
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650);
comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC, ComparatorFilter.Medium, false);

comparator.onEvent(ComparatorChannel.Comp0, ComparatorEdge.Rising, function () {
    pins.LED.digitalWrite(true);
});

comparator.onEvent(ComparatorChannel.Comp0, ComparatorEdge.Falling, function () {
    pins.LED.digitalWrite(false);
});

forever(function () {
    if (opamp.isRunning(OpAmpChannel.OpAmp0) && comparator.output(ComparatorChannel.Comp0)) {
        pins.LED.digitalWrite(true);
    } else {
        pins.LED.digitalWrite(false);
    }
    pause(200);
});
