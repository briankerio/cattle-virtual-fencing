import { isOffline } from "./format.js";

export const STATUS_LABELS = {
  safe: "Inside",
  near: "Near fence",
  breach: "Outside",
  offline: "Offline",
};

// What to show for a cow: an old status cannot be trusted
export function shownStatus(cow, now = Date.now()) {
  return isOffline(cow, now) ? "offline" : cow.status;
}
