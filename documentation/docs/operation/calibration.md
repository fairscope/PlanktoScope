# Calibrate your PlanktoScope

The 2026 software has two kinds of calibration:

- the **camera calibration**, which you run from **Preview** before an acquisition, and which runs again by itself when you change the magnification;
- the **Calibration page**, with four manual tools: White Balance, Lightness, Pixel Size and Pump.

Most operators only need the camera calibration.

## Camera calibration

Run it on a new instrument, after you change the optic line, and whenever the Lightness or Saturation panels of Validation warn you.

1. Fill the flow cell with your sample or with clean water. Do not run it with air in the flow cell.
2. On **Preview**, turn the light on and focus.
3. Press **Calibrate**, then **Calibrate** in the window that opens.

It runs in three steps:

| Step | What it adjusts |
| --- | --- |
| 1. Initialization | Starts from the default settings of the camera and the light. |
| 2. Desaturation | The red and blue gains of the camera, until the image has no colour cast (target 0% saturation). |
| 3. Exposure | The intensity of the LED, until the image reaches the target brightness (230 out of 255) across the image. |

If it ends with **Calibration Failed**, check that the flow cell is full and clean, that the light is on and that the image is in focus, then run it again.

## The Calibration page

The Calibration page is not in the menu. Open it by adding `/ps/node-red-v2/dashboard/calibration` to the address of your PlanktoScope, for example `http://192.168.4.1/ps/node-red-v2/dashboard/calibration`. Its tools are meant for setting up an instrument, not for every acquisition.

<!-- Screenshot: images/ui-2026/calibration.png -->

### White Balance

Use it when you want to set the colour gains by hand instead of with the camera calibration.

1. **Refresh Gains** resets the gains to their defaults.
2. The page shows the red, green and blue values measured on the image, and its saturation.
3. **Apply Single Step** corrects the gains once; **Auto Zero Saturation** repeats until the saturation is close to 0%.

### Lightness

Sets the intensity of the LED by hand, while the page shows the brightness measured in the centre of the image.

### Pixel Size

Measures the size of a pixel with a micrometric ruler.

1. Place a micrometric ruler in the field of view, and reset the markers.
2. Drag the ends of the red line onto two marks of the ruler.
3. Enter the known distance between them, in µm.
4. Save. The page shows the result in µm per pixel.

Compare it with the pixel size of your magnification setting: 0.53 µm (High Mag), 0.75 µm (Medium Mag) or 1.34 µm (Low Mag). A large difference means that the parts mounted do not match the setting chosen.

The pixel size an acquisition used is written in the `process_pixel` column of its EcoTaxa export (see [Get your data out](your-data.md)), and every size in the export, in µm, is computed with it. After a Pixel Size calibration, check there that your next acquisition used the value you saved: choosing a magnification on the Acquisition page sets the pixel size back to the value of that setting.

### Pump

Measures how much liquid the pump really moves.

1. Place a scale under the waste container, and tare it.
2. Run the test transfer (10 mL by default).
3. Enter the weight measured, as a volume (1 g of water is 1 mL). The page shows the real speed.
4. **Validate & Save** stores the corrected number of steps per mL.

Run it after you change the pump tube, or if the volumes on Validation look wrong.
