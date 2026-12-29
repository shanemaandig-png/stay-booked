// Lets the app open without internet. Always tries for the newest version first.
const CACHE = 'stay-booked-1';
const FILES = ['./', 'index.html', 'styles.css', 'config.js', 'scene.js', 'statement.js', 'app.js', 'jspdf.js', 'manifest.webmanifest', 'Fraunces-600.woff2', 'NunitoSans-400.woff2', 'NunitoSans-600.woff2', 'NunitoSans-700.woff2', 'Fraunces-600.ttf', 'NunitoSans-400.ttf', 'NunitoSans-700.ttf', 'icon-192.png', 'icon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('stay-booked-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = () => c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    const slow = new Promise(ok => setTimeout(ok, 3000)).then(old);
    try { return (await Promise.race([net, slow])) || (await net); } catch (x) { return (await old()) || (e.request.mode === 'navigate' ? c.match('index.html') : Response.error()); }
  })());
});
