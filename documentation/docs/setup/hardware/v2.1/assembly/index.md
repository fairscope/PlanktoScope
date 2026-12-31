# Assembly guide of the PlanktoScope

!!! info "The PlanktoScope v2.1 is no longer sold"

    Its newest software is v2025.0.0: download the [adafruithat image](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Badafruithat.img.xz). Do not install v2026.0.1. The work to support this version again is followed in [issue #1102](https://github.com/fairscope/PlanktoScope/issues/1102).

    FairScope has newer guides with drawings: [parts](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-kit), [case](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-cut-case), [assembly](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-assembly).

![Complete](images/pictures/complete.webp)

This guide leads from loose parts to a complete PlanktoScope v2.1 in 33 steps, and the last one is a cup of tea.

These CAD renders go with it:

- [CAD renders for the assembly guide](https://docs.google.com/presentation/d/13zDOGUVqgMvG0O11IOMVPIQBnWrfpkxs6CpLTylAv8o/present?slide=id.g8352987986_0_674)

Each piece of the laser-cut structure has a letter (A, J, L, K, H, F, E, C, B, N, M, D, G, I), which the guide uses to name it:

![laser-cut part labels](images/laser-cut-part-labels.jpg)

## Step 1: Gather everything you need

The [v2.1 hardware kit production guide](../kit/index.md) gives the full list of tools and parts. You need:

- Laser cut structure
- M12 lenses
- Peristaltic pump and tubing
- Raspberry Pi, motor driver board, GPIO connectors
- Flashed SD card
- Stepper motors
- PiCam and flex cable
- GPIO ribbon connector, headers, HATs, LED
- DC Power terminal
- Magnets
- Super glue
- Standoffs (M2.5), M3 screws and nuts

Have your screwdriver kit, your soldering iron and the components within reach. Remember to flash the PlanktoScope image on the SD card before you install the Raspberry Pi.

If soldering, tapping or wiring is new to you, take the time to learn about it first.

Soldering involves great heat and materials that can be toxic, so take the proper precautions.

## Step 2: Standoff installation
![step-2](images/pictures/step-2.webp)
![step-2 standoff location](images/render/step-2.webp)

Place 8 standoffs (M2.5 6mm) into the designated holes on the laser-cut base A. A pair of pliers makes the job easier. Do not overtighten the standoffs, as the base can crack.

![step-3](images/pictures/step-3.webp)

## Step 3: Motor HAT preparation
![step-4](images/pictures/step-4.webp)

Insert and solder the terminal blocks and headers onto the motor driver PCB. 

![step-5](images/pictures/step-5.webp)

Place the motor driver PCB on to the indicated standoffs.

## Step 4: Magnets setup
![step-6](images/pictures/step-6.webp)

Take a moment to think about what the magnets will do in the microscope. Those of the sample stage must attract those of the flow cell holder, and those of the objective holder must attract those of the mount. Keep this in mind while you fit the magnets and tap the M12 holders, so that each part faces the right way.

![step-8](images/pictures/step-8.webp)

You can now fix the magnets into their holes on sample stage **B**, preferably with glue.
If a hole is too small, widen it with a handheld drill, but the magnet should stay snug in it. Check the polarity before you glue, because the magnets are impossible to remove afterwards.

## Step 5: Sample stage assembly
![step-9](images/pictures/step-9.webp)

Do not be alarmed by the change of color, this is still the sample stage **B**. Fit the pegs of the driver mounts into the holes of the sample stage, and glue them with superglue or epoxy. If it helps, spin the shafts to align the driver mounts on the 2 steppers.

![step-10](images/pictures/step-10.webp)

You should now have a sample stage and motor assembly that looks like this.

## Step 6: Lenses tapping and mounting
![step-12](images/pictures/step-12.webp)

You now need to tap the holes for the M12 lenses in the mounts **M** and **D**. Tap the two mounts together, the one for the objective and the one for the tube lens, so that they stay aligned, and keep the tap as straight as you can. A drop of mineral or olive oil helps. Use a right-hand tap, which goes down when you turn it clockwise.

![step-13](images/pictures/step-13.webp)
![step-14](images/pictures/step-14.webp)

![step-6-2](images/render/step-6-2.webp)

You can now screw the tube lens (25 mm) in part **D**, and the objective lens (16 mm) in part **M**.
![step-14](images/pictures/step-15.webp)

## Step 7: Camera preparation
Unscrew the lens from the Pi camera, taking care not to disturb the sensor underneath.
![image-22](images/pictures/image-22.webp)
![image-30](images/pictures/image-30.webp)

## Step 8: Camera mount
![step-17](images/pictures/step-17.webp)

Mount the camera on the camera mount **G**, with the holes made for it. Keep oil and dust away from the sensor.

## Step 9: LED preparation
![step-18](images/pictures/step-18.webp)

Wire the LED and put it into its mount **F**. If you do the wiring yourself, leave the wires long enough to reach the motor driver, at the other end of the microscope. A bit of glue between **F** and the motor mount **E** makes the assembly easier, though it is not required.

!!! warning
    ![Led](images/render/led.webp)

    This picture shows the correct wiring of the LED. Check that the red wire is on its long pin.


## Step 10: Vertical slices assembly
You can now start placing the motor mount and LED assembly, **B**,
![step-5](images/render/step-5.webp)

**C**,
![step-6](images/render/step-6.webp)

**D**,
![step-7](images/render/step-7.webp)

**E**,
![step-8](images/render/step-8.webp)

**F**,
![step-8](images/render/step-9.webp)

and **G** into the base **A**.

## Step 11: Pump setup
Mount the pump on **H**. Thread its wires through the hole, with the tubing of the pump pointed toward the holes of the mount.
![step-19](images/pictures/step-19.webp)

Fix the pump in place.
![step-20](images/pictures/step-20.webp)

## Step 12: Pump mounting
You can now mount the pump on base **A**.
![step-15](images/render/step-15.webp)

Your setup should look like this. Do not worry about the wiring, which comes in the next step.

![step-21](images/pictures/step-21.webp)

## Step 13: Motor HAT wiring
![step-22](images/pictures/step-22.svg)

Wire the steppers and the pump to the terminals of the motor driver board.

!!! info
    The PlanktoScope **uses only bipolar stepper motors** (4 wires coming out, two coils inside), so you need to find the two wires that work together for each coil. The [RepRap Wiki](https://reprap.org/wiki/Stepper_wiring#.22pair.22_wires_on_4_wire_motors) explains well how to do this, with or without a multimeter.
    


!!! tip
    If your wires are too short, you can swap the wiring of the pump and of the focus, but remember to change the configuration later on.

!!! tip
    Pull a little on each wire to check that it is properly connected. It should not come loose.

## Step 14: Raspberry Pi setup and installation
![step-24](images/pictures/step-24.webp)

Insert the flashed SD card into your Raspberry Pi. If it does not hold the PlanktoScope OS yet, [our guide](../../../software/standard-install.md#which-version-to-install) explains how to flash it. You can also put the heat sink on the processor now.

![step-16](images/render/step-16.webp)

Mount the Raspberry Pi, with the SD card inside, on the standoffs of the laser-cut base A.

## Step 15: Standoffs
![step-17](images/render/step-17.webp)

Add 8 standoffs (M2.5 15mm) to fix the motor driver board and the Raspberry Pi to the base. 

![step-25](images/pictures/step-25.webp)

## Step 16: Camera flex cable
![step-26](images/pictures/step-26.webp)

Connect the camera to the Pi with the Pi camera flex cable. Gently pull up the tensioners, insert the cable the right way round, then push the tensioners back in place to hold it. Try not to kink or fold the flex cable too much, as this can damage it.

## Step 17: Power supply wiring
![step-29](images/pictures/step-29.webp)

Connect the power wires to the motor driver board.

!!! tip
    Pull a little on each wire to check that it is properly connected. It should not come loose.

## Step 18: Prepare the GPS HAT

!!! tip
    If you do not have a GPS HAT, skip the steps that speak of it. The PlanktoScope software works without GPS.

![step-18-1](images/render/step-18-1.webp)

Insert the battery to power the GPS HAT and solder the terminal mounts in place.

## Step 19: Install the GPS HAT
![step-18](images/render/step-18.webp)

Mount the GPS HAT over the motor driver PCB using the standoffs attached to the laser cut base **A**.

## Step 20: Install the Fan HAT
![step-19](images/render/step-19.webp)

Place the cooling fan HAT above the Raspberry Pi by mounting it to the standoffs on base **A**.

!!! warning
    Be careful to slide the camera flat cable in the slot in the HAT above the connector.

## Step 21: Secure the HATS
![step-20](images/render/step-20.webp)

Secure the cooling fan HAT and GPS HAT by tightening the 8 screws to the standoffs on base A

## Step 22: Install back panel
![step-21](images/render/step-21.webp)

Insert the laser cut border **I** into base **A**.

## Step 23: GPS output connector
![step-22](images/render/step-22.webp)

Insert the power and GPS connectors into side plate **J**.

## Step 24: Install side panel
![step-23](images/render/step-23.webp)

Place the side plate **J** into the designated slots on the base. You can connect the GPS cable to its connector on the board.

!!! warning
    The GPS connector is quite fragile, so align it properly before you insert it.

## Step 25: Install the other side panel
![step-25](images/render/step-25.webp)

Mount the side plate **K** on base **A** using the assigned slots.

## Step 26: Secure the sides together
![step-26](images/render/step-26.webp)

Secure the laser cut sides with the screws and nuts.

## Step 27: Secure the sides to the base plate
![step-27](images/render/step-27.webp)

Secure the laser cut sides to the base plate **A** with the screws and nuts.

!!! warning
    This is easier with the assembly upside down or on its side, but be careful, as the plates may fall.

## Step 28: Insert the camera ribbon cable in the camera
![step-28](images/pictures/step-28.webp)

You can now connect the flex cable to the camera board. Once again, gently pull up the tensioners, insert the cable the right way round, and push the tensioners back in place to hold it. Try not to kink or fold the cable too much, as this can damage it.

## Step 29: Assemble the GPIO ribbon cable
If your ribbon cable did not come assembled, you have to make it yourself.

It does not really matter which way the connectors face, as long as both face the same way and sit on the same side of the ribbon.

Slide the ribbon into each connector and close it. It has to be pressed really hard, and a vice is by far the best tool for this.

!!! warning
    Once assembled, the ribbon should NOT look like this:
    ![Ribbon wrong](images/pictures/ribbon_wrong.webp)

    It should rather look like this:
    ![Ribbon good](images/pictures/ribbon_good.webp)


## Step 30: Insert the ribbon cable
![step-28](images/render/step-28.webp)

Attach the GPIO ribbon to connect the cooling fan HAT to the GPS HAT.

!!! tip
    You can try to route the flat ribbon from the camera under the ribbon cable you are connecting now.
    ![step-31](images/pictures/step-31.webp)

## Step 31: Fluidic assembly
![step-29](images/render/step-29.webp)

Feed in the tubing from syringe 1 to form the fluidic path as shown.

![step-30](images/render/step-30.webp)

Feed in the tubing from syringe 2 to form the fluidic path as shown

![step-31](images/render/step-31.webp)

Feed in a length of tubing as shown through motor mount **H** and illumination mount **FE**

![step-34](images/pictures/step-34.webp)

## Step 32: Close your PlanktoScope

!!! warning
    Take a moment to check your wiring one last time, and the path of the wires too. Make sure that those of the LED and of the pump stepper are in their own channel.

![step-33](images/render/step-33.webp)

Place the top **L** into the slots on the PlanktoScope body. Secure it in place with screws and nuts.

![step-34](images/render/step-34.webp)

## Step 33: Enjoy!

Congratulations on a job well done. You can have some rest, get a tea and some biscuits!

![step-35](images/render/step-35.webp)

!!! warning
    If this was your first PlanktoScope, you will probably have a few problems of assembly to find and fix before it fully works. The [troubleshooting documentation](../../../../troubleshooting/index.md) is there to help.

## Next steps

Once your PlanktoScope fully works, [Start and connect](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-start) shows you how to use it.
