import { bannerText, beep, canAskToNotify, newBreaches, notifyBreach, toggleSound } from "./alerts.js";
import { renderCows } from "./cow-list.js";
import { download, toCsv } from "./csv.js";
import { createFenceEditor } from "./fence-editor.js";
import { fenceProblem } from "./geo.js";
import { byUrgency, search, summary } from "./herd.js";
import { createMap, hasPosition } from "./map.js";
import { showSettings, toStored } from "./settings.js";
import { addToTrails } from "./trail.js";
import { firstZone } from "./zones.js";

const $ = (id) => document.getElementById(id);

function showMessage(text) {
  $("message").textContent = text;
  $("message").hidden = !text;
}

async function openBackend() {
  if (new URLSearchParams(location.search).has("demo")) {
    const { demoBackend } = await import("./demo.js");
    return demoBackend();
  }
  let config;
  try {
    config = (await import("../config.js")).firebaseConfig;
  } catch {
    throw new Error("config.js is missing. Copy config.example.js to config.js and fill it in.");
  }
  const { connect } = await import("./firebase.js");
  return connect(config);
}

let backend;
try {
  backend = await openBackend();
} catch (error) {
  showMessage(error.message);
  throw error;
}

// Runs a change to the database and reports how it went
async function attempt(change, done) {
  showMessage("Saving…");
  try {
    await change();
    showMessage(done);
    return true;
  } catch (error) {
    showMessage(`Not saved: ${error.message}`);
    return false;
  }
}

const state = { cows: [], zone: { points: [] }, trails: new Map() };
const map = createMap($("map"));

function render() {
  renderCows($("cows"), byUrgency(search(state.cows, $("search").value)), actions);
  $("no-cows").hidden = state.cows.length > 0;
  map.showCows(state.cows);
  map.showTrails(state.cows.map((cow) => state.trails.get(cow.id) ?? []));
  $("summary").textContent = summary(state.cows);
  const warning = bannerText(state.cows);
  if ($("banner").textContent !== warning) $("banner").textContent = warning;
  $("banner").hidden = !warning;
}

const actions = {
  show(id) {
    if (!map.focusCow(id)) showMessage("This cow has no GPS position yet.");
  },
  edit(id) {
    const cow = state.cows.find((entry) => entry.id === id);
    const form = $("cow-dialog").querySelector("form");
    form.dataset.id = id;
    form.elements.name.value = cow.name ?? "";
    form.elements.tag.value = cow.tag ?? "";
    $("cow-dialog").showModal();
  },
};

// Keeps the "seen" times up to date when no data arrives
setInterval(render, 10000);

function showCows(records) {
  const cows = Object.entries(records ?? {}).map(([id, cow]) => ({ ...cow, id }));
  const alerts = newBreaches(state.cows, cows);
  notifyBreach(alerts);
  if (alerts.length) beep(3);
  state.cows = cows;
  addToTrails(state.trails, cows.filter(hasPosition));
  render();
}

function showZones(zones) {
  const first = !state.zone.points.length;
  state.zone = firstZone(zones);
  map.showFence(state.zone.points);
  if (first) map.fitFence();
}

function watchDatabase() {
  const watch = (path, show) => backend.watch(path, show, (error) =>
    showMessage(`Could not read ${path}: ${error.message}. Check the database rules.`));
  return [
    watch("cows", showCows),
    watch("zones", showZones),
    watch("settings", (settings) => showSettings($("settings"), settings)),
    watch(".info/connected", (connected) => { $("connection").hidden = connected; }),
  ];
}

let stopWatching = [];

backend.onUser((user) => {
  $("sign-in").hidden = Boolean(user);
  $("app").hidden = !user;
  $("sign-out").hidden = !user;
  stopWatching.forEach((stop) => stop());
  stopWatching = [];
  if (user) {
    stopWatching = watchDatabase();
  } else {
    state.cows = [];
    state.trails.clear();
    $("connection").hidden = true;
    render();
  }
});

$("sign-in").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  showMessage("");
  try {
    await backend.signIn(form.elements.email.value, form.elements.password.value);
    form.reset();
  } catch (error) {
    showMessage(`Sign-in failed (${error.code ?? error.message}). Check the email and password.`);
  }
});

$("sign-out").addEventListener("click", () => backend.signOut());

$("notify").hidden = !canAskToNotify();
$("notify").addEventListener("click", async () => {
  await Notification.requestPermission();
  $("notify").hidden = !canAskToNotify();
});

$("sound").addEventListener("click", () => {
  const on = toggleSound();
  $("sound").textContent = `Sound alerts: ${on ? "on" : "off"}`;
  $("sound").setAttribute("aria-pressed", on);
});

$("search").addEventListener("input", render);

const editor = createFenceEditor(map.leaflet, (points) => {
  const problem = fenceProblem(points);
  $("fence-hint").textContent =
    `Click the map to add corners, or drag them. ${points.length} corners. ${problem}`;
  $("fence-save").disabled = Boolean(problem);
});

function setDrawing(drawing) {
  $("fence-tools").hidden = drawing;
  $("fence-drawing").hidden = !drawing;
  if (!drawing) editor.stop();
}

$("fence-new").addEventListener("click", () => {
  setDrawing(true);
  editor.start();
});
$("fence-edit").addEventListener("click", () => {
  setDrawing(true);
  editor.start(state.zone.points);
});
$("fence-cancel").addEventListener("click", () => setDrawing(false));
$("fence-undo").addEventListener("click", () => editor.undo());
$("fence-save").addEventListener("click", async () => {
  if (!confirm("Replace the fence? Collars start using the new one in about a minute.")) return;
  const path = `zones/${state.zone.key ?? "zone1"}/path`;
  if (await attempt(() => backend.set(path, editor.points), "Fence saved.")) setDrawing(false);
});
$("fence-delete").addEventListener("click", () => {
  if (!state.zone.key) {
    showMessage("There is no fence to delete.");
  } else if (confirm("Delete the fence? Collars will stop giving alerts.")) {
    attempt(() => backend.remove(`zones/${state.zone.key}`), "Fence deleted.");
  }
});
$("show-all").addEventListener("click", () => map.fitAll());

$("settings").addEventListener("submit", (event) => {
  event.preventDefault();
  const { buzzerDelay, nearDistance } = event.target.elements;
  const values = toStored(buzzerDelay.valueAsNumber, nearDistance.valueAsNumber);
  attempt(() => backend.update("settings", values), "Settings saved.");
});

$("cow-dialog").addEventListener("submit", (event) => {
  event.preventDefault();
  const { dataset, elements } = event.target;
  const values = { name: elements.name.value.trim(), tag: elements.tag.value.trim() };
  $("cow-dialog").close();
  attempt(() => backend.update(`cows/${dataset.id}`, values), "Cow saved.");
});
$("cow-cancel").addEventListener("click", () => $("cow-dialog").close());
$("cow-delete").addEventListener("click", () => {
  const { id } = $("cow-dialog").querySelector("form").dataset;
  if (!confirm("Delete this record? Switch the collar off first, or it will create the record again.")) return;
  $("cow-dialog").close();
  attempt(() => backend.remove(`cows/${id}`), "Record deleted.");
});

$("export").addEventListener("click", () => {
  download(toCsv(state.cows), `cows-${new Date().toISOString().slice(0, 10)}.csv`);
});
