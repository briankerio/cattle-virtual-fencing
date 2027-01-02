/* global L */
import { el } from "./dom.js";
import { shownStatus, STATUS_COLOURS } from "./status.js";

// New records start at 0, 0 until the collar gets its first GPS fix
export function hasPosition(cow) {
  return Number.isFinite(cow.latitude) && Number.isFinite(cow.longitude) &&
    (cow.latitude !== 0 || cow.longitude !== 0);
}

export function createMap(element) {
  const map = L.map(element).setView([0, 20], 3);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  // Leaflet must be told when its container changes size
  new ResizeObserver(() => map.invalidateSize()).observe(element);

  const fence = L.polygon([], { color: "#1565c0", fillOpacity: 0.08, interactive: false }).addTo(map);
  const trails = L.layerGroup().addTo(map);
  const markers = new Map();

  return {
    leaflet: map,

    showCows(cows) {
      const placed = cows.filter(hasPosition);
      const ids = new Set(placed.map((cow) => cow.id));
      for (const [id, marker] of markers) {
        if (!ids.has(id)) {
          marker.remove();
          markers.delete(id);
        }
      }
      for (const cow of placed) {
        const position = [cow.latitude, cow.longitude];
        if (!markers.has(cow.id)) {
          const marker = L.circleMarker(position, { radius: 9, color: "#fff", weight: 2, fillOpacity: 1 });
          marker.bindTooltip("", { permanent: true, direction: "top", offset: [0, -8] });
          markers.set(cow.id, marker.addTo(map));
        }
        markers.get(cow.id).setLatLng(position);
        markers.get(cow.id).setStyle({ fillColor: STATUS_COLOURS[shownStatus(cow)] ?? STATUS_COLOURS.offline });
        markers.get(cow.id).setTooltipContent(el("span", "", cow.name ?? cow.id));
      }
    },

    // Returns false when the cow has no position yet
    focusCow(id) {
      const marker = markers.get(id);
      if (marker) map.setView(marker.getLatLng(), Math.max(map.getZoom(), 17));
      return Boolean(marker);
    },

    showFence(points) {
      fence.setLatLngs(points);
    },

    fitFence() {
      if (fence.getBounds().isValid()) map.fitBounds(fence.getBounds(), { padding: [30, 30] });
    },

    showTrails(paths) {
      trails.clearLayers();
      for (const path of paths) {
        L.polyline(path, { color: "#5f6368", weight: 2, dashArray: "4", interactive: false }).addTo(trails);
      }
    },

    fitAll() {
      const bounds = L.latLngBounds([...markers.values()].map((marker) => marker.getLatLng()));
      if (fence.getBounds().isValid()) bounds.extend(fence.getBounds());
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 17 });
    },
  };
}
