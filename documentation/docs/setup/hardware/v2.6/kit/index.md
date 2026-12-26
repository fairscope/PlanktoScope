# Kit Production
## Kit Composition
In this section you will go through all the steps to supply and create your PlanktoScope kit.
You can find a list of the components needed in the [Planktoscope V2.6 BOM](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/hardware/v2.6/Planktoscope%20V2.6%20BOM.xlsx).

| Files                                                                                | Description                       |
|--------------------------------------------------------------------------------------|-----------------------------------|
| [Planktoscope V2.6 BOM](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/hardware/v2.6/Planktoscope%20V2.6%20BOM.xlsx) | Bill Of Material for PlanktoScope |

We tried to have the most easy-to-supply components, you still may have to adapt and research for new suppliers according to product availability and your location.

In the following sections we will go more in detail:

- on where to buy the plates of the case, and what to know if you make your own
- on where to buy the PlanktoScope HAT 1.3


## Mechanical Structure

The case is a set of plates, each with its letter, cut from bamboo plywood on a CNC milling machine.

![The plates of the PlanktoScope v2.6, each with its letter](image/Bamboo%20Structure%20V2.6%20dxf%20view.png "The plates of the PlanktoScope v2.6")

[Buy the bamboo plate set in the FairScope shop](https://www.fairscope.com/shop/201-026-bamboo-plate-set-v2-6-with-magnets-and-inserts-170). The plates come cut and oiled, with the magnets and the threaded inserts in place.

### Make your own plates

The cutting files of the v2.6 are not published. If you draw your own plates:

- The original plates are **7.6 mm (0.3 inch) thick**. If your sheet is thicker or thinner, change the width of the slots to match it.
- Cut one small plate first and measure it. Then correct the tool diameter and the feed rate of your machine before you cut the others.
- Add a "dog bone" fillet to the inner corners, so that the plates fit into each other.

![Dog bone fillets in the corners of two slots](image/Dogbone%20example.png)

### Material
A great variety of material can be used to create the PlanktoScope case. You need to be sure that it can be machined easily and has great durability in harsh conditions. Here you can find 2 examples of used material: Bamboo Plywood & Valchromat.

1. Bamboo Plywood

Bamboo plywood is a renewable, eco-friendly material made from layers of bamboo strips pressed together. It is known for its strength, durability, and resistance to warping, making it ideal for furniture. Bamboo plywood is lightweight, versatile, and more sustainable than traditional hardwoods, as bamboo grows quickly and requires fewer resources to cultivate.
FairScope is using Bamboo Plywood for V2.6.

2. Valchromat

Valchromat is a wood-based composite material made from recycled wood fibers and colored with natural dyes. It is known for its durability, resistance to moisture and decay, and ability to be machined and finished in a similar way to solid wood.


### Finish of the plates

After your wonderful milling process, remove all dust and remain of the milling and machining.

Here you can use your favorite finishing according to the selected material. Be sure that it remains as environmentally friendly as possible.

>[!NOTE]
> For example, FairScope uses Rubio Monocoat Plus. It is a wood finishing product that is designed to provide a durable, natural-looking finish to wood surfaces. It is made from plant-based oils and pigments, which give it a transparent finish that enhances the natural beauty of the wood.

Dry all parts and store them for the assembly process.

![The cut plates of the PlanktoScope v2.6, laid flat](image/Bamboo%20Structure%20V2.6%20exploded%20view.png "The cut plates of the PlanktoScope v2.6")

## PlanktoScope HAT 1.3

![The PlanktoScope HAT 1.3 seen from above](../../../../images/hardware/planktoscope-hat-1-3.webp)

The HAT is the electronics board that sits on the Raspberry Pi.

[Buy the assembled HAT in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168). It comes assembled and tested, with its two motor drivers and its fan: there is nothing to solder on it and nothing to program.

Its pins and addresses are in [PlanktoScope HAT](../../../../reference/hardware/hat.md).

## To be continued...

Now you have all the parts of the BOM for the PlanktoScope V2.6.
Please continue your trip with us on the next doucmentation in the [assembly](../assembly/index.md) section.
