/* global L */
const round = (degrees) => Number(degrees.toFixed(6)); // about 10 cm

export function createFenceEditor(map, onChange) {
  const layer = L.layerGroup();
  let points = [];

  function draw() {
    layer.clearLayers();
    L.polygon(points, { color: "#1565c0", dashArray: "6", interactive: false }).addTo(layer);
    for (const point of points) {
      L.circleMarker(point, { radius: 6, color: "#1565c0", interactive: false }).addTo(layer);
    }
    onChange(points);
  }

  function addPoint(event) {
    const { lat, lng } = event.latlng.wrap();
    points.push({ lat: round(lat), lng: round(lng) });
    draw();
  }

  return {
    start() {
      points = [];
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
