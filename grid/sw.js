// Grid service worker: the instrument shell, its pinned data and visited map
// tiles work offline. Live publisher APIs are never answered from cache, so an
// offline Grid shows sources as unavailable rather than presenting old values
// as current. The relay snapshots (grid-live, every ten minutes; grid-daily, once a day) carry their own
// generation time and may be cached.
// It also shows Grid's background alerts (Web Push from the grid-alerts edge function)
// and opens Grid at the county a notification is about.
const VERSION = 'grid-2026-12-31-witness-1';
const PREFS = 'grid-prefs';
const ALERTS_URL = 'https://gpkjvihkyectnenvnbng.supabase.co/functions/v1/grid-alerts';
// The City project's public anon key: it names the project and grants only public access.
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdwa2p2aWhreWVjdG5lbnZuYm5nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUxNzYwOTYsImV4cCI6MjEwMDc1MjA5Nn0.WLsj1N9akCxpNVAIPj43fO9InCTHRuNz1WTPDNyuOVM';
const SHELL = [
  './', 'index.html', 'grid.css', 'app.js', 'manifest.webmanifest', 'door.js', 'geographia-overlay.js',
  'live/radar.js', 'live/multimodal.js', 'radar/index.html', 'map/map.js', 'map/fly.js', 'live/sources.js', 'live/pulse.js', 'live/alerts.js', 'live/water.js', 'live/datacenters.js', 'live/counties.js', 'live/enf.js', 'live/enf-worklet.js', 'ui/charts.js', 'ui/panels.js', 'ui/pages.js', 'ui/stale.js',
  'engine/prng.js', 'engine/linalg.js', 'engine/monitor.js', 'engine/rational.js', 'engine/certificate.js', 'engine/e47.js', 'engine/worker.js', 'engine/pins.js',
  'lib/maplibre/maplibre-gl.mjs', 'lib/maplibre/maplibre-gl-worker.mjs', 'lib/maplibre/maplibre-gl.css',
  'data/topology-ieee14.json', 'data/topology-ieee118.json', 'data/certificate-ieee14.json', 'data/certificate-ieee118.json',
  'data/cm2-survey-ieee14.json', 'data/cm2-survey-ieee118.json', 'data/reference-acceptance.json',
  'global-data.js', 'data/global/manifest.json', 'data/global/capacity-manifest.json',
  'data/plants-us.json', 'data/us-states.json', 'data/us-counties-10m.json', 'data/ba-meta.json', 'data/county-power.json', 'data/datacenter-reference.json',
  'fonts/newsreader-latin-400-normal.woff2', 'fonts/newsreader-latin-400-italic.woff2', 'fonts/newsreader-latin-500-normal.woff2', 'fonts/newsreader-latin-500-italic.woff2',
  'fonts/ibm-plex-sans-latin-400-normal.woff2', 'fonts/ibm-plex-sans-latin-500-normal.woff2', 'fonts/ibm-plex-sans-latin-600-normal.woff2',
  'fonts/ibm-plex-sans-greek-400-normal.woff2', 'fonts/ibm-plex-sans-greek-500-normal.woff2',
  'fonts/ibm-plex-mono-latin-400-normal.woff2', 'fonts/ibm-plex-mono-latin-500-normal.woff2', 'fonts/ibm-plex-mono-latin-600-normal.woff2',
  'fonts/dejavu-sans-mono-math.woff2', 'cover-grid.jpg', 'icons/grid.svg', 'icons/grid-192.png', 'icons/grid-512.png', 'icons/badge-96.png',
];
const TILE_HOSTS = ['server.arcgisonline.com', 's3.amazonaws.com', 'gibs.earthdata.nasa.gov', 'demotiles.maplibre.org'];
const TILE_CACHE = 'grid-tiles-v2', TILE_LIMIT = 1200;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.allSettled(SHELL.map((path) => c.add(new Request(path, {cache:'reload'}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (/^grid-\d{4}-/.test(k) && k !== VERSION) || (k.startsWith('grid-tiles-') && k !== TILE_CACHE)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Map tiles: a stored tile answers at once; otherwise the network does, tried twice. The store is a convenience and
// never a gate: if it is slow, full or broken, the tile still comes from the network. Counting the store is slow on
// phones, so it is trimmed once per 200 new tiles instead of after each one.
const STORE_WAIT = 250;
let added = 0, trimming = false;
async function trimTiles() {
  if (trimming) return; trimming = true;
  try { const c = await caches.open(TILE_CACHE), keys = await c.keys(); for (const k of keys.slice(0, Math.max(0, keys.length - TILE_LIMIT))) await c.delete(k); }
  catch { /* storage unavailable */ } finally { trimming = false; }
}
const after = (ms, v) => new Promise((ok) => setTimeout(() => ok(v), ms));
// Read the store, but never wait on it for long, and never let it fail the page.
const look = (name, req, opts, ms = 1500) => Promise.race([caches.open(name).then((c) => c.match(req, opts)).catch(() => null), after(ms, null)]);
const keep = async (name, key, r) => { try { await (await caches.open(name)).put(key, r); return true; } catch { return false; /* storage full or unavailable */ } };
const later = (e, p) => { if (e.waitUntil) e.waitUntil(p); };
async function keepTile(req, r) { if (await keep(TILE_CACHE, req, r) && ++added % 200 === 0) await trimTiles(); }
// Grid's own files. Code and pages: the network first, but a stored copy answers if the network fails, sends an error,
// or has said nothing for six seconds. Data and fonts: the stored copy at once, refreshed behind it.
async function shell(e) {
  const req = e.request, path = new URL(req.url).pathname, opts = { ignoreSearch: true };
  const stored = look(VERSION, req, opts);
  const net = fetch(req).then((r) => { if (r.ok) later(e, keep(VERSION, req, r.clone())); return r; }).catch(() => null);
  if (req.mode === 'navigate' || /\.(?:m?js|html|css)$/.test(path)) {
    const first = await Promise.race([net, after(6000, 'slow')]);
    if (first && first !== 'slow' && first.ok) return first;
    return (await stored) || (first === 'slow' ? await net : first) || Response.error();
  }
  return (await stored) || (await net) || Response.error();
}
// The relay's snapshots carry their own time, so the last good one may stand in when the network fails or answers with
// an error. An error is never stored over it.
async function snapshot(e, key) {
  const net = fetch(e.request).then((r) => { if (r.ok) later(e, keep(VERSION, key, r.clone())); return r; }).catch(() => null);
  const r = await Promise.race([net, after(10000, null)]);
  if (r && r.ok) return r;
  return (await look(VERSION, key)) || r || (await net) || Response.error();
}
async function tile(e) {
  const stored = caches.open(TILE_CACHE).then((c) => c.match(e.request)).catch(() => null);
  const hit = await Promise.race([stored, new Promise((ok) => setTimeout(ok, STORE_WAIT))]);
  if (hit) return hit;
  let r;
  try { r = await fetch(e.request.clone()); if (r.status >= 500) throw new Error('HTTP ' + r.status); }
  catch (err) {
    if (e.request.signal && e.request.signal.aborted) throw err;
    await new Promise((ok) => setTimeout(ok, 700));
    try { r = await fetch(e.request.clone()); } catch (again) { const late = await Promise.race([stored, new Promise((ok) => setTimeout(ok, 1500))]); if (late) return late; throw again; }
  }
  if (r.ok) e.waitUntil(keepTile(e.request, r.clone()));
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Global electricity shards: network first, so a data update is never hidden behind an old copy. When the network is
  // unreachable the last copy answers with x-grid-from-cache, and global-data.js labels it "cached copy".
  if (url.origin === self.location.origin && url.pathname.includes('/grid/data/global/')) {
    e.respondWith(fetch(req).then((r) => { if (r.ok) later(e, keep(VERSION, req, r.clone())); return r; })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (!hit) return Response.error();
        const h = new Headers(hit.headers); h.set('x-grid-from-cache', '1');
        return new Response(hit.body, { status: hit.status, statusText: hit.statusText, headers: h });
      }));
    return;
  }
  if (url.origin === self.location.origin && url.pathname.includes('/grid/')) { e.respondWith(shell(e)); return; }
  if (TILE_HOSTS.includes(url.hostname)) { e.respondWith(tile(e)); return; }
  if (url.hostname === 'raw.githubusercontent.com' && (url.pathname.includes('/grid-live/') || url.pathname.includes('/grid-daily/'))) {
    e.respondWith(snapshot(e, url.origin + url.pathname));
  }
});

// ----------------------------------------------------------------- alerts
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  const urgent = d.kind === 'outage' || d.kind === 'weather';
  e.waitUntil(self.registration.showNotification(d.title || 'Grid', {
    body: d.body || '', tag: d.tag || 'grid', renotify: true, requireInteraction: urgent,
    icon: 'icons/grid-192.png', badge: 'icons/badge-96.png', timestamp: d.ts || Date.now(),
    vibrate: urgent ? [240, 120, 240, 120, 480] : [120],
    data: { url: d.url || self.registration.scope },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((c) => c.url.startsWith(self.registration.scope));
    if (w) { await w.focus(); w.postMessage({ type: 'grid-open', url }); return; }
    await self.clients.openWindow(url);
  })());
});

