// JDK Forge offline copy and updater. Version 3.32.0, page hash ea9371c1ce (this line changes with every release, which is how browsers notice a new version).
// The app is one page. Every visit is answered from the copy saved when this version was installed, so it opens at once and works with no internet.
// A new release arrives as a new sw.js: the browser installs it in the background and waits; the page shows "A new version is ready" and restarts only when you press the button.
const VERSION = '3.32.0', HASH = 'ea9371c1ce', C = 'jdk-forge-' + VERSION + '-' + HASH, DATA = 'jdk-forge-data';
const SHELL = ['index.html', 'manifest.json', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('jdk-forge-') && k !== C && k !== DATA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(caches.open(C).then(c => c.match('index.html')).then(m => m || fetch(r))); return; }
  // data files that sit next to the page (for example the optional np/ databases): saved the first time they are read, so they work offline afterwards
  const isData = /\/np\//.test(u.pathname);
  e.respondWith(caches.open(C).then(c => c.match(r)).then(m => m || (isData ? caches.open(DATA).then(d => d.match(r).then(x => x || fetch(r).then(res => { if (res.ok) d.put(r, res.clone()); return res; }))) : fetch(r))));
});
