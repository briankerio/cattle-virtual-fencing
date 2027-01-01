import unittest

from make_fence import make_zone

SQUARE = "0,0\n0,1\n1,1\n1,0\n"


class MakeFenceTest(unittest.TestCase):
    def assert_rejected(self, text, message):
        with self.assertRaisesRegex(ValueError, message):
            make_zone(text)

    def test_valid_fence(self):
        path = make_zone(SQUARE, "north")["north"]["path"]
        self.assertEqual(len(path), 4)
        self.assertEqual(path[1], {"lat": 0.0, "lng": 1.0})

    def test_repeated_first_point_is_dropped(self):
        self.assertEqual(len(make_zone(SQUARE + "0,0\n")["zone1"]["path"]), 4)

    def test_comments_and_blank_lines_are_ignored(self):
        self.assertEqual(make_zone("# field\n\n" + SQUARE), make_zone(SQUARE))

    def test_too_few_points(self):
        self.assert_rejected("0,0\n0,1\n", "3 to 20 points")

    def test_too_many_points(self):
        self.assert_rejected("".join(f"{i},{i * i}\n" for i in range(13)) * 2, "3 to 20 points")

    def test_out_of_range(self):
        self.assert_rejected("0,0\n0,1\n91,1\n", "line 3: coordinates out of range")

    def test_not_a_number(self):
        self.assert_rejected("0,0\nnan,1\n1,1\n", "line 2")
        self.assert_rejected("lat,lng\n" + SQUARE, "line 1: expected")

    def test_crossing_edges(self):
        self.assert_rejected("0,0\n1,1\n0,1\n1,0\n", "edges cross")


if __name__ == "__main__":
    unittest.main()
