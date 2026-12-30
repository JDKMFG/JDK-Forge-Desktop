'use strict';
// Tests for lib/updater.js against a local fake "GitHub": node test/updater.test.js
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), assert = require('assert');
const { Updater, cmp } = require('../lib/updater');

const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const page = v => Buffer.from('<!DOCTYPE html><html><head><title>JDK Forge</title></head><body><script>var FORGE_VERSION = \'' + v + '\';' + '/* '.padEnd(250000, 'x') + ' */</script></body></html>');
let pass = 0, fail = 0; const tests = [];
const test = (n, f) => tests.push([n, f]);

async function withServer(fn) {
  const state = { latest: null, pages: {}, hits: [], failLatest: 0, slow: 0, truncate: false };
  const srv = http.createServer((req, res) => {
    state.hits.push(req.url);
    if (req.url === '/latest.json') { if (state.failLatest) { res.writeHead(state.failLatest); return res.end(); } res.writeHead(200); return res.end(typeof state.latest === 'string' ? state.latest : JSON.stringify(state.latest)); }
    const m = /^\/v\/(\d+\.\d+\.\d+)\/index\.html$/.exec(req.url);
    if (m && state.pages[m[1]]) { const b = state.pages[m[1]]; res.writeHead(200, { 'content-length': state.truncate ? b.length : b.length }); if (state.truncate) { res.write(b.subarray(0, b.length >> 1)); return res.destroy(); } if (state.slow) { res.write(b.subarray(0, 1000)); return; } return res.end(b); }
    res.writeHead(404); res.end();
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  try { await fn(state, base); } finally { await new Promise(r => srv.close(r)); }
}
function mk(base, tmp, over) {
  const bundled = path.join(tmp, 'bundled.html'); if (!fs.existsSync(bundled)) fs.writeFileSync(bundled, page('3.30.0'));
  return new Updater(Object.assign({ dir: path.join(tmp, 'pages'), bundled: { version: '3.30.0', file: bundled }, shellApi: 1, latestUrl: () => base + '/latest.json', pageUrl: v => base + '/v/' + v + '/index.html', stallMs: 800, shell: { version: '9.9.9', api: 1, platform: 'test' } }, over || {}));
}
const tmpdir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'forge-upd-'));
const publish = (st, v, extra) => { const b = page(v); st.pages[v] = b; st.latest = Object.assign({ version: v, sha256: sha(b), size: b.length, minShellApi: 1, notes: 'Notes for ' + v }, extra || {}); return b; };

test('version order is numeric, not alphabetical', () => { assert.strictEqual(cmp('3.9.0', '3.10.0'), -1); assert.strictEqual(cmp('4.0.0', '3.99.99'), 1); assert.strictEqual(cmp('3.30.0', '3.30.0'), 0); assert.throws(() => cmp('3.30', '3.30.0')); });

test('nothing downloaded: the built-in page is used and a check that finds the same version says up to date', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); assert.strictEqual(u.active.source, 'built-in'); publish(st, '3.30.0');
  await u.check(); const s = u.publicState(); assert.strictEqual(s.status, 'uptodate'); assert.strictEqual(s.current, '3.30.0'); assert.ok(s.lastCheck); assert.strictEqual(s.shell.platform, 'test'); assert.deepStrictEqual(st.hits, ['/latest.json']);
}));

