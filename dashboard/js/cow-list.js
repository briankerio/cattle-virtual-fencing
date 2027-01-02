import { el } from "./dom.js";

function cowItem(cow) {
  const item = el("li", "cow");
  const head = el("div", "cow-head");
  head.append(el("span", "cow-name", cow.name ?? cow.id));
  item.append(head);
  return item;
}

export function renderCows(list, cows) {
  list.replaceChildren(...cows.map(cowItem));
}
