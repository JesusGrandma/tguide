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
3. Have your brother enter the same code. Checkmarks now sync between you within a second or two.

If you already had checkmarks before joining, the first person to join an empty world brings their checkmarks with them.

## Notes

- **Firebase config isn't secret.** Every Firebase web app exposes these values. The database rules only allow simple true/false checkmarks under a world code.
- **Anyone who knows your world code can change its checkmarks.** Pick something that isn't easy to guess.
- **The free Spark plan is far more than enough.** It includes 1 GB of storage and 10 GB of downloads a month, and this site uses a few kilobytes.
- **Your class choice and filters stay per person.** Only the boss checkmarks are shared.
