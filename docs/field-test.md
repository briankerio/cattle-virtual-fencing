# Field Test Checklist

Complete these steps before fitting the collar to an animal.

## On the bench

- [ ] The buzzer beeps and the motor vibrates once at power-on.
- [ ] Serial Monitor shows WiFi connected and `[FB] Ready`.
- [ ] The fence loads with the expected number of points.
- [ ] The reset reason is not a brownout.

## Outdoors, carrying the collar

- [ ] The GPS gets a fix and the position on the map is correct.
- [ ] Well inside the fence, the status is `safe` and there are no alerts.
- [ ] Close to the fence, the status is `near` and only the buzzer sounds.
- [ ] Outside the fence, the status is `breach` and the motor also runs.
- [ ] Back inside, the alerts stop.

## Without internet

- [ ] Switch off the WiFi hotspot and cross the fence. The alerts still work.
- [ ] Restart the collar with WiFi off. The saved fence is restored.

## Before fitting

- [ ] The housing is closed and nothing sharp touches the skin.
- [ ] The battery is fully charged and secured.
