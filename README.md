# JDK Forge desktop app

JDK Forge as a program with its own icon and window for Windows, Mac and Linux. It keeps itself up to date: each new Forge version you put on GitHub is offered to every installed copy.

It stays free: no licence check, no sign-in, nothing you model leaves the computer. The only thing it sends over the internet is the check for a newer version (a plain download from this GitHub project, the same as opening its Releases page).

## What is in this folder

| Path | What it is |
|---|---|
| `page/index.html` | **The Forge page. This is the only file you replace to release a new version.** |
| `.github/workflows/release.yml` | The robot that builds the installers and makes the Release (a copy is in `workflow_release.yml.txt` in case your upload skips hidden folders) |
| `main.js`, `preload.js`, `lib/updater.js` | The small desktop shell and the update logic |
| `scripts/prepare.js` | Reads the page, finds its version, writes `latest.json` |
| `test/` | Self-tests the robot runs before building (update logic, shell) |
| `build/icon.png` | The flame icon |
| `package.json` | Build settings |

## First time: put it on GitHub (about 15 minutes, once)

1. Sign in at github.com as `jdkmfg`. Choose **New repository**, name it `JDK-Forge-Desktop`, make it **Public**, leave "Add a README" unticked, create it.
   - It has to be public: installed copies check for updates without signing in, and a private repository would answer them with "not found". Anyone can then download the installers and the Forge page from the Releases page.
2. On the empty repository choose **uploading an existing file** and drag in everything from this folder: `page`, `scripts`, `lib`, `test`, `build`, `.github`, `main.js`, `preload.js`, `package.json`, `README.md`, `.gitignore`. Commit to the **main** branch.
   - If the `.github` folder did not go up (some computers hide it), choose **Add file, Create new file**, type `.github/workflows/release.yml` as the name, paste the text of `workflow_release.yml.txt`, and commit.
3. Open the **Actions** tab. A run called "Build and release JDK Forge desktop" starts by itself (if not, pick it in the list and press **Run workflow**). It takes about 10 to 15 minutes. Green ticks on all the jobs mean it worked. (If one computer type fails to build, the Release is still made without that installer, and updates for installed copies keep working; the failed job shows why.)
4. Open the **Releases** page of the repository. There is now a release named like `JDK Forge 3.31.0` with the installers and two small files (`index.html`, `latest.json`). Do not delete those two: installed copies read them.

## Install it

- **Windows:** download `JDK-Forge-Setup-<version>.exe` and run it. Windows may say "Windows protected your PC" because the installer is not signed: choose **More info**, then **Run anyway**. It installs for your account only (no administrator password) and adds a Start menu icon.
- **Mac:** download the `.dmg` for your chip (`arm64` for M1 or newer, `x64` for Intel), drag the app to Applications. The first time, macOS will not open it because it is not notarised: in Applications right-click the app and choose **Open**, then **Open** again (on macOS 15 and later: System Settings, Privacy and Security, **Open Anyway**). If it says the app is damaged, open Terminal and run `xattr -cr "/Applications/JDK Forge.app"`.
- **Linux:** download the `.AppImage`, make it executable (right-click, Properties, Allow executing; or `chmod +x`), and run it.

Double-clicking a `.forge` file opens it in Forge (the Windows and Linux installers register the type). STL, OBJ, 3MF and STEP files can be dropped onto the window as before.

## Every new Forge version (about 2 minutes)

1. In the repository open the `page` folder, choose **Add file, Upload files**, drag in the new `index.html` (same name, it replaces the old one) and commit.
2. Wait about 10 to 15 minutes. A new Release appears with the new version, and the robot refuses to publish if the file is not the JDK Forge page.
3. Installed copies find it on their own (when they start, and every few hours): the page is downloaded in the background, checked against its checksum, and a bar in Forge says **JDK Forge x.y.z is downloaded and ready. Restart now / Later.** Nothing restarts by itself, so nobody loses an open project. You can also use Help, Install as an app, Check for a newer version inside Forge, or the Help menu of the window (press F10 to show the window's menu bar; it is hidden because Forge uses the Alt key itself).

Only the Forge page is replaced this way, which is nearly every release. If a release ever needs a newer shell (rare; the bar then says "needs a newer desktop installer"), download the new installer from the Releases page and run it over the old one: settings and autosaves are kept.

## If something goes wrong

- **A version does not start:** the app puts it aside by itself and opens the version that came with the installer. You can also choose **Help, Go back to the built-in version**, or start the program with `--builtin`.
- **No update arrives:** Help, Check for a newer version shows what it found or the reason it could not look (offline, repository private, no Release yet).
- **The Actions run failed:** open the failed job, copy the last 30 lines of its log and send them over; the robot's checks name the step.
- **A release has the wrong page:** upload the right `index.html` again. The robot replaces the Release of that version.
- Files the app keeps: settings, downloaded pages and a log (`forge-desktop.log`) live in the program's user-data folder; the Help menu has items that show the folder of downloaded versions and the log.

## Honest limits

- The installers are **not signed**. Windows SmartScreen and macOS Gatekeeper warn on the first run, and some antivirus programs are cautious about new unsigned programs. Signing needs a paid certificate (Windows) or an Apple developer account (Mac); it can be added later without changing anything else.
- The shell has been tested against a stand-in for Electron and the update logic against a fake download server. It was **not run inside real Electron on Windows, Mac or Linux** in the workspace where it was written, so the first build and first launch are the real test. If a step misbehaves, send the message or the log.
- Mac and Linux builds are the least tested. On a Mac, Cmd+C, V, X and A are taken by the menu for text boxes; Forge's own Edit menu still works.
- The optional natural-product databases (the `np` folder) are not part of the desktop app; Forge works without them and says so where they would be used.
