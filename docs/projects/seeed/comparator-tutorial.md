# Comparator Threshold Detector

## Introduction @unplugged

The **Seeed Studio XIAO RA4M1** features two fast hardware analog comparators (**CMP0** and **CMP1**) backed by an internal **12-bit DAC** (`0..3300 mV`).

A comparator constantly compares an analog input voltage (**IN+**, pin **D5** for **Comparator 0**) against a threshold voltage and fires an instant hardware interrupt whenever the signal crosses the limit—no polling loop required!

In this tutorial you will build a threshold alarm using `Comparator 0` and test it live with the simulator's voltage slider.

## Step 1 @fullscreen

Open the ``||comparator:Comparator||`` category and add ``||comparator:start Comparator 0 with internal DAC / threshold||`` so `Comparator 0` compares against the built-in DAC.

Then add ``||comparator:set Comparator 0 threshold to 1650 mV||`` to set a mid-scale threshold of `1.65 V`.

```blocks
comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC)
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650)
```

## Step 2 @fullscreen

Add an ``||comparator:on Comparator 0 rising (above threshold)||`` event block.

Inside it, set the onboard RGB LED with ``||pixel:set pixel color||`` to **red** (`0xff0000`), write ``||pins:digital write pin LED to HIGH||``, and log `"above threshold"` with ``||console:console log||``.

```blocks
comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC)
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650)
comparator.onEvent(ComparatorChannel.Comp0, ComparatorEdge.Rising, function () {
    pixel.setColor(0xff0000)
    pins.LED.digitalWrite(true)
    console.log("above threshold")
})
```

## Step 3 @fullscreen

Now add a matching ``||comparator:on Comparator 0 falling (below threshold)||`` event block.

Turn the NeoPixel **blue** (`0x007fff`), set ``||pins:digital write pin LED to LOW||``, and log `"below threshold"`.

```blocks
comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC)
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650)
comparator.onEvent(ComparatorChannel.Comp0, ComparatorEdge.Rising, function () {
    pixel.setColor(0xff0000)
    pins.LED.digitalWrite(true)
    console.log("above threshold")
})
comparator.onEvent(ComparatorChannel.Comp0, ComparatorEdge.Falling, function () {
    pixel.setColor(0x007fff)
    pins.LED.digitalWrite(false)
    console.log("below threshold")
})
```

## Step 4 @fullscreen

Even with hardware interrupts, you can read the live comparator state at any time using ``||comparator:Comparator 0 output||``.

Add a ``||loops:forever||`` loop that logs `"cmp0"` as `1` (high) or `0` (low) every `500 ms`.

```blocks
comparator.start(ComparatorChannel.Comp0, ComparatorReference.InternalDAC)
comparator.setThresholdMv(ComparatorChannel.Comp0, 1650)
comparator.onEvent(ComparatorChannel.Comp0, ComparatorEdge.Rising, function () {
    pixel.setColor(0xff0000)
    pins.LED.digitalWrite(true)
    console.log("above threshold")
})
comparator.onEvent(ComparatorChannel.Comp0, ComparatorEdge.Falling, function () {
    pixel.setColor(0x007fff)
    pins.LED.digitalWrite(false)
    console.log("below threshold")
})
forever(function () {
    if (comparator.output(ComparatorChannel.Comp0)) {
        console.logValue("cmp0", 1)
    } else {
        console.logValue("cmp0", 0)
    }
    pause(500)
})
```

## Step 5 @fullscreen

Test your threshold detector in the simulator!

Look at the **Analog frontend (simulated inputs)** panel below the board:
- Drag the **CMP0 `IN+`** slider above **1650 mV** (for example `2000 mV`): `out: HIGH` appears, the NeoPixel turns **red**, and **Show console Simulator** prints `"above threshold"`.
- Drag **`IN+`** back below **1650 mV**: `out: LOW` appears, the NeoPixel turns **blue**, and `"below threshold"` is logged.

On a real @boardname@, connect an analog voltage source (`0..3.3 V`, such as a potentiometer) to pin **D5** (`CMP0 IN+`), optionally measure the DAC reference on **D0**, and click **Download** to flash via WebUSB DFU.

```package
seeed-xiao-ra4m1
```

```config
feature=comparator
feature=comp_dac_ref
```
