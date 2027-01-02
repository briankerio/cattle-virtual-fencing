// Uses the last known status, so a collar that goes offline after
// leaving the field stays in the warning
export function breached(cows) {
  return cows.filter((cow) => cow.status === "breach");
}

export function bannerText(cows) {
  const names = breached(cows).map((cow) => cow.name ?? cow.id);
  return names.length ? `Outside the fence: ${names.join(", ")}` : "";
}
