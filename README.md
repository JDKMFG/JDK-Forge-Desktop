# JDK Forge: GitHub Pages package

Version 3.32.0 (page code ea9371c1ce), built 2026-12-31.

This folder is the whole app as a web site that browsers can install on a computer and use with no internet. It stays free: there is no licence check, no sign-in and nothing is sent anywhere. Everything you model stays on the computer.

## What is in the folder

| File | What it does |
|---|---|
| `index.html` | The app itself (one page, about 7.5 MB) |
| `manifest.json` | Tells the browser the name, colours and icons, so it offers "Install" |
| `sw.js` | The offline copy and the updater (see "How updates reach people") |
| `icons/` | The four app icons (180, 192, 512 and a maskable 512) drawn from the flame mark |
| `CHANGELOG.md` | What changed in each version (the same text is under Help, Change log inside the app) |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are (a hidden file; the site works without it) |

The private databases (the `np` folder of natural-product data) are **not** in this package. The page runs without them and says so where they would be used. Keep them off a public repository.

## Put it on GitHub Pages (about 10 minutes)

1. Sign in at github.com as `jdkmfg`. Choose **New repository**, name it `Forge`, make it **Public** (Pages on a free account needs a public repository), leave "Add a README" unticked, and create it.
2. On the new empty repository choose **uploading an existing file**. Drag in the **contents** of this folder: `index.html`, `manifest.json`, `sw.js`, `README.md`, `CHANGELOG.md` and the `icons` folder. Commit the upload to the `main` branch.
3. Open **Settings, then Pages**. Under "Build and deployment" set Source to **Deploy from a branch**, Branch to **main** and the folder to **/ (root)**, then Save.
4. After a minute or two the site is at `https://jdkmfg.github.io/Forge/`. Open that address in its own browser tab.

## Install it

- **Chrome or Edge on a computer:** click the small install icon at the right end of the address bar (or the menu, then **Install JDK Forge**). It gets its own window and a desktop icon.
- **Safari on a Mac:** File, then **Add to Dock**. **iPhone or iPad:** Share, then **Add to Home Screen**.
- The first visit saves the app; after that it opens at once and works with no internet.

The install button only appears for a page opened in its own tab from an `https` address. It does not appear inside a preview frame, from a file on the disk, or on plain `http`.

## How updates reach people

An update is a new `index.html` and a new `sw.js` uploaded over the old ones (the update package we send always has both, already matched).

1. The installed app asks the site for a newer `sw.js` when it opens, when its window comes back to the front, and every few hours.
2. If there is one, the browser fetches the new page in the background. Nothing changes on screen.
3. A bar appears at the bottom: **A new version of JDK Forge is ready.** The app never restarts by itself, so an open project is not lost. Save, then press **Restart now** (or press **Later** and carry on).
4. **Help, then Install as an app, then Check for a newer version** asks right away.

GitHub keeps files for about ten minutes before it hands out the new copy, so an update can take that long to show.

To send an update: upload the new `index.html` and `sw.js` to the repository (Add file, Upload files, same names) and commit.

## Later

- **Desktop installer (.exe, .dmg):** a small Electron wrapper can load this same `index.html`, using GitHub Releases for its own updates. Not built yet.
- **Paid version:** nothing in this package checks a licence. A paid build would be a separate package behind a sign-in or a store; the free app stays as it is.

## If something looks wrong

- **No install icon:** open the address in its own tab (not a frame), reload once, and check the address begins with `https`.
- **Old version still showing:** wait ten minutes, then use Help, Install as an app, Check for a newer version; or close all windows of the app and open it again.
- **Start over:** in Chrome, Settings, Privacy, Site settings, search for `jdkmfg.github.io`, and clear its data.
