'use strict';
// Runs main.js against a stand-in for Electron and checks what it asks Electron to do: node test/main.smoke.js
// It cannot show that Electron itself is happy (that is what the first real build is for), but it catches wrong names, missing pieces, and logic slips.
const Module = require('module'), path = require('path'), fs = require('fs'), os = require('os'), assert = require('assert'), crypto = require('crypto'), { EventEmitter } = require('events');
const root = path.join(__dirname, '..');
if (!fs.existsSync(path.join(root, 'app', 'page.json'))) require('child_process').execFileSync(process.execPath, [path.join(root, 'scripts', 'prepare.js')], { stdio: 'inherit' });
const bundledPage = fs.readFileSync(path.join(root, 'app', 'index.html')), bundledVer = JSON.parse(fs.readFileSync(path.join(root, 'app', 'page.json'), 'utf8')).version;

function makeElectron(ud, argv, platform) {
  const calls = { schemes: null, handlers: {}, ipc: {}, ses: {}, sesOn: {}, windows: [], menu: null, opened: [], dialogs: [], errors: [], sync: 1, appOn: {} };
  class WC extends EventEmitter { constructor() { super(); this.sent = []; this.js = []; this.prevented = 0; } send(c, d) { this.sent.push([c, d]); } setWindowOpenHandler(f) { this.open = f; } async executeJavaScript(s) { this.js.push(s); return 'ok'; } toggleDevTools() { } reload() { } }
  class BW extends EventEmitter {
    constructor(o) { super(); this.opts = o; this.webContents = new WC(); this.urls = []; calls.windows.push(this); } loadURL(u) { this.urls.push(u); return Promise.resolve(); } show() { } focus() { } restore() { } isMinimized() { return false; } isDestroyed() { return false; }
    isMaximized() { return false; } isVisible() { return true; } setMenuBarVisibility(v) { this.menuHidden = !v; } isMenuBarVisible() { return !this.menuHidden; } isFullScreen() { return false; } getBounds() { return { x: 10, y: 10, width: 1400, height: 900 }; } maximize() { } setFullScreen() { } close() { }
  }
  const app = { isPackaged: true, name: 'JDK Forge', requestSingleInstanceLock: () => true, on: (e, f) => { calls.appOn[e] = f; }, whenReady: () => Promise.resolve(), getPath: () => ud, getVersion: () => '3.31.0', quit() { }, setAppUserModelId() { } };
  const electron = {
    app, BrowserWindow: BW, net: {}, screen: { getAllDisplays: () => [{ workArea: { x: 0, y: 0, width: 1920, height: 1080 } }] },
    Menu: { buildFromTemplate: t => t, setApplicationMenu: m => { calls.menu = m; } },
    protocol: { registerSchemesAsPrivileged: s => { calls.schemes = s; }, handle: (s, f) => { calls.handlers[s] = f; } },
    session: { defaultSession: { setPermissionRequestHandler: f => { calls.ses.req = f; }, setPermissionCheckHandler: f => { calls.ses.chk = f; }, setDevicePermissionHandler: f => { calls.ses.dev = f; }, on: (e, f) => { calls.sesOn[e] = f; } } },
    ipcMain: { handle: (c, f) => { calls.ipc[c] = f; } },
    dialog: { showMessageBox: async (w, o) => { calls.dialogs.push(o); return { response: calls.pick === undefined ? 0 : calls.pick }; }, showMessageBoxSync: () => calls.sync, showErrorBox: (t, m) => calls.errors.push(m) },
    shell: { openExternal: u => calls.opened.push(u), openPath: () => { }, showItemInFolder: () => { } }
  };
  return { electron, calls, argv, platform };
}
async function load(opts) {
  opts = opts || {}; const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'forge-ud-')); if (opts.setup) opts.setup(ud);
  const E = makeElectron(ud, opts.argv || ['JDK Forge.exe'], opts.platform || 'win32'), origLoad = Module._load, oldArgv = process.argv, oldPlat = Object.getOwnPropertyDescriptor(process, 'platform');
  Module._load = function (req, parent, isMain) { return req === 'electron' ? E.electron : origLoad.call(this, req, parent, isMain); };
  process.argv = E.argv; Object.defineProperty(process, 'platform', { value: E.platform });
  for (const k of Object.keys(require.cache)) if (k.startsWith(root) && !k.includes('node_modules')) delete require.cache[k];
  try { const m = require(path.join(root, 'main.js')); await new Promise(r => setTimeout(r, 30)); return Object.assign(E, { ud, mod: m }); }
  finally { Module._load = origLoad; process.argv = oldArgv; Object.defineProperty(process, 'platform', oldPlat); }
}
const get = (E, p) => E.calls.handlers.jdkforge({ url: 'jdkforge://app' + p });
const trustedEv = { senderFrame: { url: 'jdkforge://app/index.html' } }, evilEv = { senderFrame: { url: 'https://evil.example/' } };
let pass = 0, fail = 0; const tests = [];
const test = (n, f) => tests.push([n, f]);

