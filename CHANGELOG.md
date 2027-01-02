# Changelog

## Unreleased

### Added

* Web dashboard with a live map, breach warnings, fence drawing, collar settings and a demo mode

### Fixed

* The wiring instructions list the same pins as the firmware

## 1.3.0

### Added

* Tool that builds fence data from a list of coordinates
* Collar ID, name and tag printed at startup
* Warning at startup when `secrets.h` is missing

### Changed

* The sketch does not compile with an empty `COW_ID`

### Fixed

* The fence check and alerts keep running while a fence is downloaded

## 1.2.0

### Added

* WiFi signal strength in dBm and distance to the fence in the cow record

### Changed

* Startup no longer waits for Firebase when there is no WiFi
* Battery readings are averaged
* Settings are logged only when they change

### Fixed

* GPS data is no longer lost while WiFi connects
* The breach count restarts when the GPS fix is lost
* A new cow record uses the measured battery level when `BATTERY_PIN` is enabled

## 1.1.0

### Added

* Near-boundary warning with a configurable distance
* Fence saved on the collar and restored at startup
* Startup self-test for the buzzer and motor
* Optional battery measurement
* Last-seen time, satellite count and firmware version in the cow record
* Credentials and cow details in an untracked `secrets.h`

### Changed

* The fence is checked every second and keeps working without internet
* A breach needs three consecutive readings outside the fence
* The vibration motor runs in cycles instead of continuously
* Low-quality GPS fixes are ignored by the fence check

### Fixed

* Fence edits reach the collar without a restart
* A failed download no longer removes or damages the current fence
* Alerts stop when the fence is deleted

### Upgrading

The `status` field can now be `near` as well as `safe` and `breach`. Update any dashboard that reads it.
