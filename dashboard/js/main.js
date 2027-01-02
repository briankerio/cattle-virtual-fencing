const $ = (id) => document.getElementById(id);

function showMessage(text) {
  $("message").textContent = text;
  $("message").hidden = !text;
}

async function openBackend() {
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
