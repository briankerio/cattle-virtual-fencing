"""Turn a list of coordinates into fence data for Firebase.

Usage: python tools/make_fence.py corners.csv [zone-name]

The input has one "latitude,longitude" pair per line, in order around the
field. Blank lines and lines starting with # are ignored.
"""
import json
import sys

MIN_POINTS = 3
MAX_POINTS = 20  # MAX_FENCE_POINTS in the firmware


def parse(text):
    points = []
    for number, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        try:
            lat, lng = (float(part) for part in line.split(","))
        except ValueError:
            raise ValueError(f"line {number}: expected latitude,longitude") from None
        if not (abs(lat) <= 90 and abs(lng) <= 180):
            raise ValueError(f"line {number}: coordinates out of range")
        points.append((lat, lng))
    if len(points) > 1 and points[0] == points[-1]:
        points.pop()  # the fence closes by itself
    return points


def side(a, b, c):
    """Positive, negative or zero: which side of the line a-b has point c."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def edges_cross(a, b, c, d):
    return side(a, b, c) * side(a, b, d) < 0 and side(c, d, a) * side(c, d, b) < 0


def check(points):
    if not MIN_POINTS <= len(points) <= MAX_POINTS:
        raise ValueError(
            f"a fence needs {MIN_POINTS} to {MAX_POINTS} points, found {len(points)}"
        )
    edges = list(zip(points, points[1:] + points[:1]))
    for i, first in enumerate(edges):
        for second in edges[i + 1:]:
            if edges_cross(*first, *second):
                raise ValueError("the edges cross: list the corners in order")


def make_zone(text, name="zone1"):
    points = parse(text)
    check(points)
    return {name: {"path": [{"lat": lat, "lng": lng} for lat, lng in points]}}


def main():
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    try:
        with open(sys.argv[1], encoding="utf-8-sig") as file:
            zone = make_zone(file.read(), *sys.argv[2:])
    except (OSError, ValueError) as error:
        sys.exit(f"Error: {error}")
    print(json.dumps(zone, indent=2))


if __name__ == "__main__":
    main()
