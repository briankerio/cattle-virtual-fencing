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

backend.onUser((user) => {
  $("sign-in").hidden = Boolean(user);
  $("app").hidden = !user;
  $("sign-out").hidden = !user;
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
