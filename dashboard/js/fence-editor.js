/* global L */
const round = (degrees) => Number(degrees.toFixed(6)); // about 10 cm

export function createFenceEditor(map, onChange) {
  const layer = L.layerGroup();
  let points = [];

  function draw() {
    layer.clearLayers();
    const shape = L.polygon(points, { color: "#1565c0", dashArray: "6", interactive: false }).addTo(layer);
    points.forEach((point, i) => {
      const icon = L.divIcon({ className: "corner", iconSize: [18, 18] });
      const corner = L.marker(point, { icon, draggable: true, title: `Corner ${i + 1}` }).addTo(layer);
      corner.on("drag", () => {
        const { lat, lng } = corner.getLatLng();
        points[i] = { lat: round(lat), lng: round(lng) };
        shape.setLatLngs(points);
        onChange(points);
      });
    });
    onChange(points);
  }

  function addPoint(event) {
    const { lat, lng } = event.latlng.wrap();
    points.push({ lat: round(lat), lng: round(lng) });
    draw();
  }

  return {
    start(corners = []) {
      points = [...corners];
      layer.addTo(map);
      map.on("click", addPoint);
      draw();
    },
    undo() {
      points.pop();
      draw();
    },
    stop() {
      map.off("click", addPoint);
      layer.remove();
    },
    get points() {
      return points;
    },
  };
}
