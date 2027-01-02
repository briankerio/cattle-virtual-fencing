import { isOffline } from "./format.js";

export const STATUS_LABELS = {
  safe: "Inside",
  near: "Near fence",
  breach: "Outside",
  offline: "Offline",
};

// Keep in step with the colours in style.css
export const STATUS_COLOURS = {
  safe: "#2e7d32",
  near: "#a15c00",
  breach: "#c62828",
  offline: "#5f6368",
};

// What to show for a cow: an old status cannot be trusted
export function shownStatus(cow, now = Date.now()) {
  return isOffline(cow, now) ? "offline" : cow.status;
}
