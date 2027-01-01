# Contributing

1. Create a branch from `master`.
2. Keep each pull request to one change.
3. Read the [firmware overview](docs/firmware-overview.md) before changing the sketch.
4. Compile the sketch for the **DOIT ESP32 DEVKIT V1** board.
5. If you change alerts, GPS or fence code, run the relevant steps in the [field test checklist](docs/field-test.md).
6. Update the documentation when a setting, pin or database field changes.
7. Open a pull request that says what changed, why, and how you tested it.

Never commit `secrets.h` or real credentials. If you do so by accident, change the credentials straight away, because removing the file does not remove it from the history.
