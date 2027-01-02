// Uses the last known status, so a collar that goes offline after
// leaving the field stays in the warning
export function breached(cows) {
  return cows.filter((cow) => cow.status === "breach");
}

export function bannerText(cows) {
  const names = breached(cows).map((cow) => cow.name ?? cow.id);
  return names.length ? `Outside the fence: ${names.join(", ")}` : "";
}

// Cows that were not outside in the previous update
export function newBreaches(before, cows) {
  const known = new Set(breached(before).map((cow) => cow.id));
  return breached(cows).filter((cow) => !known.has(cow.id));
}

export function canAskToNotify() {
  return "Notification" in window && Notification.permission === "default";
}

export function notifyBreach(cows) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  for (const cow of cows) {
    try {
      new Notification(`${cow.name ?? cow.id} is outside the fence`, { tag: cow.id });
    } catch {
      // Chrome on Android does not allow notifications from a page
    }
  }
}

let audio = null;

export function toggleSound() {
  if (audio) {
    audio.close();
    audio = null;
  } else {
    // Browsers allow sound only after a click, so this starts here
    audio = new AudioContext();
    beep();
  }
  return Boolean(audio);
}

export function beep(times = 1) {
  if (!audio) return;
  for (let i = 0; i < times; i++) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    volume.gain.value = 0.2;
    tone.frequency.value = 880;
    tone.connect(volume).connect(audio.destination);
    tone.start(audio.currentTime + i * 0.4);
    tone.stop(audio.currentTime + i * 0.4 + 0.2);
  }
}
