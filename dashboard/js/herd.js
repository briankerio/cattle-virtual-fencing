import { shownStatus, STATUS_LABELS } from "./status.js";

export function summary(cows) {
  const counts = {};
  for (const cow of cows) {
    const status = shownStatus(cow);
    counts[status] = (counts[status] ?? 0) + 1;
  }
  return Object.keys(STATUS_LABELS)
    .filter((status) => counts[status])
    .map((status) => `${counts[status]} ${STATUS_LABELS[status].toLowerCase()}`)
    .join(", ");
}

const URGENCY = ["breach", "near", "offline"];

// Cows outside the fence first, then by name
export function byUrgency(cows) {
  const rank = (cow) => {
    const index = URGENCY.indexOf(cow.status === "breach" ? "breach" : shownStatus(cow));
    return index === -1 ? URGENCY.length : index;
  };
  const name = (cow) => String(cow.name ?? cow.id);
  return [...cows].sort((a, b) => rank(a) - rank(b) || name(a).localeCompare(name(b)));
}

export function search(cows, text) {
  const wanted = text.trim().toLowerCase();
  return cows.filter((cow) =>
    [cow.id, cow.name, cow.tag].some((value) => String(value ?? "").toLowerCase().includes(wanted)));
}
