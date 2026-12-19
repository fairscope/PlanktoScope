import enum
import json

import smbus2 as smbus
from gpiozero import DigitalOutputDevice  # type: ignore[attr-defined]


class i2c_led:
    """
    LM36011 Led controller
    """

    @enum.unique
    class Register(enum.IntEnum):
        enable = 0x01
        configuration = 0x02
        flash = 0x03
        torch = 0x04
        flags = 0x05
        id_reset = 0x06

    DEVICE_ADDRESS = 0x64
    # This constant defines the current (mA) sent to the LED, 10 allows the use of the full ISO scale and results in a voltage of 2.77v
    DEFAULT_CURRENT = 10
    # HARDWARE LIMIT: the v2.6 LED must never receive more than 20 mA, even though the
    # chip can deliver 376 mA in torch mode and 1.5 A in flash mode.
    #
    # LM36011 data sheet (TI SNVSAN5A, 7.6.4 and figure 8): the torch current is a
    # straight line from 2.4 mA at code 0 to 376 mA at code 127, about 2.94 mA per code,
    # with a tolerance of +/-10 % (given at code 127 only).
    #   code 5: 17.1 mA, at most 18.8 mA with the tolerance
    #   code 6: 20.05 mA, at most 22.1 mA with the tolerance: too much
    # `_write_byte` applies both limits below, so no caller can go past them.
    # tests/test_led_current.py fails if they allow more than 20 mA.
    MAX_TORCH_CODE = 5
    # The flash register also sets the current of the IR mode. Code 0 is 11 mA and
    # code 1 is already about 22.7 mA. The flash and IR modes are not used.
    MAX_FLASH_CODE = 0
    # The torch brightness register is 7 bits wide, bit 7 is reserved.
    TORCH_MASK = 0b1111111

    def __init__(self):
        with open("/home/pi/PlanktoScope/hardware.json", "r") as file:
            config = json.load(file)
            hat_version = float(config.get("hat_version") or 0)
            # The led is controlled by LM36011
            # but on version 1.2 of the PlanktoScope HAT (PlanktoScope v2.6)
            # the circuit is connected to the pin 18 so it needs to be high
            # pin is assigned to self to prevent gpiozero from immediately releasing it
            if hat_version < 3.2:
                self.__pin = DigitalOutputDevice(pin=18, initial_value=True)

        self.VLED_short = False
        self.thermal_scale = False
        self.thermal_shutdown = False
        self.UVLO = False
        self.flash_timeout = False
        self.IVFM = False
        self.on = False
        self.force_reset()
        if self.get_flags():
            self.VLED_short = False
            self.thermal_scale = False
            self.thermal_shutdown = False
            self.UVLO = False
            self.flash_timeout = False
            self.IVFM = False
        self.led_id = self.get_id()

    def get_id(self):
        led_id = self._read_byte(self.Register.id_reset)
        led_id = led_id & 0b111111
        return led_id

    def get_state(self):
        return self.on

    def activate_torch_ramp(self):
        reg = self._read_byte(self.Register.configuration)
        reg = reg | 0b1
        self._write_byte(self.Register.configuration, reg)

    def deactivate_torch_ramp(self):
        reg = self._read_byte(self.Register.configuration)
        reg = reg | 0b0
        self._write_byte(self.Register.configuration, reg)

    def force_reset(self):
        self._write_byte(self.Register.id_reset, 0b10000000)

    def get_flags(self):
        flags = self._read_byte(self.Register.flags)
        self.flash_timeout = bool(flags & 0b1)
        self.UVLO = bool(flags & 0b10)
        self.thermal_shutdown = bool(flags & 0b100)
        self.thermal_scale = bool(flags & 0b1000)
        self.VLED_short = bool(flags & 0b100000)
        self.IVFM = bool(flags & 0b1000000)
        return flags

    def set_torch_current(self, current):
        # `current` is in mA and the conversion is approximate. `_write_byte` holds the
        # result at MAX_TORCH_CODE.
        self._write_byte(self.Register.torch, int(current * 0.34))

    def get_torch_code(self) -> int:
        # Mask the reserved bit so it can never read as brightness.
        return int(self._read_byte(self.Register.torch)) & self.TORCH_MASK

    def get_torch_current(self):
        return self._read_byte(self.Register.torch)

    def set_flash_current(self, current):
        # `_write_byte` holds the result at MAX_FLASH_CODE (11 mA).
        value = int(current * 0.085)
        self._write_byte(self.Register.flash, value)

    def activate_torch(self):
        self._write_byte(self.Register.enable, 0b10)
        self.on = True

    def deactivate_torch(self):
        self._write_byte(self.Register.enable, 0b00)
        self.on = False

    def _write_byte(self, address, data):
        # Every write to the chip goes through here: this is where the 20 mA limit holds.
        if address == self.Register.torch:
            data = max(0, min(int(data), self.MAX_TORCH_CODE))
        elif address == self.Register.flash:
            data = max(0, min(int(data), self.MAX_FLASH_CODE))
        with smbus.SMBus(1) as bus:
            bus.write_byte_data(self.DEVICE_ADDRESS, address, data)

    def _read_byte(self, address):
        with smbus.SMBus(1) as bus:
            b = bus.read_byte_data(self.DEVICE_ADDRESS, address)
        return b


led = i2c_led()


def on() -> None:
    led.activate_torch()


def off() -> None:
    led.deactivate_torch()


def save() -> None:
    return


def is_on() -> bool:
    return led.on


def is_off() -> bool:
    return not is_on()


def init() -> None:
    led.set_torch_current(i2c_led.DEFAULT_CURRENT)
    led.activate_torch_ramp()


def deinit() -> None:
    led.deactivate_torch()
    led.set_torch_current(1)
    led.set_flash_current(1)


def get_value() -> float:
    # The level from 0 to 1 that gives the current torch code in `set_value`. The top
    # code reads 0.74: every level above it gives the same light. This used to divide
    # the code by 20 and round to an integer, so it reported 0 for every level.
    return led.get_torch_code() / (20 * 0.34)


def set_value(value: float) -> None:
    # `value` is a level from 0 to 1. It gives the same torch code as in the 2026.0
    # releases, so a stored level keeps its meaning (0.4 is code 2), except that levels
    # of 0.88 and above gave code 6, which can pass 20 mA, and now give code 5.
    level = max(0.0, min(float(value), 1.0))
    led.set_torch_current(int(round(level * 20)))
    return
