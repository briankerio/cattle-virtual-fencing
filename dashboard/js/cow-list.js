import { el } from "./dom.js";
import { timeAgo } from "./format.js";
import { STATUS_LABELS } from "./status.js";

function details(cow) {
  return [
    cow.tag,
    cow.activity,
    Number.isFinite(cow.speed) && `${cow.speed.toFixed(1)} km/h`,
    `Seen ${timeAgo(cow.lastSeen)}`,
  ].filter(Boolean).join(" · ");
}

function cowItem(cow) {
  const item = el("li", "cow");
  const head = el("div", "cow-head");
  head.append(el("span", "cow-name", cow.name ?? cow.id));
  const status = cow.status;
  head.append(el("span", `badge ${status}`, STATUS_LABELS[status] ?? "Unknown"));
  item.append(head);
  item.append(el("p", "details", details(cow)));
  return item;
}

export function renderCows(list, cows) {
  list.replaceChildren(...cows.map(cowItem));
}
