# Collect a sample

Plankton drifts in every sea, and in lakes and rivers too. Most of it is too small for the eye, yet even a small lake holds enough for a PlanktoScope, so the nearest water is a good place to begin. A culture from a laboratory works as well.

What follows is the same for every model of PlanktoScope.

## Plankton net

Plankton is spread thin in the water, so a net gathers it for you. As the net moves, the water leaves through the mesh and the plankton stays inside, then collects in the small container at the end, called the cod end.

![A plankton net: the mouth, the mesh, the length and the cod end](images/collect/net.webp)

The mesh decides what you will see. A finer one keeps smaller organisms, but it also clogs sooner. For the PlanktoScope, you can go down to a mesh of 20 µm.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![A net pulled up to the surface](images/collect/vertical.webp)
**Vertical tow.** Lower the net, then pull it straight up. It gathers the plankton of all the depths it crosses.
</div>
<div markdown>
![A net towed behind a boat, under the surface](images/collect/horizontal.webp)
**Horizontal tow.** Tow the net just under the surface, behind a boat at less than 2 knots, or by hand from a bank or a pier.
</div>
</div>

## What to write down

A sample without its place and its date cannot be compared with any other. Write these down while you are still at the water, because nobody can find them again afterwards. The [Metadata page](first-acquisition.md#metadata) of the dashboard asks for them.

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
To say how much plankton lives in a litre of your lake, you need to know how much water went through the net. Picture the column of water that the net crossed: it is as wide as the mouth, and as long as the distance towed.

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

Image your sample soon after the net comes up, while the plankton is still alive. Plankton settles, so mix the sample gently each time you use it.

### Sieve it

The largest organisms would get stuck in the flow cell. Pour the sample through the sieve of the optic line that is mounted, and whatever goes through will fit.

![Sieve of 85 µm for the optic line 100, 200 µm for the 300, 400 µm for the 500](images/collect/sieves.webp)

| Optic line | Flow cell | Sieve |
| --- | --- | --- |
| 100 | 100 µm | 85 µm |
| 300 | 300 µm | 200 µm |
| 500 | 500 µm | 400 µm |

### Dilute it if it is too dense

In the image, the organisms should lie well apart. When two of them touch, the software takes them for one.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Sharp objects, well apart](images/first-acquisition/image-good.webp)
**Good.** Each organism stands on its own.
</div>
<div markdown>
![Objects that overlap](images/first-acquisition/image-dense.webp)
**Too dense.** They overlap, and a sample like this one also clogs the flow cell.
</div>
</div>

![One volume of sample plus one volume of filtered water gives a Concentration Factor of 0.5](images/collect/dilute.webp)

To dilute it, mix one volume of sample with one volume of filtered water of the same kind (filtered sea water for a marine sample), then look again. The water is filtered so that it brings no organism of its own.

Write down the mesh of the sieve, and how many times you concentrated or diluted the sample. The Metadata page asks for them, under **Sieve Mesh Size** and **Concentration Factor**.

??? info "Which Concentration Factor to enter"

    | Sample | Concentration Factor |
    | --- | --- |
    | Used as collected | 1 |
    | Concentrated | Above 1 |
    | Diluted | Below 1: 0.5 after the dilution above |

    This is how the [protocol](https://www.protocols.io/view/planktoscope-protocol-for-plankton-imaging-bp2l6bq3zgqe/v5) counts it.

## Next

Your sample is ready. Take it to the PlanktoScope for [your first acquisition](first-acquisition.md).
