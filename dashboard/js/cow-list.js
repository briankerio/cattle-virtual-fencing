import { el } from "./dom.js";
import { STATUS_LABELS } from "./status.js";

function cowItem(cow) {
  const item = el("li", "cow");
  const head = el("div", "cow-head");
  head.append(el("span", "cow-name", cow.name ?? cow.id));
  const status = cow.status;
  head.append(el("span", `badge ${status}`, STATUS_LABELS[status] ?? "Unknown"));
  item.append(head);
  return item;
}

export function renderCows(list, cows) {
  list.replaceChildren(...cows.map(cowItem));
}
