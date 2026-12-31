# Calibrate your PlanktoScope

Photograph the same copepod on two days, with a brighter light on the second, and it looks like two different animals. A calibration brings the light and the colours of the camera to the same target each time, so that the images of your PlanktoScope can be compared. You start it, and it runs by itself.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

## When to calibrate

| What happened | What to run |
| --- | --- |
| Your PlanktoScope is new, from FairScope | [Camera calibration](#camera-calibration), before your first acquisition |
| You assembled or repaired it yourself | Camera calibration, then [Pixel Size](#pixel-size) and [Pump](#pump) |
| You swapped the optic line for another one, without opening it | Camera calibration |
| You took the optics apart, or replaced a lens | Camera calibration, then [Pixel Size](#pixel-size) |
| You replaced the flow cell or the LED | Camera calibration |
| You replaced the pump tube | [Pump](#pump) |
| You [updated the software](software-upgrades.md#after-an-update) | Camera calibration, then check the [Pixel Size](#pixel-size) |
| The Lightness or Saturation panel of [Validation](quality-control.md) warns | Camera calibration |

??? info "Why these ones"

    - The **camera calibration** sets the light and the colour gains from the live image. Run it when something on the path of the light has changed.
    - The **pixel size** depends on the lenses. The light does not change it.
    - The **pump** calibration depends on the tube, which wears with use.

## Camera calibration

1. Fill the flow cell with your sample or with clean water, never with air.
2. On **Preview**, turn the light **On** and focus.
3. Press **Calibrate**, then **Start calibration**. Wait for **Calibration Successful**.

![The Calibration window: the live image, and the Start calibration button, the only part in full light](images/calibrate/window.webp)

### What happens

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The image, dark and yellow](images/calibrate/state-1.webp)
**1. Initialization.** The light and the colours start from preset values.
</div>
<div markdown>
![The image, grey](images/calibrate/state-2.webp)
**2. Desaturation.** The colour cast goes away.
</div>
<div markdown>
![The image, bright, on a light background](images/calibrate/state-3.webp)
**3. Exposure.** The light rises to the target.
</div>
</div>

These three are one image, modified to show each step.

If the window shows **Calibration Failed**, check that the flow cell is full and clean and that the image is in focus, then press **Retry**.

The same window opens by itself on the Acquisition page when you change the magnification.

??? info "The values it sets"

    | Step | What it adjusts |
    | --- | --- |
    | 1. Initialization | Starts from preset values: a low LED intensity, a red gain of 2.00 and a blue gain of 1.80. |
    | 2. Desaturation | The red and blue gains of the camera, until the image has no colour cast (target 0% saturation). |
    | 3. Exposure | The intensity of the LED, until the image reaches the target brightness (230 out of 255). The image is checked as a grid of 400 zones. |

    While it runs, the button reads **Stop**. At the end, the window shows the values found: LED intensity, red and blue gains, saturation and brightness.

## The Calibration page

Most people never need this page. It is there to set up an instrument, and you can do all your acquisitions without it.

It is not in the menu. Open [http://192.168.4.1/ps/node-red-v2/dashboard/calibration](http://192.168.4.1/ps/node-red-v2/dashboard/calibration), or add `/ps/node-red-v2/dashboard/calibration` to the address of your PlanktoScope.

![The Calibration page: 1 the START SEQUENCE button, 2 White Balance, 3 Lightness, 4 Pixel Size, 5 Pump Calibration](images/calibrate/page.webp)

The **LED** label says **OFF** until the sequence runs, even when the light is on.

| Tool | Use it to | When |
| --- | --- | --- |
| 1. **START SEQUENCE** | Run the three steps of the camera calibration | Instead of the button of Preview |
| 2. [White Balance](#white-balance) | Set the colour gains of the camera by hand | Instead of the camera calibration |
| 3. [Lightness](#lightness) | Set the intensity of the LED by hand | Instead of the camera calibration |
| 4. [Pixel Size](#pixel-size) | Measure the size of a pixel with a ruler | After you assemble or change the optics |
| 5. [Pump](#pump) | Measure how much liquid the pump really moves | After you change the pump tube. The protocol advises about once a year |

??? info "START SEQUENCE and the camera calibration are not exactly the same"

    While the sequence runs, the button reads **EMERGENCY STOP**; at the end, it reads **SUCCESS (RESTART)**.

    Its rules are not exactly those of **Preview**, so the two can save different values.
    It does not check at the end that the brightness reached its target: look at the live image before you go on.

### White Balance

1. **Refresh Gains** resets the gains to their defaults.
2. The page shows the red, green and blue values measured on the image, and its saturation.
3. **Apply Single Step** corrects the gains once; **Auto Calibrate (Target 0%)** repeats until the saturation is close to 0%. **Stop** ends it.

### Lightness

Under **LED Control**, raise or lower the intensity of the LED by the step you choose. **Measured Luminance** shows the brightness measured in the centre of the image, from 0 to 255. The camera calibration aims at 230.

### Pixel Size

To know the size of an organism, the software must know the size of a pixel. You measure it with a micrometric ruler, a small plate engraved with a scale fine enough to be read under a microscope.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The four steps of the Pixel Size tool](images/calibrate/pixel-size.webp)
</div>
<div markdown>
1. Place the ruler where the flow cell sits, in focus and parallel to an edge of the image, and press **Reset the positions of the markers**.
2. Drag the ends of the red line onto two marks of the ruler.
3. Enter the **Known distance (µm)** between them.
4. Press **Save calibration**. The page shows the **Real pixel size (µm/pixel)**.
</div>
</div>

Compare it with the pixel size of your magnification setting. A large difference means that the parts mounted do not match the setting chosen.

| High Mag | Medium Mag | Low Mag |
| --- | --- | --- |
| 0.53 µm | 0.75 µm | 1.34 µm |

!!! warning "Check that your next acquisition used the value you saved"

    Choosing a magnification on the Acquisition page sets the pixel size back to the value of that setting.

    The pixel size an acquisition used is written in the `process_pixel` column of its EcoTaxa export (see [Get your data out](your-data.md)), and every size in the export, in µm, is computed with it.

    The real pixel size is the known distance divided by the distance measured on the full-size image, in pixels.

### Pump

You weigh the water that the pump has moved. All you need is a scale, since 1 g of water is 1 mL.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The first two steps of the Pump Calibration tool: place a scale, run a liquid transfer](images/calibrate/pump.webp)
</div>
<div markdown>
1. Place the scale under the waste container, and tare it.
2. Press **Run Test**. The pump moves the **Target Volume**, 10 mL by default.
3. Enter the weight measured as the **Measured Volume**. The page shows the **Suggested steps per 1 mL**.
4. **Validate & Save** stores the new number of steps per mL.
</div>
</div>

Do it after you change the pump tube, or if the pump does not move the volume you ask for.
The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) advises to do it about once a year (step 9).

??? info "What the pump changes in your data"

    The pump does not set the **Volume Imaged** of your data: that volume comes from the size of an image, the thickness of the flow cell and the number of images.
    A pump that moves less than it should can show part of the same water in two images, and one that moves more uses more sample.
    In both cases, the **Total Volume Pumped** shown is not the volume really pumped.

    The suggested number of steps is the target volume divided by the measured volume, times the current number of steps. The default is 3220 steps per mL on a PlanktoScope v3.0.
