# OpAmp Signal Amplifier

## Introduction @unplugged

The **Seeed Studio XIAO RA4M1** includes a built-in hardware operational amplifier (**OpAmp 0**).

You can use **OpAmp 0** to buffer sensitive sensors or amplify small analog signals on your breadboard:
- **Non-inverting input (`IN+`)**: Pin **D1** (`A1`)
- **Inverting input (`IN-`)**: Pin **D2** (`A2`)
- **OpAmp output (`OUT`)**: Pin **D3** (`A3`)

In this tutorial you will start `OpAmp 0`, check its status with the onboard NeoPixel LED, log the amplified voltage on pin **A3**, and stop the amplifier to save power.

## Step 1 @fullscreen

Open the ``||opamp:OpAmp||`` category and place a ``||opamp:start OpAmp 0 in high speed mode||`` block inside ``||loops:on start||`` (or at the top of your program).

Choose `high speed` for fast signals (~1.7 MHz) or `low power` for battery projects (~4 µA).

```blocks
opamp.start(OpAmpChannel.OpAmp0, OpAmpMode.HighSpeed)
```

## Step 2 @fullscreen

Add a ``||loops:forever||`` loop that checks ``||opamp:OpAmp 0 is running||``.

Set the onboard RGB LED with ``||pixel:set pixel color||`` to **green** (`0x00ff00`) while running, and **red** (`0xff0000`) when stopped. Add a ``||loops:pause||`` block (`200 ms`).

```blocks
opamp.start(OpAmpChannel.OpAmp0, OpAmpMode.HighSpeed)
forever(function () {
    if (opamp.isRunning(OpAmpChannel.OpAmp0)) {
        pixel.setColor(0x00ff00)
    } else {
        pixel.setColor(0xff0000)
    }
    pause(200)
})
```

## Step 3 @fullscreen

When `OpAmp 0` is running on the XIAO RA4M1, its amplified signal appears directly on pin **D3** (**A3**).

Inside the `if` branch, add a ``||console:console log value||`` block with `"opamp"` and ``||pins:analog read pin A3||`` so you can plot the amplified output.

```blocks
opamp.start(OpAmpChannel.OpAmp0, OpAmpMode.HighSpeed)
forever(function () {
    if (opamp.isRunning(OpAmpChannel.OpAmp0)) {
        pixel.setColor(0x00ff00)
        console.logValue("opamp", pins.A3.analogRead())
    } else {
        pixel.setColor(0xff0000)
    }
    pause(200)
})
```

## Step 4 @fullscreen

To save battery power when your sensor measurement finishes, you can turn the amplifier off with ``||opamp:stop OpAmp 0||``.

Wait `5000 ms` after starting `OpAmp 0`, then stop it to see the status switch from green to red.

```blocks
opamp.start(OpAmpChannel.OpAmp0, OpAmpMode.HighSpeed)
pause(5000)
opamp.stop(OpAmpChannel.OpAmp0)
forever(function () {
    if (opamp.isRunning(OpAmpChannel.OpAmp0)) {
        pixel.setColor(0x00ff00)
        console.logValue("opamp", pins.A3.analogRead())
    } else {
        pixel.setColor(0xff0000)
    }
    pause(200)
})
```

## Step 5 @fullscreen

Look at the simulator! Notice the **Analog frontend** panel under the board:
- For the first 5 seconds, `OP0: running (high speed, topology 0)` is shown and the NeoPixel glows **green**.
- Click **Show console Simulator** to watch `"opamp"` readings log from pin **A3**.
- After 5 seconds, `OP0: stopped` appears and the NeoPixel turns **red**.

To try this on a real @boardname@:
1. For a **1× voltage follower** (buffer), connect **D2** (`IN-`) directly to **D3** (`OUT`), and feed your signal into **D1** (`IN+`).
2. Or wire feedback resistors between **D3** (`OUT`), **D2** (`IN-`), and `GND` for higher gain.
3. Click **Download** to flash via WebUSB DFU (remove `pause(5000)` and `stop` if you want continuous amplification).

```package
seeed-xiao-ra4m1
```

```config
feature=opamp
```
