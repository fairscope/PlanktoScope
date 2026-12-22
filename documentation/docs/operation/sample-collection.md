# Collect a sample

You need water that contains plankton: a culture from a lab, or a tow in the sea, a lake or a river. Even a small lake or river has enough plankton.

This page is for every PlanktoScope model.

## Plankton net

The net moves through the water. The mesh lets the water out and keeps the plankton, which collect in the cod end.

![A plankton net: the mouth, the mesh, the length and the cod end](images/collect/net.webp)

The finer the mesh, the smaller the organisms you keep, and the faster the net clogs. For the PlanktoScope, use a mesh down to 20 µm.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A net pulled up to the surface](images/collect/vertical.webp)
**Vertical tow.** Lower the net, then pull it straight up.
</div>
<div markdown>
![A net towed behind a boat, under the surface](images/collect/horizontal.webp)
**Horizontal tow.** Behind a boat at less than 2 knots, or by hand from a bank or a pier.
</div>
</div>

## What to write down

Note these while you sample: they cannot be found again afterwards. The [Metadata page](first-acquisition.md#metadata) asks for them.

| What | Unit | Needed for |
| --- | --- | --- |
| Date and time at the start | UTC | Every sampling gear |
| Latitude and longitude at the start | Degrees | Every sampling gear |
| Date, time and position at the end | UTC, degrees | Horizontal net |
| Mouth opening diameter, length and mesh size | cm, cm, µm | Horizontal and vertical nets |
| Filtered volume: the water that went through the net | L | Horizontal and vertical nets |
| Minimum and maximum depth | m | Nets and Niskin bottle |
| Collected volume: the concentrated sample you bring back | mL | Nets and Niskin bottle |

## Compute the filtered volume

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A cylinder: the area of the mouth multiplied by the distance](images/collect/filtered-volume.webp)
</div>
<div markdown>
The filtered volume is the area of the mouth multiplied by the distance towed.

`volume (L) = π × radius² × distance × 1000`

The radius of the mouth and the distance are in metres.
</div>
</div>

For example, a net with a mouth of 20 cm (radius 0.1 m) pulled up from 10 m filters 3.14 × 0.1² × 10 × 1000 = 314 L.

??? info "How to find the distance"

    | Tow | Distance |
    | --- | --- |
    | Vertical net | Maximum depth minus minimum depth |
    | Horizontal net | Distance between the starting point and the ending point, or speed in m/s × duration in s (2 knots is about 1 m/s) |

    A flowmeter in the mouth of the net is more exact, above all when the net clogs: note its reading at the start and at the end.

## Before the acquisition

Image the sample soon after you collect it, and mix it gently before each use: plankton settles.

### Sieve it

Use the sieve of the optic line that is mounted, so that no object is larger than the flow cell can take.

![Sieve of 85 µm for the optic line 100, 200 µm for the 300, 400 µm for the 500](images/collect/sieves.webp)

| Optic line | Flow cell | Sieve |
| --- | --- | --- |
| 100 | 100 µm | 85 µm |
| 300 | 300 µm | 200 µm |
| 500 | 500 µm | 400 µm |

### Dilute it if it is too dense

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Sharp objects, well apart](images/first-acquisition/image-good.webp)
**Good.** The objects do not touch.
</div>
<div markdown>
![Objects that overlap](images/first-acquisition/image-dense.webp)
**Too dense.** Objects that touch are counted as one, and they clog the flow cell.
</div>
</div>

![One volume of sample plus one volume of filtered water gives a Concentration Factor of 0.5](images/collect/dilute.webp)

Mix one volume of sample with one volume of filtered water of the same kind (filtered sea water for a marine sample), and look again. Filtered water brings no organism of its own into the sample.

Note the mesh of the sieve and how many times you concentrated or diluted the sample: the Metadata page asks for the **Sieve Mesh Size** and the **Concentration Factor**.

??? info "Which Concentration Factor to enter"

    | Sample | Concentration Factor |
    | --- | --- |
    | Used as collected | 1 |
    | Concentrated | Above 1 |
    | Diluted | Below 1: 0.5 after the dilution above |

    This is how the [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) counts it.

## Next

[Your first acquisition](first-acquisition.md).
