'use strict';
// JDK Forge desktop app: a small Electron shell around the Forge page (index.html).
// The page is served from the shell's own address (jdkforge://app/), so the browser storage that holds autosaves and settings stays put
// when the page is replaced by a newer version. Nothing here talks to the internet except the update check (lib/updater.js).
const { app, BrowserWindow, Menu, protocol, session, ipcMain, dialog, shell, screen, net } = require('electron');
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const { Updater, readJson } = require('./lib/updater');
const { openScript } = require('./lib/openscript');

const SHELL_API = 1;                       // what this shell can do; a page can ask for a newer one (needs-app)
const SCHEME = 'jdkforge', ORIGIN = SCHEME + '://app';
const OPEN_EXT = new Set(['.forge', '.forge3d', '.stl', '.obj', '.3mf', '.step', '.stp']);
const ALLOWED_PERMS = new Set(['serial', 'clipboard-sanitized-write', 'clipboard-read', 'fullscreen', 'pointerLock']);

protocol.registerSchemesAsPrivileged([{ scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

let win = null, updater = null, settings = {}, settingsFile = '', logFile = '', ready = false, pendingOpen = null, checkTimer = null, loadedAt = 0, fallbackDone = false;
const pendingFiles = new Map();

function log(m) { try { if (logFile) fs.appendFileSync(logFile, new Date().toISOString() + ' ' + m + '\n'); } catch (e) { void e; } }
function saveSettings() { try { fs.writeFileSync(settingsFile, JSON.stringify(settings)); } catch (e) { void e; } }
function cfg() { const c = readJson(path.join(__dirname, 'app', 'config.json')) || {}; return { repo: process.env.JDK_FORGE_REPO || c.repo || 'jdkmfg/JDK-Forge-Desktop' }; }
function releasesUrl() { return 'https://github.com/' + cfg().repo + '/releases/latest'; }
function trusted(e) { try { return !!e.senderFrame && e.senderFrame.url.startsWith(ORIGIN + '/'); } catch (x) { return false; } }
function safeExternal(url) { try { const u = new URL(url); if (u.protocol === 'https:' || u.protocol === 'http:') shell.openExternal(u.href); } catch (e) { void e; } }
function fileFromArgs(args) { for (let i = args.length - 1; i >= 0; i--) { const a = args[i]; if (a && !a.startsWith('-') && OPEN_EXT.has(path.extname(a).toLowerCase())) { try { if (fs.statSync(a).isFile()) return path.resolve(a); } catch (e) { void e; } } } return null; }

// ---- the page, served from disk (the installer's copy or a downloaded newer one)
function pageResponse() {
  try { const buf = fs.readFileSync(updater.active.file); return new Response(buf, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }); }
  catch (e) { log('page read failed: ' + e.message); return new Response('JDK Forge could not read its page: ' + e.message, { status: 500 }); }
}
function handleScheme(req) {
  let u; try { u = new URL(req.url); } catch (e) { return new Response('bad address', { status: 400 }); }
  if (u.hostname !== 'app') return new Response('not found', { status: 404 });
  const p = decodeURIComponent(u.pathname);
  if (p === '/' || p === '/index.html') return pageResponse();
  if (p.startsWith('/__open/')) {                     // a file the person double-clicked: one use, then gone
    const token = p.slice(8), f = pendingFiles.get(token); pendingFiles.delete(token);
    if (!f) return new Response('not found', { status: 404 });
    try { if (fs.statSync(f).size > 400 * 1024 * 1024) return new Response('file too big', { status: 413 }); return new Response(fs.readFileSync(f), { status: 200, headers: { 'content-type': 'application/octet-stream' } }); }
    catch (e) { return new Response('cannot read', { status: 404 }); }
  }
  return new Response('not found', { status: 404 });   // the optional np/ databases are not part of the desktop app; the page copes without them
}

// ---- opening a file the person double-clicked, dropped on the icon, or sent from the command line
async function openInPage(file) {
  if (!win || win.isDestroyed()) return;
  const token = crypto.randomBytes(12).toString('hex'), name = path.basename(file); pendingFiles.set(token, file); setTimeout(() => pendingFiles.delete(token), 5 * 60 * 1000);
  const js = openScript(ORIGIN, token, name);
  try { const r = await win.webContents.executeJavaScript(js); if (r !== 'ok') dialog.showErrorBox('JDK Forge', 'Could not open ' + name + ' (' + r + ').'); }
  catch (e) { dialog.showErrorBox('JDK Forge', 'Could not open ' + name + ': ' + e.message); }
}

// ---- window
function boundsOk(b) { return b && Number.isFinite(b.x) && Number.isFinite(b.y) && b.width >= 600 && b.height >= 400 && screen.getAllDisplays().some(d => { const a = d.workArea; return b.x + 100 < a.x + a.width && b.x + b.width - 100 > a.x && b.y + 50 < a.y + a.height && b.y > a.y - 50; }); }
function loadPage() { loadedAt = Date.now(); return win.loadURL(ORIGIN + '/index.html'); }
function createWindow() {
  const b = boundsOk(settings.bounds) ? settings.bounds : { width: 1500, height: 920 };
  win = new BrowserWindow(Object.assign({ minWidth: 900, minHeight: 600, show: false, backgroundColor: '#1b1d22', title: 'JDK Forge',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false } }, b));
  if (settings.maximized) win.maximize();
  // Forge uses Alt+drag to orbit, so the window's own menu bar stays hidden (an auto-hiding one would pop up on every Alt); F10 shows or hides it
  if (process.platform !== 'darwin') win.setMenuBarVisibility(false);
  win.once('ready-to-show', () => win.show());
  setTimeout(() => { try { if (win && !win.isDestroyed() && !win.isVisible()) win.show(); } catch (e) { void e; } }, 6000).unref();
  const wc = win.webContents;
  wc.on('will-navigate', (e, url) => { if (!url.startsWith(ORIGIN + '/')) { e.preventDefault(); safeExternal(url); } });
  wc.setWindowOpenHandler(({ url }) => { safeExternal(url); return { action: 'deny' }; });
  // the page asks "leave this page?" when there are unsaved changes; Electron needs the answer from us
  wc.on('will-prevent-unload', e => {
    const c = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Leave without saving', 'Stay'], defaultId: 1, cancelId: 1, title: 'JDK Forge', message: 'You have changes that are not saved to a file.', detail: 'Leave anyway? Forge keeps an autosave copy, but a saved file is safer.' });
    if (c === 0) e.preventDefault();
  });
  wc.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain && code !== -3) { log('load failed ' + code + ' ' + desc); fallBack('the page did not load (' + desc + ')'); } });
  wc.on('render-process-gone', (e, d) => {
    log('renderer gone: ' + d.reason); if (d.reason === 'clean-exit') return;
    if (updater.active.source === 'downloaded' && Date.now() - loadedAt < 60000) { fallBack('the window crashed right after it started'); return; }
    const r = dialog.showMessageBoxSync(win, { type: 'error', buttons: ['Reload', 'Close'], defaultId: 0, title: 'JDK Forge', message: 'The window stopped working.', detail: 'Reload brings it back. Your autosave copy is kept by the page.' });
    if (r === 0) loadPage(); else win.close();
  });
  wc.on('did-finish-load', () => { if (pendingOpen) { const f = pendingOpen; pendingOpen = null; openInPage(f); } wc.send('desk:state', updater.publicState()); });
  win.on('close', () => { try { settings.maximized = win.isMaximized(); if (!win.isMaximized() && !win.isFullScreen()) settings.bounds = win.getBounds(); saveSettings(); } catch (e) { void e; } });
  win.on('closed', () => { win = null; });
  loadPage();
}
// a downloaded page that will not start: set it aside and open the built-in one
function fallBack(why) {
  if (fallbackDone || updater.active.source !== 'downloaded') return; fallbackDone = true;
  const v = updater.active.version; updater.markBad(v); updater.activate(); log('fell back from ' + v + ': ' + why);
  dialog.showMessageBox(win, { type: 'warning', title: 'JDK Forge', message: 'Version ' + v + ' did not start, so the built-in version was opened instead.', detail: why + '\n\nThe other version is set aside; the next release will be fetched.' });
  loadPage();
}
function restartIntoNewest() { updater.activate(); fallbackDone = false; log('restart into ' + updater.active.version + ' (' + updater.active.source + ')'); if (win) loadPage(); return updater.publicState(); }

