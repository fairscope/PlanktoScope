# Clean after each use

Water that dries in a PlanktoScope leaves its salt and its organisms on the walls of the tubing and of the flow cell. A rinse with distilled water, after each acquisition, takes them away while they are still wet.

!!! info "Guides with drawings, for each model"

    FairScope's guides show each step:

    | Model | Clean and store | Pump and LED |
    | --- | --- | --- |
    | **v3.0** | [Clean and store](https://www.fairscope.com/docs/planktoscope-v3/clean-and-store) | [Look after the pump](https://www.fairscope.com/docs/planktoscope-v3/pump-care) |
    | **v2.6** | [Clean and store](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-clean-and-store) | [Look after the pump](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-pump-care), [Replace the LED](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-led) |
    | **v2.5** | [Clean, store and repair](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-clean-and-store) | On the same page |
    | **v2.1** | [Clean and store](https://www.fairscope.com/docs/planktoscope-v2-1/v2-1-clean-and-store) | |

## Rinse the fluidic path

After every acquisition, before the line has time to dry:

1. Run distilled water through the line at a high flow rate.
2. Check that no plankton or debris is left, above all on the inner walls of the flow cell.

Use the pump from the **Preview** page, or a syringe on the inlet tube.

When objects stay stuck at the same place from one picture to the next, the **Validation** page may ask you to "flush the flowcell with cleaning buffer". Rinse as above, and if they are still there, clean deeply, as below.

## Clean deeply when the line is very dirty

1. Pump 10 ml of Decon 90, a laboratory detergent, diluted to 10% in distilled water, at a low flow rate.
2. Leave it in the line for 30 minutes to one night.
3. Rinse with 30 ml of distilled water at a high flow rate.

Wear gloves and safety glasses.

## Store the flow cell wet

1. Leave distilled water in the flow cell and close the bottom, on the side of the pump, with one Luer plug. Leave the top, on the side of the syringe, open, so that pressure does not build up.
2. For more than 10 days, add 1% bleach to the distilled water. It stops bacteria and biofilm, the thin layer that they leave on the glass.

## Clean the optics

1. Switch the PlanktoScope off and unplug it.
2. Blow the dust off with a dust blower.
3. Clean the lenses with lens cleaning solution and lens tissue. Wipe gently in circles, from the centre outwards. Do not press: a rough cloth or too much pressure scratches the lens.
4. Dry with a new lens tissue.

The outside of the flow cell is cleaned with less. Blow the dust off, then use optical paper for the rest, as ordinary paper can scratch it.

Never touch the lenses or the camera sensor with your fingers.

If you took the optics apart or replaced a lens, [calibrate](calibration.md) again.

## Look after the pump

The rollers of the pump press on a soft tube to push the water along, and it is the tube that wears out.

- Now and then, put a thin layer of silicone grease on the outside of the pump tube. It keeps the pump from stalling.
- Replace the tube when it leaks, when the flow gets weak or when it looks flat. The supplier rates it for 200 hours of pumping, as explained in [Look after the pump](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-pump-care).
- Before you store a v3.0, take the tube out of the pump, so that the rollers do not flatten it.

## Hours of use of the LED

The software counts every second that the LED has been on. The dashboard does not show this count on the pages of everyday use, but you can read it in the topic `status/led-operating-time` of the [MQTT API](../reference/software/interfaces/mqtt.md#topics-used-by-the-web-pages).

## Keep the software up to date

[Update or reset the software](software-upgrades.md) explains how to install a new version.
