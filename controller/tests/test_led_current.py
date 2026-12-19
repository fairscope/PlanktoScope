"""The v2.6 LED never receives more than 20 mA, whatever is asked of its driver.

Hardware limit of the LED. The currents come from the LM36011 data sheet (TI SNVSAN5A),
not from the driver, so a higher code in the driver fails here.

Run from controller/:  python -m unittest discover -s tests -t . -v
"""

import importlib
import io
import json
import os
import sys
import typing
import unittest
from unittest import mock

CONTROLLER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, CONTROLLER)

LIMIT_MA = 20
TOLERANCE = 0.10

ENABLE, CONFIGURATION, FLASH, TORCH, RESET = 0x01, 0x02, 0x03, 0x04, 0x06
STANDBY, IR, TORCH_MODE, FLASH_MODE = 0b00, 0b01, 0b10, 0b11


def torch_ma(code):
    """Highest torch current of a code: 2.4 mA at 0, 376 mA at 127, plus the tolerance."""
    return (2.4 + code * (376 - 2.4) / 127) * (1 + TOLERANCE)


def flash_ma(code):
    """Highest flash or IR current of a code: 11 mA at 0, 1500 mA at 127, plus the tolerance."""
    return (11 + code * (1500 - 11) / 127) * (1 + TOLERANCE)


class FakeChip:
    """The registers of an LM36011, and the highest current each write could give."""

    def __init__(self):
        self.registers = {}
        self.highest_ma = 0.0
        self.reset()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def reset(self):
        self.registers = {ENABLE: 0x20, CONFIGURATION: 0x15, FLASH: 0, TORCH: 0, 0x05: 0, RESET: 1}

    def write_byte_data(self, _device, register, data):
        assert 0 <= data <= 0xFF
        if register == RESET and data & 0x80:
            self.reset()
            return
        self.registers[int(register)] = data
        # Both registers count whatever the mode, so that a level written while the LED
        # is off is judged as if it were lit.
        torch, flash = self.registers[TORCH] & 0x7F, self.registers[FLASH] & 0x7F
        self.highest_ma = max(self.highest_ma, torch_ma(torch), flash_ma(flash))

    def read_byte_data(self, _device, register):
        return self.registers[int(register)]


class LedCurrent(unittest.TestCase):
    def setUp(self):
        self.chip = FakeChip()
        smbus2 = mock.MagicMock()
        smbus2.SMBus = lambda _bus: self.chip
        config = json.dumps({"hat_version": 1.2})
        patchers: list[typing.Any] = [
            mock.patch.dict(sys.modules, {"smbus2": smbus2, "gpiozero": mock.MagicMock()}),
            mock.patch("builtins.open", lambda *_, **__: io.StringIO(config)),
        ]
        for patcher in patchers:
            patcher.start()
            self.addCleanup(patcher.stop)
        sys.modules.pop("light.LM36011", None)
        self.addCleanup(sys.modules.pop, "light.LM36011", None)
        with mock.patch("builtins.open", lambda *_, **__: io.StringIO(config)):
            self.driver = importlib.import_module("light.LM36011")

    def assert_within_limit(self):
        self.assertLessEqual(self.chip.highest_ma, LIMIT_MA)

    def test_data_sheet_points(self):
        # Table 7.6.4 of the data sheet, so that the straight line used here is the maker's.
        for code, ma in [(0, 2.4), (0x15, 64), (0x3F, 188), (0x66, 302), (0x7F, 376)]:
            self.assertAlmostEqual(torch_ma(code) / (1 + TOLERANCE), ma, delta=1)

    def test_limits_of_the_driver(self):
        self.assertLessEqual(torch_ma(self.driver.i2c_led.MAX_TORCH_CODE), LIMIT_MA)
        self.assertLessEqual(flash_ma(self.driver.i2c_led.MAX_FLASH_CODE), LIMIT_MA)

    def test_every_level(self):
        self.driver.init()
        self.driver.on()
        for level in [i / 1000 for i in range(1001)] + [-1, 1.5, 100, 127, float("inf")]:
            self.driver.set_value(level)
            self.assert_within_limit()

    def test_every_current_and_raw_write(self):
        for value in list(range(0, 400)) + [1500, 10_000]:
            self.driver.led.set_torch_current(value)
            self.driver.led.set_flash_current(value)
            self.assert_within_limit()
        for code in range(256):
            self.driver.led._write_byte(TORCH, code)
            self.driver.led._write_byte(FLASH, code)
            self.assert_within_limit()

    def test_start_default_and_stop(self):
        self.assertEqual(self.chip.registers[ENABLE] & 0b11, STANDBY)
        self.driver.init()
        self.driver.on()
        self.assert_within_limit()
        self.driver.deinit()
        self.assertEqual(self.chip.registers[ENABLE] & 0b11, STANDBY)
        self.assert_within_limit()

    def test_a_brighter_code_left_in_the_chip_is_cleared(self):
        # A driver with a higher ceiling ran before this one and left its code behind.
        self.chip.registers.update({ENABLE: TORCH_MODE, TORCH: 34, FLASH: 34})
        self.driver.i2c_led()
        self.assertEqual(self.chip.registers[TORCH], 0)
        self.assertEqual(self.chip.registers[FLASH], 0)
        self.assertEqual(self.chip.registers[ENABLE] & 0b11, STANDBY)

    def test_only_torch_mode_is_used_without_strobe(self):
        modes = []
        write = self.chip.write_byte_data

        def spy(device, register, data):
            if register == ENABLE:
                modes.append(data)
            write(device, register, data)

        with mock.patch.object(self.chip, "write_byte_data", spy):
            self.driver.init()
            self.driver.on()
            self.driver.set_value(1)
            self.driver.off()
            self.driver.deinit()
        self.assertEqual(set(modes), {STANDBY, TORCH_MODE})

    def test_levels_keep_their_meaning(self):
        # Codes of the 2026.0 releases: only code 6 is gone.
        for level, code in [(0.1, 0), (0.2, 1), (0.4, 2), (0.5, 3), (0.6, 4), (0.75, 5), (1, 5)]:
            self.driver.set_value(level)
            self.assertEqual(self.chip.registers[TORCH], code, level)
            # Sending back the level that is reported changes nothing.
            self.driver.set_value(self.driver.get_value())
            self.assertEqual(self.chip.registers[TORCH], code, level)


if __name__ == "__main__":
    unittest.main()
