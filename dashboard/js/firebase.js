import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut,
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-auth.js";
import {
  getDatabase, onValue, ref, remove, set, update,
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-database.js";

// The rest of the dashboard uses only these functions, never the SDK itself
export function connect(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getDatabase(app);

  return {
    onUser: (show) => onAuthStateChanged(auth, show),
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    signOut: () => signOut(auth),
    // Returns a function that stops watching
    watch: (path, show, fail) =>
      onValue(ref(db, path), (snapshot) => show(snapshot.val()), fail),
    set: (path, value) => set(ref(db, path), value),
    update: (path, values) => update(ref(db, path), values),
    remove: (path) => remove(ref(db, path)),
  };
}
