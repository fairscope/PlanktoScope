# Kit Production
## Kit Composition
In this section you will go through all the steps to supply and create your PlanktoScope kit.
You can find a list of the components needed in the [Planktoscope V2.6 BOM](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/hardware/v2.6/Planktoscope%20V2.6%20BOM.xlsx).

| Files                                                                                | Description                       |
|--------------------------------------------------------------------------------------|-----------------------------------|
| [Planktoscope V2.6 BOM](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/hardware/v2.6/Planktoscope%20V2.6%20BOM.xlsx) | Bill Of Material for PlanktoScope |

We tried to have the most easy-to-supply components, you still may have to adapt and research for new suppliers according to product availability and your location.
If you find some local alternative please share your custom BOM to our GitHub Discussions thread for [v2.6 Localized Hardware BOMs](https://github.com/fairscope/PlanktoScope/discussions/297), so that other members of our community can learn from your work!

In the following sections we will go more in detail:

- on the possibility to machined on your own the Mechanical Structure
- on where to buy the PlanktoScope HAT 1.3


## Mechanical Structure

In order to create the PlanktoScope case, parts were designed to be machined with a CNC milling machine. 
The configuration of the CNC milling machine plays a crucial role in the machining process and can significantly affect the quality and efficiency of the production of a workpiece. You will have to adapt the file to your machine as every CNC milling machine gets its characteristics: feed rate and diameter adjustment according to your machine and selected end mill. 
And don't forget safety, use your nicest protective glasses! :-)

![Bamboo Structure V2.6 dxf view](image/Bamboo Structure V2.6 dxf view.png "Bamboo Structure V2.6 dxf view")


### Manufacturing file

Here you can find the .dxf file to create the program on a CNC milling machine. If you do not have the equipment and/or the knowledge do not hesitate to contact local suppliers and fablabs. 


>[!NOTE]
> Depending on stock availability, FairScope can also be considered as a supplier.
    

| Files                     | Description                              |
|---------------------------|------------------------------------------|
| PlanktoScope_CaseV2.6.dxf | PlanktoScope Case export for CNC Milling |


This .dxf file has been designed for a **thickness of the material at 7.6mm (3 inches)**. 

For a different thickness you’ll need to adapt it.

>[!TIP]
>For a better assembly and if your software does not add it automaticaly use "dog bone" filet on every corner. :bone:

![Dogbone example.png](image/Dogbone example.png)




Photo d’usinage

#### Reference Plate

In order to calibrate correctly your CNC machine you'll find here the .dxf file and the expected dimensions of a reference plate. If your parameters allowed you to reach these dimensions, you can report the adaptation on the [PlanktoScope_CaseV2.6.dxf] and launch the milling with more insurance.

| Files           | Description                    |
|-----------------|--------------------------------|
| Plate_F_Ref.dxf | Plate F export for CNC milling |

Drawing with quotation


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

![Bamboo Structure V2.6 exploded view](image/Bamboo Structure V2.6 exploded view.png "Bamboo Structure V2.6 dxf view")

## PlanktoScope HAT 1.3

![The PlanktoScope HAT 1.3 seen from above](../../../../images/hardware/planktoscope-hat-1-3.webp)

The HAT is the electronics board that sits on the Raspberry Pi.

[Buy the assembled HAT in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168). It comes assembled and tested, with its two motor drivers and its fan: there is nothing to solder on it and nothing to program.

Its pins and addresses are in [PlanktoScope HAT](../../../../reference/hardware/hat.md).

## To be continued...

Now you have all the parts of the BOM for the PlanktoScope V2.6.
Please continue your trip with us on the next doucmentation in the [assembly](../assembly/index.md) section.
