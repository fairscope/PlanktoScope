"""Tests for the skewness and kurtosis of a channel inside an object's mask."""

import numpy as np
import pytest
import scipy.stats  # type: ignore[import-untyped]

from planktoscope.segmenter.operations import skewness_and_kurtosis


def test_matches_scipy_on_the_masked_pixels_only():
    rng = np.random.default_rng(0)
    channel = rng.integers(0, 256, size=(40, 30)).astype(np.uint8)
    mask = np.zeros((40, 30), dtype=bool)
    mask[5:25, 4:20] = True
    values = channel[mask].astype(np.float64)

    skewness, kurtosis = skewness_and_kurtosis(channel, mask)

    assert skewness == pytest.approx(scipy.stats.skew(values, bias=False))
    assert kurtosis == pytest.approx(scipy.stats.kurtosis(values, fisher=True, bias=False))


def test_background_outside_the_mask_is_ignored():
    channel = np.zeros((10, 10), dtype=np.uint8)
    mask = np.zeros((10, 10), dtype=bool)
    mask[2:6, 2:6] = True
    channel[mask] = np.arange(16, dtype=np.uint8) * 10
    with_background = channel.copy()
    with_background[~mask] = 255

    assert skewness_and_kurtosis(channel, mask) == skewness_and_kurtosis(with_background, mask)


def test_symmetric_distribution_has_zero_skewness():
    channel = np.array([[10, 20, 30, 40, 50]], dtype=np.uint8)
    mask = np.ones_like(channel, dtype=bool)

    skewness, _ = skewness_and_kurtosis(channel, mask)

    assert skewness == pytest.approx(0.0)


def test_undefined_values_are_none():
    flat = np.full((4, 4), 7, dtype=np.uint8)
    assert skewness_and_kurtosis(flat, np.ones_like(flat, dtype=bool)) == (None, None)

    three = np.array([[1, 2, 9]], dtype=np.uint8)
    skewness, kurtosis = skewness_and_kurtosis(three, np.ones_like(three, dtype=bool))
    assert skewness is not None
    assert kurtosis is None
