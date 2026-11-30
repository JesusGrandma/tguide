// Shared progress through Firebase Realtime Database.
// Progress lives at worlds/<world code>/<guide>/<boss number> = true
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, set, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const cfg = window.FIREBASE_CONFIG;
const guide = window.TG_GUIDE;
const status = document.getElementById("ws");
const say = (t) => { if (status) status.textContent = t; };

if (!cfg || !cfg.databaseURL) {
  say("Sync isn't set up yet (see the README). Progress is saved on this device only.");
} else {
  const db = getDatabase(initializeApp(cfg));
  let code = null, stop = null, stopC = null, first = true;
  const clean = (c) => String(c || "").toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 32);

  const join = (raw) => {
    const c = clean(raw);
    if (c.length < 4) { say("Use at least 4 letters, numbers or dashes."); return; }
    if (stop) stop();
    if (stopC) stopC();
    code = c; first = true;
    document.getElementById("wc").value = c;
    try { localStorage.setItem("tg-world", c); } catch (e) {}
    say("Connecting…");
    stop = onValue(ref(db, `worlds/${c}/${guide}`), (snap) => {
      const v = snap.val() || {};
      const keys = Object.keys(v);
      // First person into an empty world brings their existing checkmarks with them.
      if (first && keys.length === 0 && window.TGLocal) {
        const mine = window.TGLocal();
        if (mine.length) { mine.forEach((i) => set(ref(db, `worlds/${c}/${guide}/${i}`), true)); first = false; return; }
      }
      first = false;
      window.dispatchEvent(new CustomEvent("tg-sync", { detail: keys }));
      say(`Synced to world "${c}". Anyone with this code sees the same progress.`);
    }, (err) => say("Couldn't connect: " + err.message));
    // Character gear: chars/<world>/<guide>/<character>/<item> = true
    stopC = onValue(ref(db, `chars/${c}/${guide}`), (snap) => {
      window.dispatchEvent(new CustomEvent("tg-chars", { detail: snap.val() || {} }));
    }, (err) => say("Couldn't load characters: " + err.message + " (update the database rules from the README)"));
  };

  window.TGSync = {
    join,
    set: (i, on) => {
      if (!code) return;
      const r = ref(db, `worlds/${code}/${guide}/${i}`);
      (on ? set(r, true) : remove(r)).catch((e) => say("Couldn't save: " + e.message));
    },
    own: (ch, item, on) => {
      if (!code) return;
      const r = ref(db, `chars/${code}/${guide}/${ch}/${item}`);
      (on ? set(r, true) : remove(r)).catch((e) => say("Couldn't save gear: " + e.message));
    },
  };

  let saved = null;
  try { saved = localStorage.getItem("tg-world"); } catch (e) {}
  if (saved) join(saved);
}
