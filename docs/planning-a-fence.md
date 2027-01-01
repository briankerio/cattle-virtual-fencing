# Planning a Fence

1. Walk the field and note the coordinates of each corner, or read them from a map.
2. List the corners in order around the field, clockwise or anticlockwise. Points in the wrong order make edges cross, and the inside of the fence is then wrong.
3. Use at least 3 and at most 20 points.
4. Do not repeat the first point at the end. The fence closes by itself.
5. Enter the points under `/zones`, as shown in [Firebase Data Structure](firebase-data.md).
6. Walk the boundary with the collar, using the [field test checklist](field-test.md).

## Build the data from a list

Instead of typing each point into Firebase, save the corners in a file such as `corners.csv`, one per line:

```text
-1.28610,36.81720
-1.28610,36.81820
-1.28710,36.81820
```

Then run this from the repository folder, with Python 3 installed:

```sh
python tools/make_fence.py corners.csv zone1
```

It prints an error if the points cannot form a valid fence. Otherwise, save the output as a `.json` file and import it at `/zones` in the Firebase console. The import replaces everything under `/zones`.

## Leave a margin

GPS positions are typically a few metres out, and a breach takes about 3 seconds to confirm. Place the fence well inside any real hazard, and keep a physical barrier next to roads and water.

Make the field much wider than twice the near distance. Otherwise the whole field counts as near the fence and the buzzer never stops.
