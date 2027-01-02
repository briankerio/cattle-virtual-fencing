// Uses the last known status, so a collar that goes offline after
// leaving the field stays in the warning
export function breached(cows) {
  return cows.filter((cow) => cow.status === "breach");
}

export function bannerText(cows) {
  const names = breached(cows).map((cow) => cow.name ?? cow.id);
  return names.length ? `Outside the fence: ${names.join(", ")}` : "";
}

// Cows that were not outside in the previous update
export function newBreaches(before, cows) {
  const known = new Set(breached(before).map((cow) => cow.id));
  return breached(cows).filter((cow) => !known.has(cow.id));
}

export function canAskToNotify() {
  return "Notification" in window && Notification.permission === "default";
}

export function notifyBreach(cows) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  for (const cow of cows) {
    try {
      new Notification(`${cow.name ?? cow.id} is outside the fence`, { tag: cow.id });
    } catch {
      // Chrome on Android does not allow notifications from a page
    }
  }
}
