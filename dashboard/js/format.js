export function timeAgo(time, now = Date.now()) {
  if (!Number.isFinite(time)) return "never";
  const seconds = Math.max(0, Math.round((now - time) / 1000));
  if (seconds < 60) return `${seconds} s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return `${Math.floor(seconds / 86400)} d ago`;
}

// Collars upload every 3 seconds
const OFFLINE_AFTER_MS = 60000;

export function isOffline(cow, now = Date.now()) {
  return !(now - cow.lastSeen < OFFLINE_AFTER_MS);
}
