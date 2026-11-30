# Terraria guides

Boss progression guides for vanilla Terraria and the Calamity Mod. The checkmarks sync live between everyone who uses the same world code.

## 1. Put the site on GitHub Pages

1. On github.com, create a new **public** repository, for example `terraria-guides`.
2. Click **Add file → Upload files**, drag in everything from this folder (including `.nojekyll`), and commit.
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, then save.
4. After a minute the site is live at `https://<your-username>.github.io/terraria-guides/`.

The site works at this point, but progress is only saved on each device.

## 2. Turn on shared progress (Firebase, free)

1. Go to https://console.firebase.google.com and click **Create a project**. Any name works. You can turn off Google Analytics.
2. In the left menu, open **Build → Realtime Database** and click **Create Database**. Pick the location closest to you and start in **locked mode**.
3. Open the **Rules** tab, replace everything with the contents of `database.rules.json`, and click **Publish**.
4. Click the gear icon → **Project settings**. Under **Your apps**, click the **</>** (web) icon, give the app a nickname, and click **Register app**. You don't need Firebase Hosting.
5. Firebase shows a `firebaseConfig = { ... }` block. Copy the values into `config.js`, replacing `null`. Make sure it includes `databaseURL`. If it doesn't, copy the URL shown at the top of the Realtime Database page.
6. Upload the updated `config.js` to GitHub and commit.

## 3. Use it

1. Open the site and pick a guide.
2. Type a world code (for example `dimension-of-hate`) and click **Join**.
3. Anyone who enters the same code sees the same checkmarks, synced within a second or two.

If you already had checkmarks before joining, the first person to join an empty world brings their checkmarks with them.

## Character builder

Each guide has a **Build your character** section. Enter a character name and class, then search every Terraria (and, on the Calamity guide, Calamity) item to add what you actually have equipped: 1 armor set, up to 6 weapons and up to 7 accessories or wings. Loadouts sync through the world code. Click a name in the Party list to view their loadout.

The item lists live in `items-vanilla.json` and `items-calamity.json`. They only load when the site is hosted, not when you open the HTML file directly.

## 4. Turn on the AI readiness check (optional, free)

The AI uses **Firebase AI Logic** with the Gemini Developer API, which doesn't need billing. Firebase requires **App Check** to protect it, so there are a few steps:

1. **Turn on AI Logic.** In the Firebase console, go to **AI Services → AI Logic**, click **Get started**, and choose the **Gemini Developer API**.
2. **Get the full web config.** Go to the gear icon → **Project settings → Your apps**. If there's no web app yet, click **</>** to register one. Copy `apiKey`, `authDomain`, `storageBucket`, `messagingSenderId` and `appId` into `config.js`, keeping your `databaseURL` and `projectId`.
3. **Create a reCAPTCHA v3 key.** Go to https://www.google.com/recaptcha/admin/create, choose **reCAPTCHA v3** (score based), and add your domain, for example `jesusgrandma.github.io`. You get a **site key** and a **secret key**.
4. **Register App Check.** In the Firebase console, go to **Security → App Check → Apps**, pick your web app, choose **reCAPTCHA**, paste the **secret key** and save.
5. **Add the site key.** Put the **site key** (not the secret) in `config.js` as `recaptchaSiteKey`.
6. Commit `config.js` and hard-refresh the site.

Then pick your next fight and press **Judge readiness**, or type a question and press **Ask**. If you get errors about the model, set `aiModel` in `config.js` to another model that Firebase AI Logic lists as "billing not required".

## Notes

- **Firebase config isn't secret.** Every Firebase web app exposes these values. The database rules only allow simple true/false checkmarks under a world code.
- **Anyone who knows your world code can change its checkmarks.** Pick something that isn't easy to guess.
- **The free Spark plan is far more than enough.** It includes 1 GB of storage and 10 GB of downloads a month, and this site uses a few kilobytes.
- **Your class choice and filters stay per person.** Only the boss checkmarks are shared.
