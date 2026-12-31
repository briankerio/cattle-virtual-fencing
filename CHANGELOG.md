# Changelog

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
