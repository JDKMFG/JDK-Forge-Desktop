'use strict';
// Page updates for the JDK Forge desktop app.
//
// The desktop app is a small shell (Electron) around ONE web page, index.html. The page is the part that changes with every Forge release,
// so the shell updates the page by itself and leaves the shell alone:
//   1. latest.json is read from the project's newest GitHub Release (version, sha256, size, and the shell API the page needs).
//   2. If that version is newer than the page now in use, index.html of that release is downloaded, and checked three ways:
//      the byte count and the sha256 must match latest.json, and the page must say it is JDK Forge of that very version.
//   3. It is kept in <user data>/pages/<version>/ and used from the NEXT start, or when the person presses Restart now.
// The page that came with the installer ("built-in") is never touched, so there is always a version to go back to.
// This file uses only Node's own modules, so it is tested without Electron (see test/updater.test.js).

const fs = require('fs'), path = require('path'), crypto = require('crypto'), { EventEmitter } = require('events');

const VER = /^(\d+)\.(\d+)\.(\d+)$/;
function parseVer(v) { const m = VER.exec(String(v)); return m ? [+m[1], +m[2], +m[3]] : null; }
function cmp(a, b) { const x = parseVer(a), y = parseVer(b); if (!x || !y) throw new Error('bad version ' + a + ' / ' + b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; }
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
function sha256Buf(b) { return crypto.createHash('sha256').update(b).digest('hex'); }
function rmrf(p) { try { fs.rmSync(p, { recursive: true, force: true }); } catch (e) { void e; } }

class Updater extends EventEmitter {
  // o.dir        folder for downloaded pages (created when needed)
  // o.bundled    { version, file }  the page inside the installer
  // o.shellApi   integer: what this shell can do (a page may need a newer one)
  // o.latestUrl  () => url of latest.json        o.pageUrl (version) => url of that version's index.html
  // o.fetch      fetch function (Electron's net.fetch in the app; a stub or the global one in tests)
  constructor(o) {
    super();
    this.dir = o.dir; this.bundled = { version: o.bundled.version, file: o.bundled.file, source: 'built-in' };
    this.shellApi = o.shellApi || 1; this.latestUrl = o.latestUrl; this.pageUrl = o.pageUrl; this.shell = o.shell || {}; this.repo = o.repo || '';
    this.fetch = o.fetch || globalThis.fetch; this.log = o.log || (() => { }); this.now = o.now || (() => new Date());
    this.stallMs = o.stallMs || 30000; this.maxBytes = o.maxBytes || 80 * 1024 * 1024; this.keep = o.keep || 2;
    this.st = { status: 'idle', latest: null, notes: '', error: '', lastCheck: null, progress: 0 }; this.busy = null;
    this.active = this.choose();
  }

  // ---- what is on disk
  badList() { const b = readJson(path.join(this.dir, 'bad.json')); return Array.isArray(b) ? b.filter(v => parseVer(v)) : []; }
  downloaded(ver) {
    const d = path.join(this.dir, ver), meta = readJson(path.join(d, 'meta.json')), f = path.join(d, 'index.html');
    try {
      if (!meta || meta.version !== ver || !VER.test(ver)) return null;
      const buf = fs.readFileSync(f); if (buf.length !== meta.size || sha256Buf(buf) !== meta.sha256) return null;
      return { version: ver, file: f, source: 'downloaded' };
    } catch (e) { return null; }
  }
  listDownloaded() { let names = []; try { names = fs.readdirSync(this.dir); } catch (e) { return []; } return names.filter(n => VER.test(n)).sort(cmp).reverse(); }
  // the best page that can be used: the newest of the built-in page and the checked downloads that were not set aside
  choose() {
    let best = this.bundled; const bad = new Set(this.badList());
    for (const v of this.listDownloaded()) { if (bad.has(v) || cmp(v, best.version) <= 0) continue; const d = this.downloaded(v); if (d) { best = d; break; } }
    return best;
  }
  // used by Restart now and at start: pick again (a download may have finished since)
  activate() { this.active = this.choose(); return this.active; }
  markBad(ver) { const b = new Set(this.badList()); b.add(ver); fs.mkdirSync(this.dir, { recursive: true }); fs.writeFileSync(path.join(this.dir, 'bad.json'), JSON.stringify([...b])); }
  // "go back to the built-in version": every download that is newer is set aside (a still newer release will be fetched again later)
  useBuiltIn() { for (const v of this.listDownloaded()) this.markBad(v); this.activate(); this.set({ status: 'idle', latest: null, notes: '', error: '', progress: 0 }); return this.active; }
  prune() {
    let names = []; try { names = fs.readdirSync(this.dir); } catch (e) { return; }
    for (const n of names) if (/\.part$/.test(n)) rmrf(path.join(this.dir, n));
    const vs = this.listDownloaded(), keep = new Set(vs.slice(0, this.keep)); if (this.active.source === 'downloaded') keep.add(this.active.version);
    for (const v of vs) if (!keep.has(v)) rmrf(path.join(this.dir, v));
  }

  // ---- state
  set(p) { Object.assign(this.st, p); this.emit('state', this.publicState()); }
  publicState() { return Object.assign({}, this.st, { current: this.active.version, source: this.active.source, shell: this.shell, repo: this.repo }); }

  // ---- the check
  check() { if (!this.busy) this.busy = this._check().finally(() => { this.busy = null; }); return this.busy; }
  async _check() {
    const when = () => this.now().toISOString();
    this.set({ status: 'checking', error: '', progress: 0 });
    try {
      const meta = this.validateLatest(await this.getJson(this.latestUrl())), cur = this.active.version;
      if (cmp(meta.version, cur) <= 0) { this.set({ status: 'uptodate', latest: meta.version, notes: '', lastCheck: when() }); return; }
      if (this.badList().includes(meta.version)) { this.set({ status: 'uptodate', latest: meta.version, notes: 'Version ' + meta.version + ' was set aside; the next release will be fetched.', lastCheck: when() }); return; }
      if (meta.minShellApi > this.shellApi) { this.set({ status: 'needs-app', latest: meta.version, notes: meta.notes, lastCheck: when() }); return; }
      if (!this.downloaded(meta.version)) { this.set({ status: 'downloading', latest: meta.version, notes: meta.notes, progress: 0 }); await this.download(meta); }
      this.prune(); this.set({ status: 'ready', latest: meta.version, notes: meta.notes, progress: 1, lastCheck: when() });
    } catch (e) {
      this.log('update check failed: ' + (e && e.message)); rmrf(path.join(this.dir, 'incoming.part'));
      this.set({ status: 'error', error: String((e && e.message) || e).slice(0, 200), lastCheck: when() });
    }
  }
  validateLatest(j) {
    if (!j || typeof j !== 'object') throw new Error('latest.json is not an object');
    if (!parseVer(j.version)) throw new Error('latest.json has no valid version');
    if (!/^[0-9a-f]{64}$/.test(String(j.sha256 || ''))) throw new Error('latest.json has no valid sha256');
    if (!Number.isInteger(j.size) || j.size < 200000 || j.size > this.maxBytes) throw new Error('latest.json has an unlikely size');
    const need = j.minShellApi === undefined ? 1 : j.minShellApi; if (!Number.isInteger(need) || need < 1) throw new Error('latest.json has a bad minShellApi');
    return { version: j.version, sha256: j.sha256, size: j.size, minShellApi: need, notes: typeof j.notes === 'string' ? j.notes.slice(0, 300) : '' };
  }
  async request(url) {
    const ac = new AbortController(); let t = setTimeout(() => ac.abort(), this.stallMs); const poke = () => { clearTimeout(t); t = setTimeout(() => ac.abort(), this.stallMs); };
    const done = () => clearTimeout(t);
    let res; try { res = await this.fetch(url, { signal: ac.signal, cache: 'no-store', headers: { accept: '*/*' } }); } catch (e) { done(); throw new Error(e && e.name === 'AbortError' ? 'the server did not answer in time' : 'could not reach the server (' + ((e && (e.cause && e.cause.code || e.message)) || 'network') + ')'); }
    if (!res.ok) { done(); throw new Error('the server answered ' + res.status); }
    return { res, poke, done };
  }
  async getJson(url) { const { res, done } = await this.request(url); try { const txt = await res.text(); if (txt.length > 100000) throw new Error('latest.json is too big'); return JSON.parse(txt); } catch (e) { throw new Error('latest.json could not be read: ' + e.message); } finally { done(); } }
  async download(meta) {
    fs.mkdirSync(this.dir, { recursive: true }); const part = path.join(this.dir, 'incoming.part'); rmrf(part);
    const { res, poke, done } = await this.request(this.pageUrl(meta.version)); const chunks = []; let n = 0;
    try {
      const rd = res.body.getReader();
      for (;;) { const { done: fin, value } = await rd.read(); if (fin) break; const b = Buffer.from(value); n += b.length; if (n > meta.size) { try { rd.cancel(); } catch (e) { void e; } throw new Error('the page is bigger than latest.json says'); } chunks.push(b); poke(); this.set({ progress: n / meta.size }); }
    } catch (e) { throw (e && e.name === 'AbortError') ? new Error('the download stalled') : e; } finally { done(); }
    if (n !== meta.size) throw new Error('the page is ' + n + ' bytes, latest.json says ' + meta.size);
    const buf = Buffer.concat(chunks); if (sha256Buf(buf) !== meta.sha256) throw new Error('the page does not match its checksum');
    const head = buf.toString('utf8');
    if (!/<title>JDK Forge/.test(head) || !head.includes("var FORGE_VERSION = '" + meta.version + "'")) throw new Error('the page is not JDK Forge ' + meta.version);
    fs.writeFileSync(part, buf); const final = path.join(this.dir, meta.version); rmrf(final); fs.mkdirSync(final, { recursive: true });
    fs.renameSync(part, path.join(final, 'index.html')); fs.writeFileSync(path.join(final, 'meta.json'), JSON.stringify({ version: meta.version, sha256: meta.sha256, size: meta.size, downloaded: this.now().toISOString() }));
    this.log('downloaded ' + meta.version);
  }
}

module.exports = { Updater, cmp, parseVer, readJson, sha256Buf };
