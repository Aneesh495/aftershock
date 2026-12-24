"""Vector contracts must not silently broadcast observations."""
import unittest

import numpy as np

from aftershock.statistics import conformal_multiplier, negative_binomial_nll


class StatisticalRowAlignmentTests(unittest.TestCase):
    def test_calibration_requires_aligned_rows(self):
        y = np.arange(10)
        for mean, sd in (([0], np.ones(10)), (y, [1])):
            with self.assertRaisesRegex(ValueError, "align"):
                conformal_multiplier(y, mean, sd)
        self.assertAlmostEqual(conformal_multiplier(y, y, np.ones(10)), .01)

    def test_count_likelihood_requires_aligned_rows_and_finite_dispersion(self):
        for means, dispersion in (([1], .1), ([1, 2], float("nan")), ([1, 2], float("inf"))):
            with self.assertRaises(ValueError):
                negative_binomial_nll([1, 2], means, dispersion)
        self.assertTrue(np.isfinite(negative_binomial_nll([1, 2], [1, 2], .1)))
