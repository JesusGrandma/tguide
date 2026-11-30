// Shared progress through Firebase Realtime Database.
// Progress lives at worlds/<world code>/<guide>/<boss number> = true
const V = "13.3.0";
const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
const { getDatabase, ref, onValue, set, remove } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-database.js`);

const cfg = window.FIREBASE_CONFIG;
const guide = window.TG_GUIDE;
const status = document.getElementById("ws");
const say = (t) => { if (status) status.textContent = t; };

if (!cfg || !cfg.databaseURL) {
  say("Sync isn't set up yet (see the README). Progress is saved on this device only.");
} else {
  const appCfg = Object.fromEntries(Object.entries(cfg).filter(([k, v]) => v && !["recaptchaSiteKey", "recaptchaType", "aiModel"].includes(k)));
  const app = initializeApp(appCfg);
  const db = getDatabase(app);
  setupAI(app).catch((e) => console.warn("AI setup failed:", e));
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

// AI readiness checks through Firebase AI Logic (Gemini Developer API).
// Needs the full web app config (apiKey, appId). App Check is optional: it only
// turns on when recaptchaSiteKey is set in config.js ("enterprise" or "v3").
async function setupAI(app) {
  if (!cfg.apiKey || !cfg.appId) return;
  if (cfg.recaptchaSiteKey) {
    const { initializeAppCheck, ReCaptchaV3Provider, ReCaptchaEnterpriseProvider } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app-check.js`);
    const provider = cfg.recaptchaType === "v3" ? new ReCaptchaV3Provider(cfg.recaptchaSiteKey) : new ReCaptchaEnterpriseProvider(cfg.recaptchaSiteKey);
    initializeAppCheck(app, { provider, isTokenAutoRefreshEnabled: true });
  }
  const { getAI, getGenerativeModel, GoogleAIBackend } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-ai.js`);
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  // Try the main model first; if it's overloaded or unavailable, fall back to the lighter one.
  const models = [...new Set([cfg.aiModel || "gemini-3.8-flash", "gemini-3.5-flash-lite"])];
  window.TGAI = {
    ask: async (prompt, json) => {
      let lastErr;
      for (const name of models) {
        try {
          const model = getGenerativeModel(ai, json ? { model: name, generationConfig: { responseMimeType: "application/json" } } : { model: name });
          const res = await model.generateContent(prompt);
          return res.response.text();
        } catch (e) {
          lastErr = e;
          if (!/\b(500|503|429|404)\b|high demand|overloaded|unavailable|not found/i.test(String(e && e.message))) throw e;
        }
      }
      throw lastErr;
    },
  };
}
