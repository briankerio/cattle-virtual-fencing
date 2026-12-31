# Using More Than One Collar

1. In `secrets.h`, set `COW_ID`, `COW_NAME` and `COW_TAG` for the collar you are about to upload to.
2. Upload the sketch.
3. Check that a new record appears under `/cows/<COW_ID>`.
4. Repeat for the next collar with a different `COW_ID`.

Two collars with the same `COW_ID` write to the same record, so the position on the map jumps between them.

`COW_ID` is also used as the network name. Use only letters, numbers and hyphens.

All collars share the same fence and settings. The name and tag are written only when the record is created, so edit them in Firebase afterwards.
