// Collars use only the first zone, so the dashboard does too
export function firstZone(zones) {
  const [key, zone] = Object.entries(zones ?? {})[0] ?? [];
  // Firebase returns a list with gaps as an object
  const points = Object.values(zone?.path ?? {})
    .filter((point) => Number.isFinite(point?.lat) && Number.isFinite(point?.lng))
    .map(({ lat, lng }) => ({ lat, lng }));
  return { key, points };
}
