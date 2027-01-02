export const MIN_POINTS = 3;
export const MAX_POINTS = 20; // MAX_FENCE_POINTS in the firmware

// Positive, negative or zero: which side of the line a-b has point c
function side(a, b, c) {
  return (b.lat - a.lat) * (c.lng - a.lng) - (b.lng - a.lng) * (c.lat - a.lat);
}

function edgesCross([a, b], [c, d]) {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

// Returns what is wrong with a fence, or an empty string
export function fenceProblem(points) {
  if (points.length < MIN_POINTS) return `Add at least ${MIN_POINTS} corners.`;
  if (points.length > MAX_POINTS) return `Use at most ${MAX_POINTS} corners.`;
  const edges = points.map((point, i) => [point, points[(i + 1) % points.length]]);
  const crossing = edges.some((edge, i) => edges.slice(i + 1).some((other) => edgesCross(edge, other)));
  return crossing ? "The edges cross. Add the corners in order around the field." : "";
}