test('the scheme is registered as a standard, secure one, and the window is locked down', async () => {
  const E = await load(); const s = E.calls.schemes[0]; assert.strictEqual(s.scheme, 'jdkforge'); assert.ok(s.privileges.standard && s.privileges.secure && s.privileges.supportFetchAPI);
  const w = E.calls.windows[0], p = w.opts.webPreferences; assert.ok(w && p.contextIsolation === true && p.sandbox === true && p.nodeIntegration === false); assert.ok(fs.existsSync(p.preload)); assert.strictEqual(w.urls[0], 'jdkforge://app/index.html'); assert.ok(!w.opts.autoHideMenuBar && w.menuHidden, 'the menu bar is hidden, not auto-hiding (Alt is Forge\'s orbit key)');
});
test('the page is served from the built-in copy; anything else, including the optional databases, is a 404', async () => {
  const E = await load(), r = await get(E, '/index.html'); assert.strictEqual(r.status, 200); assert.match(r.headers.get('content-type'), /text\/html/); assert.ok(Buffer.from(await r.arrayBuffer()).equals(bundledPage));
  assert.strictEqual((await get(E, '/')).status, 200); for (const p of ['/np/index.json', '/__open/nothing', '/../main.js', '/%2e%2e/main.js']) assert.strictEqual((await get(E, p)).status, 404, p);
  assert.strictEqual((await E.calls.handlers.jdkforge({ url: 'jdkforge://evil/index.html' })).status, 404);
});
test('a downloaded newer page is used at start, and a page that fails to load is set aside for the built-in one', async () => {
  const newer = Buffer.from(bundledPage.toString('utf8').replace("var FORGE_VERSION = '" + bundledVer + "'", "var FORGE_VERSION = '99.0.0'"));
  const E = await load({ setup: ud => { const d = path.join(ud, 'pages', '99.0.0'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), newer); fs.writeFileSync(path.join(d, 'meta.json'), JSON.stringify({ version: '99.0.0', sha256: crypto.createHash('sha256').update(newer).digest('hex'), size: newer.length })); } });
  assert.ok(Buffer.from(await (await get(E, '/index.html')).arrayBuffer()).equals(newer), 'serves the downloaded page');
  const w = E.calls.windows[0]; w.webContents.emit('did-fail-load', {}, -105, 'NAME_NOT_RESOLVED', 'jdkforge://app/index.html', true); await new Promise(r => setTimeout(r, 20));
  assert.ok(Buffer.from(await (await get(E, '/index.html')).arrayBuffer()).equals(bundledPage), 'back to the built-in page'); assert.strictEqual(w.urls.length, 2); assert.ok(E.calls.dialogs.length === 1);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(E.ud, 'pages', 'bad.json'), 'utf8')), ['99.0.0']);
});
test('the --builtin flag starts on the built-in page', async () => {
  const newer = Buffer.from(bundledPage.toString('utf8').replace("var FORGE_VERSION = '" + bundledVer + "'", "var FORGE_VERSION = '99.0.0'"));
  const E = await load({ argv: ['JDK Forge.exe', '--builtin'], setup: ud => { const d = path.join(ud, 'pages', '99.0.0'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), newer); fs.writeFileSync(path.join(d, 'meta.json'), JSON.stringify({ version: '99.0.0', sha256: crypto.createHash('sha256').update(newer).digest('hex'), size: newer.length })); } });
  assert.ok(Buffer.from(await (await get(E, '/index.html')).arrayBuffer()).equals(bundledPage));
});
test('the page can only reach the shell through the five commands, and only from our own address', async () => {
  const E = await load(); assert.deepStrictEqual(Object.keys(E.calls.ipc).sort(), ['desk:builtin', 'desk:check', 'desk:releases', 'desk:restart', 'desk:state']);
  for (const c of Object.keys(E.calls.ipc)) assert.strictEqual(await E.calls.ipc[c](evilEv), c === 'desk:releases' ? undefined : null, c);
  const st = await E.calls.ipc['desk:state'](trustedEv); assert.strictEqual(st.current, bundledVer); assert.strictEqual(st.source, 'built-in'); assert.strictEqual(st.shell.api, 1); assert.strictEqual(E.calls.opened.length, 0);
  await E.calls.ipc['desk:releases'](trustedEv); assert.match(E.calls.opened[0], /^https:\/\/github\.com\/.+\/releases\/latest$/);
  const w = E.calls.windows[0], n = w.urls.length; await E.calls.ipc['desk:restart'](trustedEv); assert.strictEqual(w.urls.length, n + 1);
});
test('links open in the browser, only if they are web links; the window never leaves the app', async () => {
  const E = await load(), wc = E.calls.windows[0].webContents; let prevented = 0; const ev = { preventDefault: () => prevented++ };
  wc.emit('will-navigate', ev, 'jdkforge://app/index.html'); assert.strictEqual(prevented, 0); wc.emit('will-navigate', ev, 'https://example.com/x'); assert.strictEqual(prevented, 1); assert.deepStrictEqual(E.calls.opened, ['https://example.com/x']);
  wc.emit('will-navigate', ev, 'file:///etc/passwd'); wc.emit('will-navigate', ev, 'javascript:alert(1)'); assert.strictEqual(prevented, 3); assert.strictEqual(E.calls.opened.length, 1);
  assert.deepStrictEqual(wc.open({ url: 'https://example.com/y' }), { action: 'deny' }); assert.strictEqual(E.calls.opened.length, 2); wc.open({ url: 'file:///c:/x' }); assert.strictEqual(E.calls.opened.length, 2);
});
test('closing with unsaved changes asks; Leave goes ahead, Stay does not', async () => {
  const E = await load(), wc = E.calls.windows[0].webContents; let p = 0; E.calls.sync = 0; wc.emit('will-prevent-unload', { preventDefault: () => p++ }); assert.strictEqual(p, 1); E.calls.sync = 1; wc.emit('will-prevent-unload', { preventDefault: () => p++ }); assert.strictEqual(p, 1);
});
test('USB serial ports: none says so, one USB port is taken, several are offered, Cancel gives nothing', async () => {
  const E = await load(), f = E.calls.sesOn['select-serial-port']; const run = ports => new Promise(res => { f({ preventDefault() { } }, ports, null, res); });
  assert.strictEqual(await run([]), ''); assert.match(E.calls.dialogs.pop().message, /No USB serial device/);
  assert.strictEqual(await run([{ portId: 'p1', portName: 'COM3', vendorId: '12346', productId: '4097' }]), 'p1'); assert.strictEqual(E.calls.dialogs.length, 0);
  E.calls.pick = 1; assert.strictEqual(await run([{ portId: 'p1', portName: 'COM3', vendorId: '12346' }, { portId: 'p2', portName: 'COM4', displayName: 'Silicon Labs CP210x' }]), 'p2'); const d = E.calls.dialogs.pop(); assert.strictEqual(d.buttons.length, 3); assert.match(d.buttons[1], /CP210x/);
  E.calls.pick = 2; assert.strictEqual(await run([{ portId: 'p1', portName: 'COM3' }, { portId: 'p2', portName: 'COM4' }]), ''); E.calls.pick = 0; assert.strictEqual(await run([{ portId: 'p9', portName: 'COM9' }]), 'p9', 'one port with no USB id is still asked about, and the first button picks it'); assert.strictEqual(E.calls.dialogs.length, 2);
});
test('permissions: serial, clipboard and full screen for the app only; nothing else', async () => {
  const E = await load(), q = (perm, url) => new Promise(r => E.calls.ses.req({}, perm, r, { requestingUrl: url }));
  assert.strictEqual(await q('serial', 'jdkforge://app/index.html'), true); assert.strictEqual(await q('clipboard-sanitized-write', 'jdkforge://app/'), true); assert.strictEqual(await q('media', 'jdkforge://app/index.html'), false); assert.strictEqual(await q('serial', 'https://evil.example/'), false); assert.strictEqual(await q('geolocation', 'jdkforge://app/'), false);
  assert.strictEqual(E.calls.ses.chk({}, 'serial', 'jdkforge://app', {}), true); assert.strictEqual(E.calls.ses.chk({}, 'serial', 'https://x.example', {}), false); assert.strictEqual(E.calls.ses.dev({ deviceType: 'serial', origin: 'jdkforge://app' }), true); assert.strictEqual(E.calls.ses.dev({ deviceType: 'hid', origin: 'jdkforge://app' }), false);
});
test('a file double-clicked at start, or sent to a running copy, is handed to the page once', async () => {
  const f = path.join(os.tmpdir(), 'bracket-' + process.pid + '.forge'); fs.writeFileSync(f, '{"hello":1}'); const stl = path.join(os.tmpdir(), 'part-' + process.pid + '.stl'); fs.writeFileSync(stl, 'solid x');
  try {
    const E = await load({ argv: ['JDK Forge.exe', f] }), wc = E.calls.windows[0].webContents; wc.emit('did-finish-load'); await new Promise(r => setTimeout(r, 30));
    assert.strictEqual(wc.js.length, 1, 'opened at start'); const t = /__open\/([0-9a-f]+)/.exec(wc.js[0])[1], r1 = await get(E, '/__open/' + t); assert.strictEqual(r1.status, 200); assert.strictEqual(Buffer.from(await r1.arrayBuffer()).toString(), '{"hello":1}'); assert.strictEqual((await get(E, '/__open/' + t)).status, 404, 'one use only');
    assert.ok(wc.js[0].includes(JSON.stringify(path.basename(f))) && !wc.js[0].includes(os.tmpdir().replace(/\\/g, '/')), 'the page gets the file name, not the folder');
    E.calls.appOn['second-instance']({}, ['JDK Forge.exe', stl]); await new Promise(r => setTimeout(r, 30)); assert.strictEqual(wc.js.length, 2, 'a second launch hands its file to the first window');
    E.calls.appOn['second-instance']({}, ['JDK Forge.exe', '--flag', path.join(os.tmpdir(), 'nope.exe')]); await new Promise(r => setTimeout(r, 30)); assert.strictEqual(wc.js.length, 2, 'not a project or model: ignored');
    assert.strictEqual(E.mod.fileFromArgs(['x.txt', '--y']), null);
  } finally { fs.rmSync(f, { force: true }); fs.rmSync(stl, { force: true }); }
});
test('the menu: Windows and Linux have File, View, Help with no shortcuts but F10, F11 and F12; a Mac gets the app and Edit menus', async () => {
  for (const platform of ['win32', 'linux', 'darwin']) {
    const E = await load({ platform }), labels = E.calls.menu.map(m => m.label); const acc = [];
    (function walk(items) { for (const i of items) { if (i.accelerator) acc.push(i.accelerator); if (i.submenu) walk(i.submenu); } })(E.calls.menu);
    assert.ok(labels.includes('View') && labels.includes('Help'), platform + ' ' + labels); assert.deepStrictEqual(acc.sort(), platform === 'darwin' ? ['F11', 'F12'] : ['F10', 'F11', 'F12'], platform);
    const help = E.calls.menu.find(m => m.label === 'Help').submenu; assert.ok(help.some(i => i.label === 'Check for a newer version') && help.some(i => i.type === 'checkbox'));
    if (platform === 'darwin') { assert.ok(labels.includes('Edit') && labels[0] === 'JDK Forge'); const ed = E.calls.menu.find(m => m.label === 'Edit').submenu.filter(i => i.role === 'undo' || i.role === 'redo'); assert.ok(ed.length === 2 && ed.every(i => i.registerAccelerator === false)); } else assert.ok(labels.includes('File'));
  }
});
test('the automatic check can be switched off from the menu and the choice is kept', async () => {
  const E = await load(), help = E.calls.menu.find(m => m.label === 'Help').submenu, box = help.find(i => i.type === 'checkbox'); assert.strictEqual(box.checked, true); box.click({ checked: false });
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(E.ud, 'settings.json'), 'utf8')).auto, false);
});

(async () => {
  for (const [n, f] of tests) { try { await f(); pass++; console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + (e && e.stack || e).toString().split('\n').slice(0, 4).join('\n     ')); } }
  console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
