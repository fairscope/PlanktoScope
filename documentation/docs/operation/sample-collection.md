# Collect a sample

!!! tip "In short"

    1. Tow a plankton net slowly, or take water from a culture.
    2. Write down the date, the time (UTC) and the position of the tow, and the volume of water filtered.
    3. Sieve the sample with the sieve of the optic line you will use.

You need water that contains plankton. A culture from a lab works. In the field, the usual tool is a plankton net; even a small lake or river has enough plankton.

## Plankton net

A plankton net is a cone of fine mesh that ends in a small bottle, the cod end. As the net moves through the water, the mesh lets water out and keeps the plankton, which collect in the cod end.

- **Mesh**: down to 20 µm. The finer the mesh, the smaller the organisms you keep, and the faster the net clogs.
- **Towing**: behind a boat at less than 2 knots, or by hand from a bank or a pier.

## What to write down

The [Metadata page](first-acquisition.md#3-metadata-describe-your-sample) of the dashboard asks for the following. Note them while you sample: they cannot be found again afterwards.

| What | Unit | Needed for |
| --- | --- | --- |
| Date and time at the start of the tow | UTC | Every sampling gear |
| Latitude and longitude at the start | Degrees | Every sampling gear |
| Date, time and position at the end | UTC, degrees | Horizontal net |
| Mouth opening diameter, length and mesh size of the net | cm, cm, µm | Horizontal and vertical nets |
| Filtered volume: the water that went through the net | L | Horizontal and vertical nets |
| Minimum and maximum depth | m | Nets and Niskin bottle |
| Collected volume: the concentrated sample you bring back | mL | Nets and Niskin bottle |

## Compute the filtered volume

The filtered volume is the water that went through the mouth of the net: the area of the mouth multiplied by the distance towed.

`filtered volume (L) = π × radius² × distance × 1000`, with the radius of the mouth and the distance in metres.

| Tow | Distance |
| --- | --- |
| Vertical net | Maximum depth minus minimum depth |
| Horizontal net | Distance between the starting point and the ending point, or speed in m/s × duration in s (2 knots is about 1 m/s) |

For example, a net with a mouth of 20 cm (radius 0.1 m) pulled up from 10 m filters 3.14 × 0.1² × 10 × 1000 = 314 L.
A flowmeter in the mouth of the net is more exact, above all when the net clogs: note its reading at the start and at the end.

## Before the acquisition

Image the sample soon after you collect it, and mix it gently before each use: plankton settles.

Sieve the sample with the sieve of the optic line you use, so that no object is larger than the flow cell can take:

| Optic line | Flow cell | Sieve |
| --- | --- | --- |
| 100 | 100 µm | 85 µm |
| 300 | 300 µm | 200 µm |
| 500 | 500 µm | 400 µm |

If the sample is so dense that the objects touch or overlap on the image, dilute it: mix one volume of sample with one volume of filtered water of the same kind (filtered sea water for a marine sample), and look again.
Filtered water brings no organism of its own into the sample.
Objects that touch are counted as one, and a dense sample clogs the flow cell.

Note the mesh of the sieve and how many times you concentrated or diluted the sample: the Metadata page asks for the **Sieve Mesh Size** and the **Concentration Factor**.
The [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) counts the Concentration Factor as 1 for a sample used as collected, above 1 for a concentrated sample and below 1 for a diluted one: 0.5 after the dilution above.

## Next

[Your first acquisition](first-acquisition.md).