test('a newer release is downloaded, checked, reported as ready, and used after activate() and after a restart', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t), seen = []; u.on('state', s => seen.push(s.status + (s.status === 'downloading' ? ':' + s.progress.toFixed(1) : ''))); publish(st, '3.31.0');
  await u.check(); const s = u.publicState(); assert.strictEqual(s.status, 'ready'); assert.strictEqual(s.latest, '3.31.0'); assert.strictEqual(s.notes, 'Notes for 3.31.0'); assert.strictEqual(s.current, '3.30.0', 'the running page does not change by itself');
  assert.ok(seen.includes('checking') && seen.some(x => x.startsWith('downloading')) && seen[seen.length - 1] === 'ready', seen.join());
  assert.ok(fs.existsSync(path.join(t, 'pages', '3.31.0', 'index.html')) && fs.existsSync(path.join(t, 'pages', '3.31.0', 'meta.json'))); assert.ok(!fs.existsSync(path.join(t, 'pages', 'incoming.part')));
  u.activate(); assert.strictEqual(u.publicState().current, '3.31.0'); assert.strictEqual(u.publicState().source, 'downloaded');
  const u2 = mk(base, t); assert.strictEqual(u2.active.version, '3.31.0', 'a restart picks the downloaded page');
  await u2.check(); assert.strictEqual(u2.publicState().status, 'uptodate'); assert.strictEqual(st.hits.filter(h => /index\.html/.test(h)).length, 1, 'no second download');
}));

test('a checksum that does not match is refused and nothing is kept', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.31.0'); st.latest.sha256 = 'a'.repeat(64);
  await u.check(); assert.strictEqual(u.publicState().status, 'error'); assert.match(u.publicState().error, /checksum/); assert.ok(!fs.existsSync(path.join(t, 'pages', '3.31.0'))); assert.strictEqual(u.activate().version, '3.30.0');
}));

test('a page that is not JDK Forge of that version is refused even if the checksum matches', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t), wrong = page('3.29.0'); st.pages['3.31.0'] = wrong; st.latest = { version: '3.31.0', sha256: sha(wrong), size: wrong.length, minShellApi: 1 };
  await u.check(); assert.strictEqual(u.publicState().status, 'error'); assert.match(u.publicState().error, /not JDK Forge 3\.31\.0/);
  const junk = Buffer.alloc(300000, 'a'); st.pages['3.31.0'] = junk; st.latest = { version: '3.31.0', sha256: sha(junk), size: junk.length, minShellApi: 1 }; await u.check(); assert.match(u.publicState().error, /not JDK Forge/);
}));

test('a page bigger or smaller than latest.json says is refused', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); const b = publish(st, '3.31.0'); st.latest.size = b.length - 10; await u.check(); assert.match(u.publicState().error, /bigger/);
  st.latest.size = b.length + 10; await u.check(); assert.match(u.publicState().error, /bytes/); assert.ok(!fs.existsSync(path.join(t, 'pages', '3.31.0')));
}));

test('a connection that is cut half way leaves nothing behind, and the next check works', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.31.0'); st.truncate = true; await u.check(); assert.strictEqual(u.publicState().status, 'error'); assert.ok(!fs.existsSync(path.join(t, 'pages', '3.31.0')));
  st.truncate = false; await u.check(); assert.strictEqual(u.publicState().status, 'ready');
}));

test('a download that stalls gives up', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t, { stallMs: 400 }); publish(st, '3.31.0'); st.slow = 1; await u.check(); assert.strictEqual(u.publicState().status, 'error'); assert.match(u.publicState().error, /stalled|did not answer/);
}));

test('a page that needs a newer shell is announced, not downloaded', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.40.0', { minShellApi: 2 }); await u.check(); const s = u.publicState(); assert.strictEqual(s.status, 'needs-app'); assert.strictEqual(s.latest, '3.40.0'); assert.ok(!st.hits.some(h => /index\.html/.test(h)));
}));

test('the server being down, a 404 and nonsense in latest.json are errors that do not break the app', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); st.failLatest = 404; await u.check(); assert.match(u.publicState().error, /404/);
  st.failLatest = 0; st.latest = '{ not json'; await u.check(); assert.match(u.publicState().error, /could not be read/);
  for (const bad of [{ version: '3.31', sha256: 'a'.repeat(64), size: 300000 }, { version: '3.31.0', sha256: 'zz', size: 300000 }, { version: '3.31.0', sha256: 'a'.repeat(64), size: 5 }, { version: '3.31.0', sha256: 'a'.repeat(64), size: 300000, minShellApi: 'x' }, []]) { st.latest = bad; await u.check(); assert.strictEqual(u.publicState().status, 'error', JSON.stringify(bad)); }
  assert.strictEqual(u.activate().version, '3.30.0');
  const down = mk('http://127.0.0.1:9', t); await down.check(); assert.strictEqual(down.publicState().status, 'error'); assert.match(down.publicState().error, /could not reach/);
}));

