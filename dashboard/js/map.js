/* global L */
export function createMap(element) {
  const map = L.map(element).setView([0, 20], 3);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  // Leaflet must be told when its container changes size
  new ResizeObserver(() => map.invalidateSize()).observe(element);

  return {};
}
