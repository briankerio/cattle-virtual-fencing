# Firmware Overview

[virtual_fencing.ino](../virtual_fencing.ino) runs one loop:

| Step | Function | How often |
|---|---|---|
| Read the GPS | `feedGPS()` | Every pass |
| Check the fence and set the status | `checkFence()` | `FENCE_CHECK_MS` |
| Drive the buzzer and motor | `runBeepPattern()`, `runMotorPattern()` | Every pass |
| Check settings and fence for changes | `loadSettings()`, `loadFence()` | `SETTINGS_LOAD_MS` |
| Upload the cow record | `pushGPS()` | `GPS_PUSH_MS` |

`runAlerts()` groups the first three steps, which need no network.

## Rules for changes

* Firebase requests block the loop. Call `runAlerts()` between requests when there are several in a row.
* Do not use `delay()` in the loop.
* Keep the current fence when a request fails. Remove it only when the database says that it no longer exists.
* Write to flash only when a value has changed, because flash wears out.