// ---- updates
function pushState(st) { if (win && !win.isDestroyed()) win.webContents.send('desk:state', st); }
function setAuto(on) { settings.auto = !!on; saveSettings(); scheduleChecks(); }
function scheduleChecks() {
  if (checkTimer) { clearInterval(checkTimer); checkTimer = null; }
  if (settings.auto === false) return;
  setTimeout(() => { if (settings.auto !== false) updater.check(); }, 25 * 1000).unref();
  checkTimer = setInterval(() => updater.check(), 4 * 3600 * 1000); checkTimer.unref();
}
function about() {
  const st = updater.publicState();
  dialog.showMessageBox(win, { type: 'info', title: 'About JDK Forge', message: 'JDK Forge desktop app', detail: 'Page version ' + st.current + (st.source === 'downloaded' ? ' (downloaded update)' : ' (came with the installer)') + '\nInstaller ' + app.getVersion() + ' on ' + process.platform
    + '\nElectron ' + process.versions.electron + '\n\nUpdates come from github.com/' + cfg().repo + ' (Releases). That check is the only thing this app sends over the internet. No licence check, no sign-in, nothing you model leaves this computer.' });
}
function buildMenu() {
  const mac = process.platform === 'darwin';
  const help = { label: 'Help', submenu: [
    { label: 'Check for a newer version', click: () => updater.check() },
    { label: 'Check automatically', type: 'checkbox', checked: settings.auto !== false, click: mi => setAuto(mi.checked) },
    { label: 'Go back to the built-in version', click: () => { updater.useBuiltIn(); restartIntoNewest(); } },
    { type: 'separator' },
    { label: 'Open the releases page', click: () => shell.openExternal(releasesUrl()) },
    { label: 'Show the folder with downloaded versions', click: () => { fs.mkdirSync(updater.dir, { recursive: true }); shell.openPath(updater.dir); } },
    { label: 'Show the log file', click: () => shell.showItemInFolder(logFile) },
    ...(mac ? [] : [{ type: 'separator' }, { label: 'About JDK Forge desktop', click: about }])] };
  // no accelerators except F11 and F12: Forge uses the keyboard itself (Ctrl+Z, Ctrl+C, Delete and so on)
  const view = { label: 'View', submenu: [
    { label: 'Full screen', accelerator: 'F11', click: () => { if (win) win.setFullScreen(!win.isFullScreen()); } },
    ...(mac ? [] : [{ label: 'Show or hide this menu bar', accelerator: 'F10', click: () => { if (win) win.setMenuBarVisibility(!win.isMenuBarVisible()); } }]),
    { label: 'Reload the page', click: () => { if (win) win.webContents.reload(); } },
    { label: 'Developer tools', accelerator: 'F12', click: () => { if (win) win.webContents.toggleDevTools(); } }] };
  const t = [];
  if (mac) {
    t.push({ label: app.name, submenu: [{ label: 'About JDK Forge desktop', click: about }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] });
    // text boxes need these on a Mac; undo and redo stay with Forge's own
    t.push({ label: 'Edit', submenu: [{ role: 'undo', registerAccelerator: false }, { role: 'redo', registerAccelerator: false }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] });
  } else t.push({ label: 'File', submenu: [{ label: 'Exit', click: () => app.quit() }] });
  t.push(view, help);
  Menu.setApplicationMenu(Menu.buildFromTemplate(t));
}

