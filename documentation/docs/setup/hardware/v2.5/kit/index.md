# Kit Production

!!! info "The PlanktoScope v2.5 is no longer sold"

    Its newest software is v2025.0.0: download the [planktoscopehat image](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bplanktoscopehat.img.xz). Do not install v2026.0.1. The work to support this version again is followed in [issue #1102](https://github.com/fairscope/PlanktoScope/issues/1102).

    FairScope has newer guides with drawings: [parts](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-kit), [case](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-cut-case), [assembly](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-assembly).

![manufacturing guide](images/IMG_1516.jpg)

## Mechanical Structure

The case of the PlanktoScope v2.5 is cut from a board by a [CNC (computer numerical control) milling machine](https://en.wikipedia.org/wiki/Numerical_control), which follows a drawing with a rotating tool, the end mill, and gives each part its exact size and shape. The diameter of the end mill and the speed at which it moves forward, the feed rate, decide how good the parts are and how long the work takes.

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

The case is made of [Valchromat](https://www.investwood.pt/de/valchromat/), a board of recycled wood fibers colored with natural dyes. It resists moisture, decay and termites better than ordinary MDF, so it can be used outdoors or where the air is damp, and it is strong enough for floors, furniture and doors.

It is worked much like solid wood. You can saw it, rout it and drill it with ordinary woodworking tools, then sand it, stain it or paint it. It comes in several colors, among them shades of red, yellow, green, blue and black.

![valchromat_colors](../../../../images/hardware/valchromat_colors.jpg)

For the case of the PlanktoScope, take a board with a **thickness of 8mm**. On a CNC router, Valchromat behaves much like MDF, but it needs its own cutting speed and feed rate.

#### Finishing

The parts of the case are then protected with [Rubio Monocoat Plus](https://www.rubiomonocoat.com/), a finish made from plant-based oils and pigments. It is transparent, so the wood keeps its natural look. One coat is enough, indoors or outdoors, and the work takes a few hours. The product is biodegradable, and gives off few volatile organic compounds (VOC).

### CNC workflow

These six steps go from the choice of the end mills to the cutting of the parts:

1. Select the end mills. The choice depends on the material, on the shape of the part and on the precision you want. For this case, use:
   
   - 6mm end mill for straight flats
   - 2mm end mill for inner contours
   - 1mm end mill for small holes

2. Determine the feed rate, in millimeters per minute (mm/min). It depends on the diameter of the end mill, on the material and on its thickness. For this case, use:
   
   - 1500mm/min for 1-2mm end mills
   - 2500mm/min for 3mm end mills
   - 3500mm/min for 6mm end mills

3. Load the end mill onto the spindle of the milling machine.

4. Clamp the board firmly onto the table of the machine.

5. Enter the feed rate and the diameter of the end mill on the control panel of the machine, or include them in the machining program.

6. Cut the parts, in this order:
   
   - Mill the screw holes with a 2mm end mill and then with a 3mm end mill
   - Mill the corners with a 2mm end mill
   - Mill everything else with a 3mm end mill

Follow the recommendations of the manufacturer of your milling machine too, and take the proper safety measures while it runs.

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

[Buy the assembled HAT in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168). It is sold for the v2.6 and also fits the v2.5. It comes assembled and tested, with its two motor drivers and its fan, so there is nothing to solder on it and nothing to program.

The page [PlanktoScope HAT](../../../../reference/hardware/hat.md) gives its pins and addresses.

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

    Go gently, because the foam tears easily and cannot be repaired.

!!! Tip

    Try first in the middle of the foam block, to see how the material tears, before you peel off the edge.

---

![Foam glue](images/IMG_20230129_163337_964.jpg)

Lay a strip of double-sided adhesive tape along the upper inside edge of the case. It will hold the foam.

---

![Insert foam](images/IMG_20230129_163710_699.jpg)

Insert the foam edge into the case and stick it to the outer wall.

!!! Note

    Before you stick the foam, put it all in place and check that it is flush with the edge of the case.

---

## Kit composition

<!-- ![all kit parts](images/XXXXX.jpg) -->

Now sort the components of the kit and pack them in the hard case.
The guide [Gather the kit of parts](https://www.fairscope.com/docs/planktoscope-v2-5/v2-5-kit) lists them, with their quantities and their references.
It has no links for ordering, since these change from one country to another.
The [flow cells, 300 µm, pack of 5](https://www.fairscope.com/shop/925) are sold in the FairScope shop.
