# PlanktoScope Hat Hardware

The PlanktoScope HAT is the electronics board that sits on the Raspberry Pi, the small computer of the instrument. It drives the light, the focus, the pump and the fan.

[Buy the assembled HAT in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168). It fits the PlanktoScope v2.6 and v2.5.

![The PlanktoScope HAT seen from above, with seven parts numbered](images/hat-numbered.webp)

1. Fan
2. Connector to the Raspberry Pi
3. Output of the LED
4. Output of the pump motor (MOT1)
5. Outputs of the two focus motors
6. Contacts for an OLED screen
7. 12 V power input

The picture shows the HAT 1.3.

## Which HAT is in which PlanktoScope

| PlanktoScope | HAT | `hat_version` in the 2026 software |
| --- | --- | --- |
| v2.5 | 1.2, or 1.3 if you buy the HAT today | None: its software is v2025.0.0 |
| v2.6 | 1.3, or 1.2 in the first units, built in spring 2023 | `1.2` |
| v3.0 | 3.3 | `3.3` |

To know which one you have, look next to the fan, where `HAT v1.2` or `HAT v1.3` is printed on the board.

`hat_version` is a line of `hardware.json`. The 2026 software knows only the values `1.2` and `3.3`, so keep `1.2` for a HAT 1.3. With any other value, the light does not work.

The 2026 software has settings for the v2.6, but do not install v2026.0.1 on it: see [Which software for which PlanktoScope](../../setup/index.md#which-software-for-which-planktoscope).

## Buses and GPIO pinout of the HAT 1.2 and 1.3

| Part | Bus | Address or chip enable | Other pins |
| --- | --- | --- | --- |
| OLED display | I2C1 | `0x3c` | |
| LED control: LM36011 | I2C1 | `0x64` | GPIO18, GPIO22, below |
| Real-time clock: RV-3028-C7 | I2C1 | `0x52` | |
| Pump motor controller: TMC5160 | SPI0 | SPI0_CE0 | Motor enable: GPIO23 |
| Focus motor controller: TMC5160 | SPI0 | SPI0_CE1 | Motor enable: GPIO5 |
| EEPROM M24C32, for HAT information only | I2C0 | `0x50` | |

The pump and the focus use the same controllers and pins on the HAT 3.3.

| GPIO | Use |
| --- | --- |
| GPIO5 | Enables the focus motor |
| GPIO13 | Fan control, PWM1 |
| GPIO16 | Error output of both motor controllers |
| GPIO18 | LED output: high for LED1, low for LED2 |
| GPIO20 | Stall output of both motor controllers |
| GPIO22 | LED strobe, for a pulse |
| GPIO23 | Enables the pump motor |

The LED is controlled through specific software. On the HAT 1.2 and 1.3, its current goes from 0 to 376 mA in normal mode, and up to 1.5 A in flash mode.

!!! note "The real-time clock is often missing"

    FairScope no longer fits the RV-3028 clock on the board, because the software does not support it. Some PlanktoScope HATs may still carry one, but the software does not use it. The PlanktoScope v3.0 uses the real-time clock of its Raspberry Pi 5, with a backup battery.

## What the software uses on the HAT 3.3

This is what the 2026 software drives on a v3.0.

| Part | Bus | Address or chip enable | Other pins |
| --- | --- | --- | --- |
| LED control: MCP4725 | I2C1 | `0x62` | |
| Bubbler control: MCP4725 | I2C1 | `0x60` | |
| Pump motor controller | SPI0 | SPI0_CE0 | Motor enable: GPIO23 |
| Focus motor controller | SPI0 | SPI0_CE1 | Motor enable: GPIO5 |
| E-paper screen, 2.9 inches | SPI1 | GPIO4 | GPIO17 (reset), GPIO18 (power), GPIO24 (busy), GPIO25 (data/command); data on GPIO20, clock on GPIO21 |
| EEPROM | I2C on GPIO0 and GPIO1 | `0x50` | Write protection: GPIO26 |

The software keeps in the EEPROM the version of the instrument, its serial number and the time the LED has been on, in seconds.
