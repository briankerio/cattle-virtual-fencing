const COLUMNS = [
  "id", "name", "tag", "status", "latitude", "longitude", "speed", "activity",
  "battery", "signal", "satellites", "fenceDistance", "firmware",
];

function cell(value) {
  if (typeof value === "number") return String(value);
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`; // stop spreadsheets from running it
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(cows) {
  const rows = cows.map((cow) => [
    ...COLUMNS.map((column) => cell(cow[column])),
    Number.isFinite(cow.lastSeen) ? new Date(cow.lastSeen).toISOString() : "",
  ]);
  return [[...COLUMNS, "lastSeen"], ...rows].map((row) => row.join(",")).join("\r\n");
}

export function download(text, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/csv" }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
