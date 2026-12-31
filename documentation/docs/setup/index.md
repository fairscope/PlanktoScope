# Set up your PlanktoScope

This page takes you from the closed box to the dashboard of your PlanktoScope, open in your web browser. Begin with the model you have, because each one has its own manual, and they do not all run the same software.

## Which PlanktoScope do you have?

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![PlanktoScope v3.0](images/models/v30.webp)
**v3.0**<br/>A screen and a power button, USB-C power<br/><br/>[First start](v3.0-first-start.md)<br/>[Its manual](https://www.fairscope.com/docs/planktoscope-v3)
</div>
<div markdown>
![PlanktoScope v2.6](images/models/v26.webp)
**v2.6**<br/>No screen, power button on the top<br/><br/>[Its manual](https://www.fairscope.com/docs/planktoscope-v2-6)<br/>[Its software](https://www.fairscope.com/docs/planktoscope-v2-6/software)
</div>
<div markdown>
![PlanktoScope v2.5](images/models/v25.webp)
**v2.5**<br/>No screen, no power button<br/><br/>[Its manual](https://www.fairscope.com/docs/planktoscope-v2-5)<br/>[Its software](https://www.fairscope.com/docs/planktoscope-v2-5/software)
</div>
<div markdown>
![PlanktoScope v2.1](images/models/v21.webp)
**v2.1**<br/>Upright case, often self-built<br/><br/>[Its manual](https://www.fairscope.com/docs/planktoscope-v2-1)<br/>[Its software](https://www.fairscope.com/docs/planktoscope-v2-1/software)
</div>
</div>

If you hesitate between two of them, [Hardware versions](../reference/hardware/changelog.md) compares them all.

## The steps

1. **Switch it on.** A PlanktoScope from FairScope comes with its software installed. For any other, [install the software](software/standard-install.md) first.
2. **Connect.** [Join its Wi-Fi](../operation/connect.md) from a computer, tablet or phone, and open its dashboard.
3. **Answer the two first-start questions.** The dashboard asks for your [region and time zone](software/standard-install.md#answer-the-first-start-questions), and it asks only once.
4. **[Calibrate the camera](../operation/calibration.md#camera-calibration)** before your first acquisition, so that your images can be compared with one another. On a PlanktoScope from FairScope, the pump and the pixel size are already set. After an assembly, a repair or a change of optics, see [when to calibrate](../operation/calibration.md#when-to-calibrate).

Your PlanktoScope is ready. Find some water with plankton in it, and do [your first acquisition](../operation/first-acquisition.md).

## Which software for which PlanktoScope

| PlanktoScope | Newest software for it | Image file | Documentation |
| --- | --- | --- | --- |
| **v3.0** | v2026.0.1 | Installed on its SSD. To change version, [update from the dashboard](../operation/software-upgrades.md#update-from-the-dashboard) | This site |
| **v2.6** | v2025.0.0 | [fairscope-latest](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bfairscope-latest.img.xz) | [Software of the v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software) |
| **v2.5**, PlanktoScope HAT | v2025.0.0 | [planktoscopehat](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Bplanktoscopehat.img.xz) | [Software of the v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) |
| **v2.1**, Adafruit HAT | v2025.0.0 | [adafruithat](https://github.com/fairscope/PlanktoScope/releases/download/software/v2025.0.0/PlanktoScope-OS-v2025.0.0%2Badafruithat.img.xz) | [Software of the v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software) |

Do not install v2026.0.1 on a v2.6 or older. Its [release notes](https://github.com/fairscope/PlanktoScope/releases/tag/v2026.0.1) announce the support of the v2.6 for a later release, and version 2026 no longer supports the v2.1.

The pages of v2025.0.0 are also kept with that release: [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/index.md). All the manuals are on the [documentation page](https://www.fairscope.com/docs).

To write an image to a card, see [Install the software](software/standard-install.md).

## Get a PlanktoScope

There are three ways to get one. They differ above all in the time you give to building it.

| Way | For whom | What to expect |
| --- | --- | --- |
| **Buy it assembled** from [FairScope](https://www.fairscope.com/planktoscope-v3) | You want to spend your time on samples | Tested and calibrated, software installed. Its data can be compared with data from other calibrated PlanktoScopes. |
| **Buy the kit and build a v2.6**: [FairScope](https://www.fairscope.com/planktoscope-v2-6#build) sells it with all its parts | Limited budget, or you want to know how it works | Follow [the assembly guide](https://www.fairscope.com/docs/planktoscope-v2-6/v2-6-assembly). You assemble and troubleshoot it, then [calibrate](../operation/calibration.md) it. |
| **Make your own** v2.5 or v2.1 from the [open designs](../community/contribute/hardware.md#where-the-files-are) | More time than budget, hardware experience | You source every part, mill the case and assemble the electronics. See [Hardware](hardware/index.md). |
