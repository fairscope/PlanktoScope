# Set up your PlanktoScope

This section takes you from a PlanktoScope in its box to its dashboard open in your web browser.

!!! tip "In short"

    | Your PlanktoScope | Do this |
    | --- | --- |
    | **v3.0** | [First start (v3.0)](v3.0-first-start.md), then [Connect](../operation/connect.md) |
    | **v2.6 from FairScope** | Follow its [instruction manual](https://drive.google.com/file/d/1Fws-w_plW2jeCOc11278F0fweiJt8WUe/view), then [Connect](../operation/connect.md) |
    | **Older or self-built** | [Install the software](software/standard-install.md), then [Connect](../operation/connect.md) |

## Which PlanktoScope do you have?

| Model | How to recognise it | Software |
| --- | --- | --- |
| **v3.0** | A screen and a power button, USB-C power, sold assembled by FairScope since 2026 | The 2026 software (v2026.0.1), installed on an internal SSD and calibrated. |
| **v2.6** | No screen, 12 V power, sold by FairScope assembled or as a kit | v2025.0.0, installed on a micro-SD card. |
| **v2.5 and older** | PlanktoScope HAT or Adafruit HAT electronics, often self-built | v2025.0.0, to install yourself. See [which version to install](software/standard-install.md#which-version-to-install). |

This documentation describes the 2026 software, which runs on the PlanktoScope v3.0. The release notes of v2026.0.1 announce the support of the v2.6 for a later release; until then, a v2.6 keeps v2025.0.0, whose pages are kept with that release: see the [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/index.md).

All of FairScope's instruction manuals are listed on [fairscope.com/resource-links](https://www.fairscope.com/resource-links).

## The steps

1. **Switch it on.** A PlanktoScope from FairScope comes with its software installed: follow [First start (v3.0)](v3.0-first-start.md) or the manual of your model. For any other PlanktoScope, [install the software](software/standard-install.md) first.
2. **Connect.** [Connect to your PlanktoScope](../operation/connect.md) from a computer, tablet or phone, and open its dashboard.
3. **Answer the two first-start questions.** The dashboard asks for your [region and time zone](software/standard-install.md#answer-the-first-start-questions) once.
4. **Calibrate, if you built or repaired it.** A PlanktoScope from FairScope is calibrated. After an assembly, a repair or a change of optics, [calibrate](../operation/calibration.md) it.

You can then do [your first acquisition](../operation/first-acquisition.md).

## Get a PlanktoScope

| Way | For whom | What to expect |
| --- | --- | --- |
| **Buy it assembled** from [FairScope](https://www.fairscope.com/planktoscope-v3) | You want to spend your time on samples | Tested and calibrated, software installed. Its data can be compared with data from other calibrated PlanktoScopes. |
| **Buy a kit** from [FairScope](https://www.fairscope.com/) and assemble it | Limited budget, or you want to know how it works | You assemble and troubleshoot it, then [calibrate](../operation/calibration.md) it. |
| **Make your own** from the open designs | More time than budget, hardware experience | You source every part, mill the case and assemble the electronics. See [Hardware](hardware/index.md). |
