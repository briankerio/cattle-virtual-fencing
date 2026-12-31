# Alerts

| Status | Where the cow is | Buzzer | Motor |
|---|---|---|---|
| `safe` | Inside, away from the fence | Off | Off |
| `near` | Inside, within the near distance | Beeps | Off |
| `breach` | Outside | Beeps | 5 seconds on, 5 seconds off |

* The near distance is 5 m unless `/settings/nearDistance` says otherwise.
* The near alert stops once the cow is 2 m further inside than the near distance. This prevents it from switching on and off at the limit.
* A breach starts after three readings in a row outside the fence, which takes about 3 seconds.
* If the GPS fix is lost or poor, the current alert continues until a good fix returns.
* With no fence loaded, the status is `safe` whenever there is a GPS fix. Check that the fence has loaded before relying on it.

One beep and one short vibration at power-on are the self-test, not an alert.
