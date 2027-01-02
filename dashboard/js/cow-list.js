import { el } from "./dom.js";
import { isOffline, timeAgo } from "./format.js";
import { shownStatus, STATUS_LABELS } from "./status.js";

function details(cow) {
  return [
    cow.tag,
    isOffline(cow) && `Last status: ${STATUS_LABELS[cow.status] ?? "unknown"}`,
    cow.activity,
    Number.isFinite(cow.speed) && `${cow.speed.toFixed(1)} km/h`,
    Number.isFinite(cow.battery) && `Battery ${cow.battery}%`,
    cow.signal && `WiFi ${cow.signal.toLowerCase()}`,
    Number.isFinite(cow.satellites) && `${cow.satellites} satellites`,
    Number.isFinite(cow.fenceDistance) && `${Math.round(cow.fenceDistance)} m from fence`,
    `Seen ${timeAgo(cow.lastSeen)}`,
  ].filter(Boolean).join(" · ");
}

function cowItem(cow, actions) {
  const item = el("li", "cow");
  const head = el("div", "cow-head");
  const name = el("button", "cow-name", cow.name ?? cow.id);
  name.type = "button";
  name.title = "Show on the map";
  name.dataset.key = `show-${cow.id}`;
  name.addEventListener("click", () => actions.show(cow.id));
  head.append(name);
  const status = shownStatus(cow);
  head.append(el("span", `badge ${status}`, STATUS_LABELS[status] ?? "Unknown"));
  const edit = el("button", "cow-edit", "Edit");
  edit.type = "button";
  edit.dataset.key = `edit-${cow.id}`;
  edit.setAttribute("aria-label", `Edit ${cow.name ?? cow.id}`);
  edit.addEventListener("click", () => actions.edit(cow.id));
  head.append(edit);
  item.append(head);
  item.append(el("p", "details", details(cow)));
  return item;
}

export function renderCows(list, cows, actions) {
  // The list is rebuilt on every update, so put the keyboard focus back
  const focused = list.contains(document.activeElement) && document.activeElement.dataset.key;
  list.replaceChildren(...cows.map((cow) => cowItem(cow, actions)));
  if (focused) list.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus();
}
