# Firebase Data Structure

The firmware uses three paths in the Realtime Database.

## `/zones` (read by the collar)

```json
{
  "zones": {
    "zone1": {
      "path": [
        { "lat": -1.28610, "lng": 36.81720 },
        { "lat": -1.28610, "lng": 36.81820 },
        { "lat": -1.28710, "lng": 36.81820 }
      ]
    }
  }
}
```

* A fence needs at least 3 points. Points after the 20th are ignored.
* Only the first zone is used.
* The indexes in `path` must be consecutive, starting at 0.
* Changes to a zone reach the collar in about a minute.

## `/settings` (read by the collar)

| Field | Example | Meaning |
|---|---|---|
| `buzzerDelay` | `"3 s"` | Gap between beeps in whole seconds, from 1 to 60 |
| `nearDistance` | `5` | Distance from the fence, in metres, at which the buzzer starts, from 1 to 100 |

## `/cows/<COW_ID>` (written by the collar)

| Field | Type | Notes |
|---|---|---|
| `name`, `tag` | string | Written once, when the record is created |
| `latitude`, `longitude` | number | Updated only while there is a GPS fix |
| `speed` | number | km/h |
| `fenceDistance` | number | Metres to the nearest fence edge, inside or outside. Updated only with a GPS fix and a loaded fence. |
| `activity` | string | `Running`, `Moving`, `Grazing` or `Searching GPS...`, based on speed |
| `status` | string | `safe`, `near` or `breach` |
| `buzzer` | boolean | `true` while the cow is near or outside the fence |
| `motor` | boolean | `true` while the cow is outside the fence |
| `signal` | string | WiFi strength: `Strong`, `Medium` or `Weak` |
| `rssi` | number | WiFi signal strength in dBm. Closer to 0 is stronger. |
| `satellites` | number | Satellites used in the last fix |
| `lastSeen` | number | Server time of the last upload, in milliseconds since 1970 |
| `firmware` | string | Firmware version of the collar |
| `battery` | number | Percent. A fixed 85 unless `BATTERY_PIN` is enabled in the firmware |

## Sample data

[sample-database.json](sample-database.json) contains example settings and one zone. Import it into an **empty** database, because an import replaces the existing data, then change the coordinates to your own field.

## Access

The collar signs in anonymously, so enable **Anonymous** under Authentication > Sign-in method in the Firebase console. Do not leave the database rules open to everyone: anyone who has the database URL could then move the fence or read the location.

[database.rules.json](database.rules.json) is a starting point. Collars, which sign in anonymously, can write cow records but cannot change zones or settings. The dashboard must sign in with a real account to edit them. Anyone who can sign in anonymously can still read the data and write cow records, so tighten the rules before real use.

## Location privacy

The cow records show where the animals are, and the zones show where the land is.

* Do not publish the database URL together with the API key, or screenshots that show real coordinates.
* Use made-up coordinates in bug reports and examples.
* Delete the record under `/cows` when a collar is retired.