// ---- USB serial ports (Forge flashes boards over USB with Web Serial; Electron needs us to pick the port)
function hex(n) { return typeof n === 'number' ? n.toString(16).padStart(4, '0') : ''; }
function setupSession() {
  const ses = session.defaultSession, ours = o => typeof o === 'string' && (o === ORIGIN || o.startsWith(ORIGIN + '/'));
  ses.setPermissionRequestHandler((wc, perm, cb, d) => cb(ALLOWED_PERMS.has(perm) && ours(d && d.requestingUrl)));
  ses.setPermissionCheckHandler((wc, perm, origin, d) => ALLOWED_PERMS.has(perm) && (ours(origin) || ours(d && d.requestingUrl)));
  ses.setDevicePermissionHandler(d => d.deviceType === 'serial' && ours(d.origin));
  ses.on('select-serial-port', (event, ports, wc, callback) => {
    event.preventDefault();
    if (!ports.length) { dialog.showMessageBox(win, { type: 'info', title: 'JDK Forge', message: 'No USB serial device was found.', detail: 'Plug the board in with a data cable (not a charge-only cable), wait a few seconds, and try again.' }); callback(''); return; }
    if (ports.length === 1 && ports[0].vendorId) { callback(ports[0].portId); return; }
    const shown = ports.slice(0, 8), label = p => (p.displayName || p.portName || 'port') + ' (' + p.portName + (p.vendorId ? ', USB ' + hex(+p.vendorId) + ':' + hex(+p.productId) : '') + ')';
    dialog.showMessageBox(win, { type: 'question', title: 'Choose the USB port', message: 'Which port is your board on?', buttons: shown.map(label).concat(['Cancel']), cancelId: shown.length, noLink: true })
      .then(r => callback(r.response < shown.length ? shown[r.response].portId : '')).catch(() => callback(''));
  });
}

