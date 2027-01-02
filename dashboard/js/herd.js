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
