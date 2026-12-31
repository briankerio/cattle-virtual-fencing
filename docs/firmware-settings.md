# Firmware Settings

These constants are near the top of [virtual_fencing.ino](../virtual_fencing.ino). Upload the sketch again after changing them.

## Pins

| Constant | Default | Connects to |
|---|---|---|
| `GPS_RX_PIN` | GPIO26 | GPS TX |
| `GPS_TX_PIN` | GPIO27 | GPS RX |
| `BUZZER_PIN` | GPIO25 | Buzzer signal |
| `MOTOR_PIN` | GPIO32 | Motor driver input |
| `BUZZER_ACTIVE_LOW` | 0 | Set to 1 for buzzers that sound on a LOW signal |
| `BATTERY_PIN` | disabled | Battery voltage divider |

The pins in the sketch are the ones the collar uses. Check that they match your wiring.

## Alerts

| Constant | Default | Effect |
|---|---|---|
| `FENCE_CHECK_MS` | 1000 | Time between fence checks |
| `BREACH_CONFIRM` | 3 | Readings outside the fence before a breach is reported |
| `NEAR_HYSTERESIS_M` | 2.0 | Extra distance in metres before the near warning stops |
| `MOTOR_ON_MS`, `MOTOR_OFF_MS` | 5000 | Motor on and off times during a breach |
| `MAX_BEEP_GAP_S` | 60 | Longest gap between beeps that the settings can request |

## GPS

| Constant | Default | Effect |
|---|---|---|
| `GPS_MIN_SATS` | 4 | Fewest satellites accepted for a fence check |
| `GPS_MAX_HDOP` | 5.0 | Highest HDOP accepted. Lower values are stricter. |
| `GPS_STALE_MS` | 5000 | Age at which a position is no longer used |

## Network

| Constant | Default | Effect |
|---|---|---|
| `GPS_PUSH_MS` | 3000 | Time between uploads |
| `SETTINGS_LOAD_MS` | 10000 | Time between settings checks |
| `FENCE_REFRESH_MS` | 60000 | Time between fence downloads |
| `WIFI_RETRY_MS`, `SIGNUP_RETRY_MS` | 30000 | Time between connection attempts |
| `FB_TIMEOUT_MS` | 5000 | Longest wait for Firebase |
