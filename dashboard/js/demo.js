// Example data, so the dashboard can be tried without Firebase or a collar
const CENTRE = { lat: -1.2866, lng: 36.8177 };
const HALF_SIZE = 0.0005; // degrees, about 55 m

function demoData() {
  const [south, north] = [CENTRE.lat - HALF_SIZE, CENTRE.lat + HALF_SIZE];
  const [west, east] = [CENTRE.lng - HALF_SIZE, CENTRE.lng + HALF_SIZE];
  return {
    settings: { buzzerDelay: "3 s", nearDistance: 5 },
    zones: {
      zone1: {
        path: [
          { lat: north, lng: west }, { lat: north, lng: east },
          { lat: south, lng: east }, { lat: south, lng: west },
        ],
      },
    },
    cows: {
      cow001: { name: "Bella", tag: "#001", battery: 85, signal: "Strong", satellites: 9 },
      cow002: { name: "Daisy", tag: "#002", battery: 62, signal: "Medium", satellites: 7 },
      cow003: { name: "Molly", tag: "#003", battery: 40, signal: "Weak", satellites: 6 },
    },
    ".info": { connected: true },
  };
}

// Distance east of the centre, as a share of the distance to the fence.
// Molly walks out of the field and back. The others stay inside.
const WALKS = {
  cow001: (t) => 0.4 * Math.sin(t / 9),
  cow002: (t) => 0.7 * Math.sin(t / 7),
  cow003: (t) => 0.9 + 0.3 * Math.sin(t / 5),
};

function moveCows(cows, step) {
  Object.keys(WALKS).forEach((id, row) => {
    if (!cows?.[id]) return;
    const east = WALKS[id](step);
    const metres = Math.abs(1 - east) * HALF_SIZE * 111320;
    Object.assign(cows[id], {
      latitude: CENTRE.lat + (row - 1) * HALF_SIZE * 0.5,
      longitude: CENTRE.lng + east * HALF_SIZE,
      speed: 1.2,
      activity: "Moving",
      status: east > 1 ? "breach" : metres <= 5 ? "near" : "safe",
      fenceDistance: metres,
      lastSeen: Date.now(),
    });
  });
}

export function demoBackend() {
  const data = demoData();
  const watchers = new Set();
  let step = 0;
  let showUser = () => {};

  const keys = (path) => path.split("/").filter(Boolean);
  const read = (path) => keys(path).reduce((node, key) => node?.[key], data);
  const notify = () => watchers.forEach(({ path, show }) => show(structuredClone(read(path) ?? null)));

  async function write(path, change) {
    const parents = keys(path);
    const last = parents.pop();
    let node = data;
    for (const key of parents) node = node[key] ??= {};
    change(node, last);
    notify();
  }

  moveCows(data.cows, step);
  setInterval(() => {
    moveCows(data.cows, ++step);
    notify();
  }, 3000);

  return {
    onUser(show) {
      showUser = show;
      show({ email: "demo" });
    },
    signIn: async () => showUser({ email: "demo" }),
    signOut: async () => showUser(null),
    watch(path, show) {
      const watcher = { path, show };
      watchers.add(watcher);
      queueMicrotask(() => show(structuredClone(read(path) ?? null)));
      return () => watchers.delete(watcher);
    },
    set: (path, value) => write(path, (node, key) => { node[key] = value; }),
    update: (path, values) => write(path, (node, key) => { node[key] = { ...node[key], ...values }; }),
    remove: (path) => write(path, (node, key) => { delete node[key]; }),
  };
}
