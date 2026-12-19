# Calibrate your PlanktoScope

!!! tip "In short"

    1. Fill the flow cell with sample or clean water, never air.
    2. On **Preview**, turn the light **On** and focus.
    3. Press **Calibrate**, then **Start calibration**. Wait for **Calibration Successful**.

    Do it before your first acquisition, after you change the optic line, and when the Lightness or Saturation panel of Validation warns.

The 2026 software has two kinds of calibration:

- the **camera calibration**, which you run from **Preview** before an acquisition, and which runs again by itself when you change the magnification;
- the **Calibration page**, with the same three steps behind a **START SEQUENCE** button, and four manual tools: White Balance, Lightness, Pixel Size and Pump.

Most operators only need the camera calibration.

## Camera calibration

Run it on a new instrument, after you change the optic line, and whenever the Lightness or Saturation panels of Validation warn you.

1. Fill the flow cell with your sample or with clean water. Do not run it with air in the flow cell.
2. On **Preview**, turn the light on and focus.
3. Press **Calibrate**, then **Start calibration** in the **Camera Calibration** window. While it runs, the button reads **Stop**.

It runs in three steps:

| Step | What it adjusts |
| --- | --- |
| 1. Initialization | Starts from preset values: a low LED intensity, a red gain of 2.00 and a blue gain of 1.80. |
| 2. Desaturation | The red and blue gains of the camera, until the image has no colour cast (target 0% saturation). |
| 3. Exposure | The intensity of the LED, until the image reaches the target brightness (230 out of 255). The image is checked as a grid of 400 zones. |

At the end, the window shows **Calibration Successful** with the values found: LED intensity, red and blue gains, saturation and brightness. If it shows **Calibration Failed**, check that the flow cell is full and clean and that the image is in focus, then press **Retry**.

The same window opens by itself on the Acquisition page when you change the magnification.

## The Calibration page

The Calibration page is not in the menu. Open it by adding `/ps/node-red-v2/dashboard/calibration` to the address of your PlanktoScope, for example `http://192.168.4.1/ps/node-red-v2/dashboard/calibration`. Its tools are meant for setting up an instrument, not for every acquisition.

At the top of the page, under **Calibration steps**, the live image comes with a **START SEQUENCE** button.
It runs the same three steps as the [camera calibration](#camera-calibration): Initialization, Desaturation and Exposure.
While it runs, the button reads **EMERGENCY STOP**; at the end, it reads **SUCCESS (RESTART)**.
Its rules are not exactly those of **Preview**, so the two can save different values.
It does not check at the end that the brightness reached its target: look at the live image before you go on.

Below it are four manual tools:

| Tool | Use it to | When |
| --- | --- | --- |
| [White Balance](#white-balance) | Set the colour gains of the camera by hand | Instead of the camera calibration |
| [Lightness](#lightness) | Set the intensity of the LED by hand | Instead of the camera calibration |
| [Pixel Size](#pixel-size) | Measure the size of a pixel with a ruler | After you assemble or change the optics |
| [Pump](#pump) | Measure how much liquid the pump really moves | After you change the pump tube. The protocol advises about once a year |

### White Balance

Use it when you want to set the colour gains by hand instead of with the camera calibration.

1. **Refresh Gains** resets the gains to their defaults.
2. The page shows the red, green and blue values measured on the image, and its saturation.
3. **Apply Single Step** corrects the gains once; **Auto Calibrate (Target 0%)** repeats until the saturation is close to 0%. **Stop** ends it.

### Lightness

Under **LED Control**, raise or lower the intensity of the LED by the step you choose. **Measured Luminance** shows the brightness measured in the centre of the image, from 0 to 255. The camera calibration aims at 230.

### Pixel Size

Measures the size of a pixel with a micrometric ruler.

1. Place a micrometric ruler where the flow cell sits, in focus and parallel to an edge of the image, and press **Reset the positions of the markers**.
2. Drag the ends of the red line onto two marks of the ruler.
3. Enter the **Known distance (µm)** between them.
4. Press **Save calibration**. The page shows the **Real pixel size (µm/pixel)**: the known distance divided by the distance measured on the full-size image, in pixels.

Compare it with the pixel size of your magnification setting: 0.53 µm (High Mag), 0.75 µm (Medium Mag) or 1.34 µm (Low Mag). A large difference means that the parts mounted do not match the setting chosen.

The pixel size an acquisition used is written in the `process_pixel` column of its EcoTaxa export (see [Get your data out](your-data.md)), and every size in the export, in µm, is computed with it. After a Pixel Size calibration, check there that your next acquisition used the value you saved: choosing a magnification on the Acquisition page sets the pixel size back to the value of that setting.

### Pump

Measures how much liquid the pump really moves.

1. Place a scale under the waste container, and tare it.
2. Press **Run Test**. The pump moves the **Target Volume**, 10 mL by default.
3. Enter the weight measured as the **Measured Volume** (1 g of water is 1 mL). The page shows the real speed and the **Suggested steps per 1 mL**: the target volume divided by the measured volume, times the current number of steps.
4. **Validate & Save** stores the new number of steps per mL.

Run it after you change the pump tube, or if the pump does not move the volume you ask for.
The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) advises to do it about once a year (step 9). The default is 3220 steps per mL on a PlanktoScope v3.0.

The pump does not set the **Volume Imaged** of your data: that volume comes from the size of an image, the thickness of the flow cell and the number of images.
A pump that moves less than it should can show part of the same water in two images, and one that moves more uses more sample.
In both cases, the **Total Volume Pumped** shown is not the volume really pumped.
