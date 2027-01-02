const MAX_POSITIONS = 50;

// Adds each cow's position to its trail. Trails last until the page is closed.
export function addToTrails(trails, cows) {
  for (const cow of cows) {
    const trail = trails.get(cow.id) ?? [];
    const [lat, lng] = trail.at(-1) ?? [];
    if (lat !== cow.latitude || lng !== cow.longitude) {
      trail.push([cow.latitude, cow.longitude]);
    }
    trails.set(cow.id, trail.slice(-MAX_POSITIONS));
  }
}
