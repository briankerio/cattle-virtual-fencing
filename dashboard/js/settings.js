// The firmware uses these when a setting is missing
const DEFAULTS = { buzzerDelay: 3, nearDistance: 5 };

export function readSettings(settings) {
  const seconds = parseInt(settings?.buzzerDelay, 10); // stored as "3 s"
  const metres = Number(settings?.nearDistance);
  return {
    buzzerDelay: seconds > 0 ? seconds : DEFAULTS.buzzerDelay,
    nearDistance: metres > 0 ? metres : DEFAULTS.nearDistance,
  };
}

export function showSettings(form, settings) {
  if (form.contains(document.activeElement)) return; // do not overwrite typing
  const { buzzerDelay, nearDistance } = readSettings(settings);
  form.elements.buzzerDelay.value = buzzerDelay;
  form.elements.nearDistance.value = nearDistance;
}

export function toStored(buzzerDelay, nearDistance) {
  return { buzzerDelay: `${buzzerDelay} s`, nearDistance };
}