// When the browser rotates a push subscription, carry the same counties and choices over to the new one.
self.addEventListener('pushsubscriptionchange', (e) => {
  e.waitUntil((async () => {
    const prefs = await caches.open(PREFS).then((c) => c.match('alerts.json')).then((r) => (r ? r.json() : null)).catch(() => null);
    if (!prefs || !prefs.on || !prefs.places || !prefs.places.length) return;
    const call = (op, body) => fetch(`${ALERTS_URL}?op=${op}`, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${ANON}`, apikey: ANON, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }).then((r) => r.json());
    let sub = e.newSubscription;
    if (!sub) {
      let key = e.oldSubscription && e.oldSubscription.options && e.oldSubscription.options.applicationServerKey;
      if (!key) { const t = (await call('key')).publicKey.replace(/-/g, '+').replace(/_/g, '/'); key = Uint8Array.from(atob(t + '==='.slice((t.length + 3) % 4)), (c) => c.charCodeAt(0)); }
      sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    }
    if (e.oldSubscription && e.oldSubscription.endpoint !== sub.endpoint) await call('unsubscribe', { endpoint: e.oldSubscription.endpoint }).catch(() => {});
    await call('subscribe', { subscription: sub.toJSON(), places: prefs.places, minOut: prefs.minOut, weather: prefs.weather, restore: prefs.restore });
  })().catch(() => {}));
});
