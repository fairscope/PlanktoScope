# Kit Production

!!! info "The PlanktoScope v2.5 is no longer sold"

    Its newest software is v2025.0.0: download the [planktoscopehat image](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bplanktoscopehat.img.xz). Do not install v2026.0.1. The work to support this version again is followed in [issue #1102](https://github.com/fairscope/PlanktoScope/issues/1102).

    FairScope has newer guides with drawings: [parts](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-kit), [case](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-cut-case), [assembly](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-assembly).

![manufacturing guide](images/IMG_1516.jpg)

## Mechanical Structure

[CNC (computer numerical control) milling machines](https://en.wikipedia.org/wiki/Numerical_control) are used to fabricate parts with precise dimensions and shapes. The configuration of the feed rate and diameter plays a crucial role in the machining process and can significantly affect the quality and efficiency of the production of a workpiece.

![case_parts_00](../../../../images/hardware/planktoscope_case_parts_00.png)

### Manufacturing files

| Files                                                                                | Description                              |
| ------------------------------------------------------------------------------------ | ---------------------------------------- |
| [PlanktoScope-Case.dxf](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/hardware/v2.5/case/PlanktoScope-Case.dxf) | PlanktoScope Case export for CNC Milling |

### Tools

| Tool                | Specification                                                |
| ------------------- | ------------------------------------------------------------ |
| CNC Milling machine | minimum traverse path at a minimum size of 600 mm to 1000 mm |
| End Mill            | Ø 6mm                                                        |
| End Mill            | Ø 3mm                                                        |
| End Mill            | Ø 2mm                                                        |
| End Mill            | Ø 1mm                                                        |

![case_00](../../../../images/hardware/planktoscope_case_03.jpeg)

### Material

#### Wood

[Valchromat](https://www.investwood.pt/de/valchromat/) is a wood-based composite material made from recycled wood fibers and colored with natural dyes. It is known for its durability, resistance to moisture and decay, and ability to be machined and finished in a similar way to solid wood. Here are some of the key characteristics of valchromat:

- Durability: Valchromat is a highly durable material that is resistant to moisture, decay, and termites, making it ideal for use in outdoor or high-moisture environments.

- Strength: Valchromat has a high mechanical strength, making it suitable for use in structural applications such as flooring, furniture, and doors.

- Machinability: Valchromat can be machined using traditional woodworking tools, such as saws, routers, and drill bits. It can also be finished using sanding, staining, and painting techniques.

- Sustainability: Valchromat is made from recycled wood fibers, which makes it a more sustainable option compared to traditional wood products. It is also produced using an eco-friendly manufacturing process that generates zero emissions.

- Versatility: Valchromat is available in a variety of colors, including shades of red, yellow, green, blue, and black, making it suitable for a wide range of applications and design projects.

![valchromat_colors](../../../../images/hardware/valchromat_colors.jpg)

- When compared to conventional MDF wood, valchromat has a number of advantages. It is more durable and resistant to moisture and decay, making it a better choice for use in outdoor or high-moisture environments. Valchromat is also more sustainable, as it is made from recycled wood fibers.

- Valchromat can be processed using a CNC router in a similar way to MDF wood. However, it is important to consider the specific characteristics of valchromat when setting up the CNC router, such as the appropriate cutting speed and feed rate.

For the specific use case of the PlanktoScope Case, valchromat was used with a **thickness of 8mm**. This thickness may be suitable for a variety of applications, depending on the specific requirements and design of the project.

In summary, valchromat is a durable, strong, and versatile wood-based composite material that can be machined and finished in a similar way to solid wood. It is available in a variety of colors and is a more sustainable alternative to traditional wood products. When processed using a CNC router, it is important to consider the specific characteristics of valchromat in order to achieve the desired results.

#### Finishing

[Rubio Monocoat Plus](https://www.rubiomonocoat.com/) is a wood finishing product that is designed to provide a durable, natural-looking finish to wood surfaces. It is made from plant-based oils and pigments, which give it a unique, transparent finish that enhances the natural beauty of the wood.

One of the key features of Rubio Monocoat Plus is its versatility and ease of use. It can be applied to a wide range of wood species, including hardwoods and softwoods, and can be used on both indoor and outdoor surfaces. It is also easy to apply, with a simple one-coat application process that allows users to achieve a professional-grade finish in a matter of hours.

Rubio Monocoat Plus is also environmentally friendly, with a low VOC (volatile organic compound) content and a biodegradable formula. This makes it a popular choice for those who are looking for a sustainable and eco-friendly wood finishing solution.

We use Rubio Monocoat Plus as a finishing product for Valchromat.

### CNC workflow

Here is a step-by-step guide on how to configure the feed rate and the diameter of the end mill of a CNC milling machine for the production of a workpiece, using the specified tools and configuration:

1. Select the appropriate end mill: The end mill should be selected based on the material and shape of the workpiece, as well as the desired level of precision. For this specific production, the following end mills will be used:
   
   - 6mm end mill for straight flats
   - 2mm end mill for inner contours
   - 1mm end mill for small holes

2. Determine the feed rate: The feed rate is the speed at which the end mill moves along the surface of the workpiece and is usually measured in millimeters per minute (mm/m). The appropriate feed rate will depend on the diameter of the end mill and the material and thickness of the workpiece. For this specific production, the following feed rates will be used:
   
   - 1500mm/min for 1-2mm end mills
   - 2500mm/min for 3mm end mills
   - 3500mm/min for 6mm end mills

3. Load the end mill: Once the appropriate end mill has been selected, it can be loaded onto the spindle of the CNC milling machine.

4. Set the workpiece: The workpiece should be securely clamped onto the table of the CNC milling machine.

5. Set the machine parameters: The feed rate and end mill diameter should be entered into the machine's control panel or included in the machining program.

6. Begin machining: The machining process should be carried out in the following sequence:
   
   - Mill the screw holes with a 2mm end mill and then with a 3mm end mill
   - Mill the corners with a 2mm end mill
   - Mill everything else with a 3mm end mill

By following these steps, you can properly configure the feed rate and the diameter of the end mill of a CNC milling machine for the production of a workpiece. It is important to follow the manufacturer's recommendations and guidelines for the specific CNC milling machine being used, as well as to use proper safety measures while operating the machine.

![planktoscope_case_00.png](../../../../images/hardware/planktoscope_case_00.png)

### Finish of the case parts

FairScope's guides explain each step below: [oil the case parts](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-oil-case), [fit the square nuts](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-square-nuts) and [fit the magnets](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-magnets), with the direction of the magnets.

#### Requirements for case parts

##### Case tools

- Hammer
- Air Compressor
- Rubber gloves
- Paper carpet pad
- Clean piece of cotton fabric
- Support material for drying the parts

##### Case part parts

- all case parts
- Rubio Monocoat Oil Plus 2C
- Rubio Monocoat Accelerator Component B
- Magnets
- Square nuts

#### Clean

![](images/IMG_20230205_114522_026.jpg)

#### Stir

![](images/IMG_20230205_121506_912.jpg)
![](images/IMG_20230205_121600_985.jpg)

#### Apply

![](images/IMG_20230205_121740_849.jpg)
![](images/IMG_20230205_122339_866.jpg)
![](images/IMG_20230205_123231_263.jpg)

#### Dry

![](images/IMG_20230205_141852_172.jpg)

#### Inserting the square nuts

![](images/IMG_20230206_182410_394.jpg)
![](images/IMG_20230206_194436_007.jpg)
![](images/IMG_20230206_195227_606.jpg)

#### Inserting the magnets

![](images/IMG_20230206_185209_322.jpg)
![](images/IMG_20230206_185827_022.jpg)
![](images/IMG_20230206_190002_449.jpg)
![](images/IMG_20230206_191831_326.jpg)
![](images/IMG_20230206_191905_086.jpg)
![](images/IMG_20230206_191911_092.jpg)
![](images/IMG_20230206_192122_827.jpg)
![](images/IMG_20230206_191942_446.jpg)
![](images/IMG_20230206_192115_770.jpg)
![](images/IMG_20230206_192048_827.jpg)
![](images/IMG_20230206_190821_839.jpg)
![](images/IMG_20230206_191601_928.jpg)
![](images/IMG_20230206_192512_587.jpg)
![](images/IMG_20230206_192610_421.jpg)

#### Package Housing part

![](images/IMG_20230206_212202_209.jpg)
![](images/IMG_20230206_211854_910.jpg)

## PlanktoScope HAT

![The PlanktoScope HAT 1.3 seen from above](../../../../images/hardware/planktoscope-hat-1-3.webp)

The HAT is the electronics board that sits on the Raspberry Pi.

[Buy the assembled HAT in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168). It is sold for the v2.6 and also fits the v2.5. It comes assembled and tested, with its two motor drivers and its fan: there is nothing to solder on it and nothing to program.

Its pins and addresses are in [PlanktoScope HAT](../../../../reference/hardware/hat.md).

## PlanktoScope Hard case

### Hard case Requirements

#### Hard case tools

- double sided adhesive tape

#### Hard case parts

- Hard case

![Case and double sided adhesive tape](images/IMG_20230129_163747_902.jpg)

### Foam preparation

![Divide foam](images/IMG_20230129_163501_186.jpg)

Cut the foam block at the outer edge by gently tearing it apart with your fingers.

!!! Warning

    Be careful the foam tears easily and can not be repaired.

!!! Tip

    You can try in the middle of the foam block to see how the material can be cut through before you peel off with the edge.

---

![Foam glue](images/IMG_20230129_163337_964.jpg)

Now lay a layer of two-sided adhesive tape on the upper inside edge of the case, with which we can later attach the show fabric.

---

![Insert foam](images/IMG_20230129_163710_699.jpg)

Now insert the foam edge in to the case and glue it to the outer wall.

!!! Note

    Before you fix the foam, position it completely and check that it is placed flush with the edge of the case.

---

## Kit composition

<!-- ![all kit parts](images/XXXXX.jpg) -->

Now divide all the components for the kit, and pack it in the hard case.
You can find the full list of components for the kit in the v2.5 hardware [BOM (Bill of Materials)](https://github.com/fairscope/PlanktoScope/blob/software/v2025.0.0/hardware/v2.5/bom.csv).
This BOM counts 7 screws M2.5 x 10 mm: take 11, because the 4 screws of the focus motors are missing from it.
This BOM does not include ordering links, since such links will need to be different for each country.
If you've customized the v2.5 hardware BOM for your own v2.5 PlanktoScope kit (e.g. by finding and adding part ordering links from suppliers in your country for each component), please share your custom BOM to our GitHub Discussions thread for [v2.5 Localized Hardware BOMs](https://github.com/fairscope/PlanktoScope/discussions/297), so that other members of our community can learn from your work!