// ---- start
if (!app.requestSingleInstanceLock()) { app.quit(); } else {
  app.on('second-instance', (e, argv) => { if (!win) return; if (win.isMinimized()) win.restore(); win.focus(); const f = fileFromArgs(argv.slice(1)); if (f) openInPage(f); });
  app.on('open-file', (e, p) => { e.preventDefault(); if (ready && win) openInPage(p); else pendingOpen = p; });   // macOS
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    if (process.platform === 'win32') app.setAppUserModelId('com.jdkmanufacturing.forge');
    const ud = app.getPath('userData'); logFile = path.join(ud, 'forge-desktop.log'); settingsFile = path.join(ud, 'settings.json'); settings = readJson(settingsFile) || {};
    const bundled = readJson(path.join(__dirname, 'app', 'page.json')) || { version: '0.0.0' }, repo = cfg().repo;
    updater = new Updater({ dir: path.join(ud, 'pages'), bundled: { version: bundled.version, file: path.join(__dirname, 'app', 'index.html') }, shellApi: SHELL_API, repo,
      latestUrl: () => 'https://github.com/' + repo + '/releases/latest/download/latest.json', pageUrl: v => 'https://github.com/' + repo + '/releases/download/v' + v + '/index.html',
      fetch: (u, o) => (net && net.fetch ? net.fetch(u, o) : fetch(u, o)), log, shell: { version: app.getVersion(), api: SHELL_API, platform: process.platform } });
    if (process.argv.includes('--builtin')) updater.useBuiltIn();
    updater.prune(); log('start: page ' + updater.active.version + ' (' + updater.active.source + '), installer ' + app.getVersion());
    updater.on('state', pushState);
    protocol.handle(SCHEME, handleScheme); setupSession(); buildMenu();
    ipcMain.handle('desk:state', e => (trusted(e) ? updater.publicState() : null));
    ipcMain.handle('desk:check', async e => { if (!trusted(e)) return null; await updater.check(); return updater.publicState(); });
    ipcMain.handle('desk:restart', e => (trusted(e) ? restartIntoNewest() : null));
    ipcMain.handle('desk:builtin', e => { if (!trusted(e)) return null; updater.useBuiltIn(); return restartIntoNewest(); });
    ipcMain.handle('desk:releases', e => { if (trusted(e)) shell.openExternal(releasesUrl()); });
    pendingOpen = pendingOpen || fileFromArgs(process.argv.slice(app.isPackaged ? 1 : 2));
    ready = true; createWindow(); scheduleChecks();
  });
}

module.exports = { handleScheme, fileFromArgs, SHELL_API };
