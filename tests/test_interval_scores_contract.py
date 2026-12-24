"""Interval scores must correspond to the same observations and valid intervals."""
import unittest
from aftershock.statistics import proper_scores

class IntervalContract(unittest.TestCase):
    def test_mismatched_bounds_do_not_broadcast(self):
        for lower, upper in (([-1], [1, 2]), ([-1, 0], [1])):
            with self.subTest(lower=lower, upper=upper), self.assertRaises(ValueError):
                proper_scores([0, 1], [0, 1], [1, 1], lower, upper)

    def test_inverted_bounds_rejected(self):
        with self.assertRaises(ValueError):
            proper_scores([0], [0], [1], [1], [-1])

    def test_valid_interval_scores_per_observation(self):
        result = proper_scores([0, 3], [0, 1], [1, 1], [-1, 0], [1, 2])
        self.assertEqual(result["width_90"], 2.)
        self.assertEqual(result["coverage_90"], .5)
        self.assertEqual(result["interval_score_90"], 12.)
