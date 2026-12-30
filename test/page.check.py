#!/usr/bin/env python3
"""Runs the real Forge page in headless Chromium the way the desktop shell runs it: with a window.jdkDesktop object in place before the page starts, and a file handed over by the shell's own open-file snippet.
    python3 test/page.check.py [path to index.html]      (needs Python playwright; the build robot does not run this, it is for the workspace)
It cannot show that Electron behaves; it shows the page side of the hand-shake works against the real page.
"""
import http.server, json, os, subprocess, sys, threading, time
from playwright.sync_api import sync_playwright

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'page', 'index.html')
node = '/opt/node22/bin/node'
open_js = lambda token, name: subprocess.run([node, '-e', "console.log(require('%s/lib/openscript.js').openScript('http://127.0.0.1:%d', %s, %s))" % (root, PORT, json.dumps(token), json.dumps(name))], capture_output=True, text=True).stdout.strip()
files = {}

class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path in ('/', '/index.html'): b = open(page_path, 'rb').read(); ct = 'text/html; charset=utf-8'
        elif self.path.startswith('/__open/') and self.path[8:] in files: b = files[self.path[8:]]; ct = 'application/octet-stream'
        else: self.send_response(404); self.end_headers(); return
        self.send_response(200); self.send_header('content-type', ct); self.send_header('content-length', str(len(b))); self.end_headers(); self.wfile.write(b)

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); PORT = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()

FAKE = """
(() => {
  let subs = []; window.__calls = []; window.__state = { status: 'idle', current: '0', latest: null, lastCheck: null, source: 'built-in', shell: { version: '3.31.0', api: 1, platform: 'win32' } };
  window.__push = st => { window.__state = st; subs.forEach(f => f(st)); };
  window.jdkDesktop = { getState: () => Promise.resolve(window.__state), checkNow: () => { window.__calls.push('check'); return Promise.resolve(window.__state); }, restartNow: () => { window.__calls.push('restart'); return Promise.resolve(window.__state); },
    useBuiltIn: () => { window.__calls.push('builtin'); return Promise.resolve(window.__state); }, openReleases: () => { window.__calls.push('releases'); return Promise.resolve(); },
    onState: fn => { subs.push(fn); return () => { subs = subs.filter(x => x !== fn); }; } };
})();
"""
bad = []; errors = []
def check(c, msg):
    if not c: bad.append(msg)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 1366, 'height': 768}, accept_downloads=True); ctx.add_init_script(FAKE)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errors.append('console: ' + m.text))
    pg.goto('http://127.0.0.1:%d/index.html' % PORT); pg.wait_for_function("typeof importFiles === 'function' && typeof A !== 'undefined' && !!document.getElementById('modal')", timeout=60000); time.sleep(1.5)
    ver = pg.evaluate("FORGE_VERSION"); print('page version', ver)
    check(pg.evaluate("DESK.api !== null && typeof window.jdkDesktop.onState === 'function'"), 'the page did not pick up window.jdkDesktop at start')
    check(not pg.evaluate("!!document.getElementById('desk_upd')"), 'a bar showed with nothing to say')
    # an update arrives
    pg.evaluate("window.__push({ status: 'ready', latest: '99.0.0', notes: 'Test notes.', source: 'built-in', shell: window.__state.shell })"); time.sleep(.2)
    check(pg.evaluate("!!document.getElementById('desk_upd')"), 'no update bar')
    pg.screenshot(path='/tmp/desk_bar.png')
    pg.click('#desk_later'); check(not pg.evaluate("!!document.getElementById('desk_upd')"), 'Later did not close the bar')
    pg.evaluate("window.__push({ status: 'ready', latest: '99.0.0', source: 'built-in', shell: window.__state.shell })"); pg.click('#desk_go'); check(pg.evaluate("window.__calls").count('restart') == 1, 'Restart now did not reach the shell: %s' % pg.evaluate("window.__calls"))
    # the dialog
    pg.evaluate("installDialog()"); time.sleep(.2); txt = pg.evaluate("document.getElementById('mbox').innerText")
    check('JDK Forge desktop app' in txt and 'running JDK Forge as the desktop app' in txt, 'the install dialog does not show the desktop card'); check('Restart now' in txt, 'the dialog should offer Restart now while an update is ready')
    pg.screenshot(path='/tmp/desk_card.png'); pg.evaluate("closeModal()")
    # open a project file the way the shell does: save one from the page, then hand it back through the shell snippet
    pg.evaluate("A.mode = 'object'; A.groups = []; addPrim('cube'); act().name = 'Desk test cube'; refreshAll();")
    proj = pg.evaluate("projectText()").encode('utf8'); check(len(proj) > 100, 'could not make a project file to use as the test file')
    files['tok1'] = proj; pg.evaluate("A.objs = []; A.sel = new Set(); A.active = 0; refreshAll();")
    r = pg.evaluate(open_js('tok1', 'Desk test.forge')); check(r == 'ok', 'open snippet returned ' + str(r)); time.sleep(.8)
    names = pg.evaluate("A.objs.map(o => o.name)"); check('Desk test cube' in names, 'the project did not open: %s' % names)
    # an STL the same way
    stl = b'solid t\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 10 0 0\nvertex 0 10 0\nendloop\nendfacet\nfacet normal 0 0 -1\nouter loop\nvertex 0 0 -10\nvertex 0 10 -10\nvertex 10 0 -10\nendloop\nendfacet\nendsolid t\n'
    files['tok2'] = stl; n0 = pg.evaluate("A.objs.length"); r = pg.evaluate(open_js('tok2', 'wedge.stl')); time.sleep(.8); check(r == 'ok' and pg.evaluate("A.objs.length") == n0 + 1, 'the STL did not open: %s %s' % (r, pg.evaluate("A.objs.length")))
    # rename through the in-page box (no browser prompt)
    pg.evaluate("A.tab = 'scene'; buildRight(); refreshAll();"); time.sleep(.3); row = pg.query_selector('.obj[data-id] span')
    if row: row.dblclick(); time.sleep(.3); check(pg.evaluate("!!document.getElementById('at_in')"), 'double-click did not open the rename box'); pg.screenshot(path='/tmp/desk_rename.png'); pg.keyboard.press('Control+A'); pg.keyboard.type('Renamed by hand'); pg.keyboard.press('Enter'); time.sleep(.3); check('Renamed by hand' in pg.evaluate("A.objs.map(o => o.name)"), 'the rename did not stick')
    else: bad.append('no object row to double-click')
    # no prompt() anywhere in what the page would call on a double click
    check(pg.evaluate("window.prompt.toString().includes('native code')"), 'unexpected prompt override')
    b.close()
# the page itself must never need prompt: Electron throws on it
errs = [e for e in errors if 'favicon' not in e]
print('errors:', errs[:5]); print('FAIL: ' + '; '.join(bad) if bad else 'ok: the page picks up the shell, shows the update bar and card, opens a project and an STL from the shell snippet, and renames without prompt()')
sys.exit(1 if bad or errs else 0)
