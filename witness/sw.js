// The newest page when online, the last good copy when the internet is down.
const CACHE = 'power-land-witness-v1';
const FILES = ['./', 'index.html', 'app.js', 'texas-pair.json', 'manifest.webmanifest', 'icon-192.png', 'proof/AgentGuard.txt', ...['hum', 'power', 'kinship', 'seal', 'land', 'foresight', 'disturbance', 'quantum-safe', 'mldsa-vendor', 'tap-worklet', 'receipt-signer', 'merkle'].map((f) => `core/${f}.js`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('power-land-witness-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  // A dead network can hang instead of failing, so the saved copy is used after 4 seconds.
  e.respondWith(new Promise((ok) => { let done = false; const give = (r) => { if (r && !done) { done = true; ok(r); } }; const t = setTimeout(() => saved().then(give), 4000);
    fetch(e.request).then((r) => { clearTimeout(t); if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); give(r); } else saved().then((s) => give(s || r)); }).catch(() => { clearTimeout(t); saved().then((s) => give(s || Response.error())); }); }));
});
