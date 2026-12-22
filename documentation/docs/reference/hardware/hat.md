# PlanktoScope Hat Hardware

The PlanktoScope HAT is the electronics board that sits on the Raspberry Pi. It drives the light, the focus, the pump and the fan.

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

## Buses and GPIO pinout

| Part | Bus | Address or chip enable | Other pins |
| --- | --- | --- | --- |
| OLED display | I2C1 | `0x3c` | |
| LED control: LM36011 | I2C1 | `0x64` | GPIO18, GPIO22, below |
| Real-time clock: RV-3028-C7 | I2C1 | `0x52` | |
| Pump motor controller: TMC5160 | SPI0 | SPI0_CE0 | Motor enable: GPIO23 |
| Focus motor controller: TMC5160 | SPI0 | SPI0_CE1 | Motor enable: GPIO5 |
| EEPROM M24C32, for HAT information only | I2C0 | `0x50` | |

The pump and the focus use these controllers in v2025.0.0, the software of the v2.6 and v2.5, and in v2026.0.1, the software of the v3.0.

| GPIO | Use |
| --- | --- |
| GPIO5 | Enables the focus motor |
| GPIO13 | Fan control, PWM1 |
| GPIO16 | Error output of both motor controllers |
| GPIO18 | LED output: high for LED1, low for LED2 |
| GPIO20 | Stall output of both motor controllers |
| GPIO22 | LED strobe, for a pulse |
| GPIO23 | Enables the pump motor |

The LED is controlled through specific software. Its current goes from 0 to 376 mA in normal mode, and up to 1.5 A in flash mode.

!!! note "The real-time clock is often missing"

    FairScope no longer fits the RV-3028 clock on the board, because the software does not support it. Some PlanktoScope HAT units may have it but that is currently unsupported. The PlanktoScope v3.0 uses the real-time clock of its Raspberry Pi 5, with a backup battery.
