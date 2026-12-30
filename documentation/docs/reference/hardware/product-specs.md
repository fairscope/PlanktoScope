# Product Specifications

This page gives the size, the optics, the fluidics and the electronics of each PlanktoScope, one version after the other. The [hardware changelog](./changelog.md) tells how one version led to the next.

## v3.0

The [specifications of the PlanktoScope v3.0](https://www.fairscope.com/docs/planktoscope-v3/specifications) are on fairscope.com, with one column for each flow cell, 100, 300 and 500 µm.

## v2.6

Overview:

![PlanktoScope v2.6 with its length, width and height](../../images/hardware/v2.6/size.webp)

_Outer size with the pump and the feet, without the syringe and the tube holder, rounded to 0.5 cm._

- Weight: 3.5 kg
- Enclosure:

    - Dimensions: 26 cm (length) x 12.5 cm (width) x 13.5 cm (height with the pump and the feet, or 10.5 cm for the case alone)
    - Source: FairScope assembly model of the v2.6. The case is shorter than that of the v2.5.
    - Material: bamboo plywood
    - Fabrication process: CNC milling

### Functionalities

- Automated image acquisition, with a motorized pump and an embedded computer
- Precise focus adjustment, with motorized linear actuators
- Continuous mixing of input sample to prevent sedimentation of heavier particles, with a USB-powered bubbler
- On-board image processing, with the embedded computer
- Local Wi-Fi network hotspot for local operation from a connected phone, tablet or laptop, with the embedded computer
- Internet connectivity via Wi-Fi or Ethernet for remote operation, with the embedded computer

### Subsystems

Optics:

![LED, flow cell, objective lens, tube lens and camera, spread out on one line](../../images/hardware/v2.6/optical-path.webp)

_The optical path, spread out. The light goes from the LED to the camera._

![The field of view on the flow cell and enlarged, with circles of 20, 50, 100 and 200 µm](../../images/hardware/v2.6/field-of-view.webp)

_What one image shows, on the flow cell and enlarged. The position and the direction of the image on the flow cell are indicative. The outline of the flow cell is the outside of the glass. The circles are to scale._

- Imaging characteristics:

    - Optical magnification: 2.08 nominal (focal length of the tube lens divided by that of the objective lens)
    - Field of view: 3062 µm x 2295 µm
    - Optical pixel size: 0.75 µm
    - Depth of field: 95 µm

- Internal camera: [Raspberry Pi High Quality Camera](https://www.raspberrypi.com/products/raspberry-pi-high-quality-camera/)

    - Sensor: Sony IMX477R
    - Resolution: 12.3 Megapixels (4056 x 3040 pixels)

- Lenses:

    - Objective lens: 12 mm focal length, M12
    - Tube lens: 25 mm focal length, M12
    - Lens mount: M12x0.5
    - Source: [v2.6 hardware configuration](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/device-backend/default-configs/v2.6.hardware.json), where `acq_fnumber_objective` is the focal length of the objective lens in mm and `process_pixel_fixed` the pixel size in µm

- Illumination: [white LED](https://www.adafruit.com/product/754)

Fluidics:

![Syringe, flow cell, tubes, pump and waste tube in blue](../../images/hardware/v2.6/sample-path.webp)

_The path of the sample, in blue._

- Flow cell: [300 µm, sold in packs of 5](https://www.fairscope.com/shop/925)

    - Channel thickness: 300 µm
    - Material: glass

- Internal tubing:

    - Material: Tygon S3 (contains no BPA or phthalates)
    - Dimensions: 1.6 mm (1/16") inner diameter, 3.2 mm (1/8") outer diameter
    - Connectors: Luer lock

- Peristaltic pump
- Sample intake capacity: 20 mL

Other internal electronics:

![The PlanktoScope HAT lifted above the Raspberry Pi](../../images/hardware/v2.6/boards.webp)

_The two boards, the HAT lifted above the Raspberry Pi._

- Embedded computer: [Raspberry Pi 4 Model B](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

    - Processor: Broadcom BCM2711, Quad core Cortex-A72 (ARM v8) 64-bit SoC @ 1.8 GHz
    - Memory: 4 GB RAM
    - Storage: 128 GB capacity (micro-SD card, UHS speed class 3)

- Control board: [PlanktoScope HAT](./hat.md) v1.3. The first units, built in spring 2023, have the HAT v1.2. See [how to tell them apart](./hat.md#which-hat-is-in-which-planktoscope).

External interfaces & connectivity:

![USB and Ethernet ports, and the on/off button](../../images/hardware/v2.6/ports-top.webp)

_On the top of the case, without the small cover._

![12 V power input near the base](../../images/hardware/v2.6/ports-side.webp)

_On the side of the case: the 12 V power input, the only one._

- Expansion: 2 USB 3.0 ports, 2 USB 2.0 ports
- Wired networking: Gigabit Ethernet
- Wireless networking: 2.4 GHz and 5.0 GHz 802.11ac Wi-Fi
- Power input: 12 V DC, up to 4 A of current draw (5.5 x 2.1 mm DC barrel jack, center positive)
- Latching push-button switch to toggle power

External AC-to-DC power adapter:

- Input: 100-240 V AC, 50-60 Hz (IEC 60320 C8 socket)
- Output: 12 V DC, up to 4 A of current output (5.5 x 2.1 mm DC barrel jack, center positive)
- Dimensions: 126 mm (length) x 52 mm (width) x 35.5 mm (height)
- Weight: 0.25 kg

### System performance

Image acquisition throughput:

- Volume of sample measured: 2.1 µL per acquired image
- Volume of sample pumped: 10 µL per acquired image, by default
- Maximum image acquisition rate: ~60 images/min

Samples:

- Object size range:

    - Minimum for taxonomy: ~50 µm diameter for round objects
    - Maximum: ~200 µm diameter for round objects (larger objects will clog the flow cell)

### How to cite

In your methods, name the instrument and its maker: "Samples were imaged with a PlanktoScope v2.6 (FairScope, Saint-Martin-des-Champs, France)".

Then cite the article that describes it: Pollina T, Larson AG, Lombard F, Li H, Le Guen D, Colin S, de Vargas C and Prakash M (2022). PlanktoScope: Affordable Modular Quantitative Imaging Platform for Citizen Oceanography. _Frontiers in Marine Science_ 9:949428. [doi.org/10.3389/fmars.2022.949428](https://doi.org/10.3389/fmars.2022.949428). The [BibTeX entry](https://github.com/fairscope/PlanktoScope#citing-planktoscope) is ready to copy on GitHub.

## v2.5

No longer produced.

Overview:

![PlanktoScope v2.5 with its length, width and height](../../images/hardware/v2.5/size.webp)

_Size of the case with the pump, without the tube holder and the syringe. Without the pump, the height is 10.5 cm. Sizes are rounded to the nearest 0.5 cm._

- Enclosure:

    - Dimensions: 27.5 cm (length) x 12.5 cm (width) x 13.5 cm (height with the pump, or 10.5 cm without it)
    - Source: [v2.5 case cutting file](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/hardware/v2.5/case/PlanktoScope-Case.dxf); FairScope assembly model for the height with the pump
    - Material: Valchromat (some units in FunderMax)
    - Fabrication process: CNC milling

### Functionalities

- Automated image acquisition, with a motorized pump and an embedded computer
- Precise focus adjustment, with motorized linear actuators
- On-board image processing, with the embedded computer
- Local Wi-Fi network hotspot for local operation from a connected phone, tablet or laptop, with the embedded computer
- Internet connectivity via Wi-Fi or Ethernet for remote operation, with the embedded computer

### Subsystems

Optics:

![LED, flow cell, objective lens, tube lens and camera, spread out on one line](../../images/hardware/v2.5/optical-path.webp)

_The optical path, spread out. The light goes from the LED to the camera._

![The field of view on the flow cell and enlarged, with circles of 20, 100, 200 and 500 µm](../../images/hardware/v2.5/field-of-view.webp)

_What one image shows, on the flow cell and enlarged. Its long side runs along the flow cell. The glass is drawn with its walls. The circles are to scale._

- Imaging characteristics:

    - Field of view: 3569 µm x 2675 µm
    - Optical pixel size: 0.88 µm

- Internal camera: [Raspberry Pi High Quality Camera](https://www.raspberrypi.com/products/raspberry-pi-high-quality-camera/)

    - Sensor: Sony IMX477R
    - Resolution: 12.3 Megapixels (4056 x 3040 pixels)

- Lenses:

    - Objective lens: 16 mm focal length, M12
    - Tube lens: 25 mm focal length, M12
    - Lens mount: M12x0.5

- Illumination: [white LED](https://www.adafruit.com/product/754)

Fluidics:

![Syringe, flow cell, pump and waste tube in blue](../../images/hardware/v2.5/sample-path.webp)

_The path of the sample, in blue._

- Flow cell: [300 µm, sold in packs of 5](https://www.fairscope.com/shop/925)

    - Channel thickness: 300 µm ([v2.5 parts list](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-kit))
    - Material: glass

- Internal tubing:

    - Material: Tygon S3 (contains no BPA or phthalates)
    - Dimensions: 1.6 mm (1/16") inner diameter, 3.2 mm (1/8") outer diameter
    - Connectors: Luer lock

- Peristaltic pump
- Sample intake capacity: 20 mL

Other internal electronics:

![The two boards, lifted one above the other](../../images/hardware/v2.5/boards.webp)

_The two boards, lifted one above the other._

- Embedded computer: [Raspberry Pi 4 Model B](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

    - Processor: Broadcom BCM2711, Quad core Cortex-A72 (ARM v8) 64-bit SoC @ 1.8 GHz
    - Memory: 4 GB RAM
    - Storage: 128 GB capacity (micro-SD card, UHS speed class 3)

- Control board: [PlanktoScope HAT](./hat.md) v1.2

External interfaces & connectivity:

![USB 2.0, USB 3.0, Ethernet and 12 V connectors](../../images/hardware/v2.5/ports-top.webp)

_On the top of the case, without the small cover._

- Expansion: 2 USB 3.0 ports, 2 USB 2.0 ports
- Wired networking: Gigabit Ethernet
- Wireless networking: 2.4 GHz and 5.0 GHz 802.11ac Wi-Fi
- Power input: 12 V DC, up to 4 A of current draw (5.5 x 2.1 mm DC barrel jack, center positive)

External AC-to-DC power adapter:

- Input: 100-240 V AC, 50-60 Hz (IEC 60320 C8 socket)
- Output: 12 V DC, up to 4 A of current output (5.5 x 2.1 mm DC barrel jack, center positive)
- Dimensions: 126 mm (length) x 52 mm (width) x 35.5 mm (height)
- Weight: 0.25 kg

### System performance

Image acquisition throughput:

- Volume of sample pumped: 10 µL per acquired image, by default
- Maximum image acquisition rate: ~60 images/min

Samples:

- Object size range:

    - Maximum: ~200 µm diameter for round objects (larger objects will clog the flow cell)

## v2.1

No longer produced.

Overview:

![PlanktoScope v2.1 with its length, height and width](../../images/hardware/v2.1/size.webp)

_Size of the case, without the syringes and the pump. With the pump, the length is 32 cm._

- Enclosure:

    - Dimensions: ~31 cm (length, or 32 cm with the pump) x ~5.5 cm (width) x ~15 cm (height)
    - Material: acrylic, plywood, or fiberboard
    - Fabrication process: laser cutting

### Functionalities

- Automated image acquisition, with a motorized pump and an embedded computer
- Precise focus adjustment, with motorized linear actuators
- On-board image processing, with the embedded computer
- Local Wi-Fi network hotspot for local operation from a connected phone, tablet or laptop, with the embedded computer
- Internet connectivity via Wi-Fi or Ethernet for remote operation, with the embedded computer

### Subsystems

Optics:

![LED, flow cell, objective lens, tube lens and camera, spread out on one line](../../images/hardware/v2.1/optical-path.webp)

_The optical path, spread out. The light goes from the LED to the camera._

![The field of view on the flow cell and enlarged, with circles of 20, 100, 200 and 500 µm](../../images/hardware/v2.1/field-of-view.webp)

_What one image shows, on the flow cell and enlarged. The circles are to scale._

- Imaging characteristics:

    - Field of view: 2300 µm x 1730 µm
    - Optical pixel size: 0.75 µm

- Internal camera: [Raspberry Pi Camera Module 2](https://www.raspberrypi.com/products/camera-module-v2/)

    - Sensor: Sony IMX219
    - Resolution: 8 Megapixels (3280 x 2464 pixels)

- Lenses:

    - Objective lens: 16 mm focal length, M12
    - Tube lens: 25 mm focal length, M12
    - Lens mount: M12x0.5
    - Source: [Pollina et al., 2022](https://www.frontiersin.org/articles/10.3389/fmars.2022.949428/full), section 3.1.2, and the [v2.1 hardware configuration](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/device-backend/default-configs/v2.1.hardware.json)

- Illumination: [white LED](https://www.adafruit.com/product/754)

Fluidics:

![Syringes, tubes, flow cell and pump in blue](../../images/hardware/v2.1/sample-path.webp)

_The path of the sample, in blue._

- Flow cell: [ibidi µ-Slide I Luer channel slide](https://ibidi.com/channel-slides/50-141--slide-i-luer.html)

    - Thickness: 200 µm, 400 µm, 600 µm, or 800 µm
    - Material: Plastic (no surface modification)

- Internal tubing:

    - Material: Tygon S3 (contains no BPA or phthalates)
    - Dimensions: 1.6 mm (1/16") inner diameter, 3.2 mm (1/8") outer diameter
    - Connectors: Luer lock

- Peristaltic pump
- Sample intake capacity: 20 mL

Other internal electronics:

![The boards, lifted one above the other](../../images/hardware/v2.1/boards.webp)

_The boards, lifted one above the other._

- Embedded computer: [Raspberry Pi 4 Model B](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/)

    - Processor: Broadcom BCM2711, Quad core Cortex-A72 (ARM v8) 64-bit SoC @ 1.8 GHz
    - Memory: 4 GB RAM

- Control boards:

    - [Adafruit Stepper Motor HAT](https://www.adafruit.com/product/2348)

        - Input voltage: 5 - 12 V DC
        - Output voltage: 4.5 - 13.5 V DC
        - Output current: up to 1.2 A continuous, 3 A peak

    - [Adafruit Ultimate GPS HAT](https://www.adafruit.com/product/2324)
    - Yahboom Cooling Fan HAT

External interfaces & connectivity:

![USB-C, micro-HDMI, motor power and GPS antenna connectors](../../images/hardware/v2.1/ports-top.webp)

_On the top of the case._

![USB 2.0, USB 3.0 and Ethernet ports](../../images/hardware/v2.1/ports-end.webp)

_On the end of the case, next to the Raspberry Pi._

- Expansion: 2 USB 3.0 ports, 2 USB 2.0 ports, 2 micro-HDMI ports
- Wired networking: Gigabit Ethernet
- Wireless networking: 2.4 GHz and 5.0 GHz 802.11ac Wi-Fi
- Power input for embedded computer: 5 V DC, up to 3 A of current draw (USB-C)
- Power input for motors: 5 - 12 V DC, depending on pump motor (5.5 x 2.1 mm DC barrel jack, center positive)