test('a downloaded page that was changed on disk is not used', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.31.0'); await u.check(); assert.strictEqual(mk(base, t).active.version, '3.31.0');
  fs.appendFileSync(path.join(t, 'pages', '3.31.0', 'index.html'), 'x'); assert.strictEqual(mk(base, t).active.version, '3.30.0', 'size changed');
  const b = fs.readFileSync(path.join(t, 'pages', '3.31.0', 'index.html')); b[b.length - 1] = 0x79; fs.writeFileSync(path.join(t, 'pages', '3.31.0', 'index.html'), b); assert.strictEqual(mk(base, t).active.version, '3.30.0');
  fs.rmSync(path.join(t, 'pages', '3.31.0', 'meta.json')); assert.strictEqual(mk(base, t).active.version, '3.30.0', 'no meta');
}));

test('a page older than the built-in one is ignored (a reinstall brings a newer built-in page)', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.30.5'); await u.check(); assert.strictEqual(mk(base, t).active.version, '3.30.5');
  const newer = mk(base, t, { bundled: { version: '3.31.0', file: path.join(t, 'bundled.html') } }); assert.strictEqual(newer.active.source, 'built-in'); assert.strictEqual(newer.active.version, '3.31.0');
}));

test('going back to the built-in page sets the newer downloads aside, and a still newer release is fetched again', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.31.0'); await u.check(); u.activate(); assert.strictEqual(u.active.version, '3.31.0');
  u.useBuiltIn(); assert.strictEqual(u.active.version, '3.30.0'); assert.strictEqual(u.publicState().status, 'idle'); assert.strictEqual(mk(base, t).active.version, '3.30.0');
  await u.check(); assert.strictEqual(u.publicState().status, 'uptodate'); assert.match(u.publicState().notes, /set aside/); assert.strictEqual(st.hits.filter(h => /index\.html/.test(h)).length, 1);
  publish(st, '3.32.0'); await u.check(); assert.strictEqual(u.publicState().status, 'ready'); u.activate(); assert.strictEqual(u.active.version, '3.32.0');
}));

test('markBad (a page that would not start) falls back to the next best page', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.31.0'); await u.check(); publish(st, '3.32.0'); await u.check(); u.activate(); assert.strictEqual(u.active.version, '3.32.0');
  u.markBad('3.32.0'); assert.strictEqual(u.activate().version, '3.31.0'); u.markBad('3.31.0'); assert.strictEqual(u.activate().version, '3.30.0');
}));

test('only the newest two downloads are kept, plus the one in use', () => withServer(async (st, base) => {
  const t = tmpdir(); let u = mk(base, t); for (const v of ['3.31.0', '3.32.0', '3.33.0']) { publish(st, v); await u.check(); }
  assert.deepStrictEqual(fs.readdirSync(path.join(t, 'pages')).filter(n => /^\d/.test(n)).sort(), ['3.32.0', '3.33.0']);
  u = mk(base, t); u.markBad('3.33.0'); u.activate(); assert.strictEqual(u.active.version, '3.32.0'); publish(st, '3.34.0'); await u.check(); assert.ok(fs.existsSync(path.join(t, 'pages', '3.32.0')), 'the page in use stays');
}));

test('two checks at once share one run', () => withServer(async (st, base) => {
  const t = tmpdir(), u = mk(base, t); publish(st, '3.31.0'); const a = u.check(), b = u.check(); assert.strictEqual(a, b); await a; assert.strictEqual(st.hits.filter(h => h === '/latest.json').length, 1);
}));

(async () => {
  for (const [n, f] of tests) { try { await f(); pass++; console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
  console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
