// Tests for the stale-feed banner, the global-data "cached copy" flag and the service worker's offline fallback.
// Run: node --test tools/grid/test_grid_stale_cache.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const grid = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'grid');
const { failedState, isStale, staleBanner, staleWrapOpen, hhmmZ } = await import(join(grid, 'ui', 'stale.js'));
const P = await import(join(grid, 'ui', 'panels.js'));

// ------------------------------------------------------------------ stale feed state
test('a failed poll keeps the last reading and dates the first failure of the run', () => {
  const good = { data: { frequency: 60.01 }, at: new Date(0), hist: [{ t: 1, f: 60 }] };
  const t1 = Date.UTC(2026, 11, 13, 14, 32);
  const one = failedState(good, new Error('HTTP 502'), t1);
  assert.deepEqual(one.data, good.data);
  assert.deepEqual(one.hist, good.hist);
  assert.equal(one.error, 'HTTP 502');
  assert.equal(one.errorSince, t1);
  const two = failedState(one, new Error('timeout'), t1 + 600000);
  assert.equal(two.error, 'timeout');
  assert.equal(two.errorSince, t1, 'a second failure does not move the start');
  const recovered = { data: { frequency: 60 }, at: new Date() }; // what a successful poll assigns
  assert.equal(isStale(recovered), false);
  const again = failedState(recovered, 'boom', t1 + 1e6);
  assert.equal(again.errorSince, t1 + 1e6, 'a new run after recovery starts again');
});

test('no reading means no banner, a reading with an error means one', () => {
  assert.equal(staleBanner(undefined), '');
  assert.equal(staleBanner({ data: { a: 1 } }), '');
  assert.equal(staleBanner({ error: 'x', errorSince: 1 }), '', 'nothing on screen to be stale');
  const b = staleBanner({ data: {}, error: '<b>bad</b>', errorSince: Date.UTC(2026, 11, 13, 14, 32) }, P.esc);
  assert.match(b, /Last reading — feed unavailable since 14:32Z/);
  assert.match(b, /&lt;b&gt;bad&lt;\/b&gt;/, 'the error text is escaped');
  assert.equal(hhmmZ(Date.UTC(2026, 0, 2, 3, 4)), '03:04Z');
  assert.match(staleWrapOpen({ data: {}, error: 'x' }), /feed-stale/);
  assert.doesNotMatch(staleWrapOpen({ data: {} }), /feed-stale/);
});

const el = () => ({ innerHTML: '', querySelector: () => null });
const enf = { running: false };

test('the Texas frequency panel shows the banner and dims the values only while the feed is down', () => {
  const data = { frequency: 60.012, timeError: 1.5, inertia: 320000, demand: 60000, wind: 10000, solar: 8000, updated: '2026-12-13T14:30:00Z' };
  const live = el();
  P.renderFrequency(live, { ercot: { data, hist: [] } }, enf);
  assert.doesNotMatch(live.innerHTML, /stale-banner|feed-stale/);
  assert.match(live.innerHTML, /60\.012/);
  const down = el();
  P.renderFrequency(down, { ercot: { data, hist: [], error: 'HTTP 503', errorSince: Date.UTC(2026, 11, 13, 14, 32) } }, enf);
  assert.match(down.innerHTML, /Last reading — feed unavailable since 14:32Z/);
  assert.match(down.innerHTML, /feed-wrap feed-stale/);
  assert.match(down.innerHTML, /60\.012/, 'the last reading is still shown');
  const never = el();
  P.renderFrequency(never, { ercot: { error: 'HTTP 503', errorSince: 1 } }, enf);
  assert.match(never.innerHTML, /ERCOT feed unavailable/);
  assert.doesNotMatch(never.innerHTML, /stale-banner/);
});

test('the outage panel shows the banner and dims the values only while the feed is down', () => {
  const data = { customers: 12345, nCounties: 2, nUtilities: 3, feeds: 160, fetched: '2026-12-13T14:30:00Z', events: 9, counties: [] };
  const ok = el();
  P.renderOutages(ok, { outages: { data } }, new Map(), null, {});
  assert.doesNotMatch(ok.innerHTML, /stale-banner|feed-stale/);
  const down = el();
  P.renderOutages(down, { outages: { data, error: 'timeout', errorSince: Date.UTC(2026, 11, 13, 14, 33) } }, new Map(), null, {});
  assert.match(down.innerHTML, /Last reading — feed unavailable since 14:33Z/);
  assert.match(down.innerHTML, /feed-wrap feed-stale/);
  assert.match(down.innerHTML, /id="out-fit"/, 'controls stay outside the dimmed block');
  assert.ok(down.innerHTML.indexOf('</div>\n    <div class="legend"><button class="link-btn" id="out-fit"') > 0);
});

// ------------------------------------------------------------------ global-data.js: fromCache
function loadGlobalData({ fetchImpl, cacheStore }) {
  const calls = { fetch: 0, put: [] };
  const sandbox = {
    URL, Error, Promise, JSON, Array, Object, Map,
    document: { currentScript: { src: 'https://x.test/grid/global-data.js' }, readyState: 'loading', addEventListener() {} },
    window: {},
    caches: { open: async () => ({ put: async (u, res) => { calls.put.push(u); cacheStore.set(u, await res.text()); }, match: async (u) => (cacheStore.has(u) ? new Response(cacheStore.get(u)) : undefined) }) },
    fetch: (...a) => { calls.fetch++; return fetchImpl(...a); },
  };
  vm.runInNewContext(readFileSync(join(grid, 'global-data.js'), 'utf8'), sandbox);
  return { api: sandbox.window.KKPGlobalElectricity, calls };
}
const json = (o, headers = {}) => new Response(JSON.stringify(o), { status: 200, headers });

test('global-data: a fresh read is flagged fromCache:false, stored, and remembered for the session', async () => {
  const store = new Map();
  const { api, calls } = loadGlobalData({ cacheStore: store, fetchImpl: async () => json({ countries: [{ code: 'AAA' }] }) });
  const fresh = await api.manifest();
  assert.equal(fresh.fromCache, false);
  assert.equal(api.cachedNote(fresh), '');
  assert.equal(calls.put.length, 1);
  assert.equal((await api.manifest()).fromCache, false, 'fresh answers are remembered for the session');
  assert.equal(calls.fetch, 1);
});

test('global-data: offline, the stored copy answers flagged cached and is not remembered, so the network is retried', async () => {
  const store = new Map([['https://x.test/grid/data/global/manifest.json', JSON.stringify({ countries: [{ code: 'AAA' }] })]]);
  let online = false;
  const { api, calls } = loadGlobalData({ cacheStore: store, fetchImpl: async () => { if (!online) throw new Error('offline'); return json({ countries: [{ code: 'BBB' }] }); } });
  const stale = await api.manifest();
  assert.equal(stale.fromCache, true);
  assert.equal(stale.countries[0].code, 'AAA');
  assert.match(api.cachedNote(stale), /cached copy/);
  online = true;
  const fresh = await api.manifest();
  assert.equal(calls.fetch, 2, 'the cached answer was not memoized');
  assert.equal(fresh.fromCache, false);
  assert.equal(fresh.countries[0].code, 'BBB');
});

test('global-data: nothing cached and offline is an error, not a silent empty answer', async () => {
  const { api } = loadGlobalData({ cacheStore: new Map(), fetchImpl: async () => { throw new Error('offline'); } });
  await assert.rejects(() => api.manifest(), /offline/);
});

test('global-data: an answer the service worker marked x-grid-from-cache is flagged and not written over the stored copy', async () => {
  const store = new Map();
  const { api, calls } = loadGlobalData({ cacheStore: store, fetchImpl: async () => json({ countries: [] }, { 'x-grid-from-cache': '1' }) });
  const m = await api.manifest();
  assert.equal(m.fromCache, true);
  assert.equal(calls.put.length, 0);
  assert.match(api.cachedNote(null, m), /cached copy/);
});

// ------------------------------------------------------------------ sw.js
function loadSw() {
  const handlers = {};
  const cacheStore = new Map();
  const sandbox = {
    URL, Request, Response, Headers, Promise, Error, JSON, Array, Object, Map, Set, Date, Math, Number, String, console, setTimeout,
    self: { location: { origin: 'https://x.test' }, addEventListener: (t, f) => { handlers[t] = f; }, registration: {}, clients: {} },
    caches: { open: async () => ({ put: async (req, res) => { cacheStore.set(req.url || req, res); }, match: async () => undefined, add: async () => {}, keys: async () => [] }), match: async (req) => cacheStore.get(req.url || req), keys: async () => [], delete: async () => true },
    fetch: async () => { throw new Error('offline'); },
  };
  vm.runInNewContext(readFileSync(join(grid, 'sw.js'), 'utf8'), sandbox);
  return { handlers, sandbox, cacheStore };
}
const dispatchFetch = (sw, url) => new Promise((resolve) => { let out; sw.handlers.fetch({ request: new Request(url), respondWith: (p) => { out = p; } }); resolve(out); }).then((p) => p);

test('sw.js: the shell precaches global-data.js, its manifests and the stale helper, under a new cache version', () => {
  const src = readFileSync(join(grid, 'sw.js'), 'utf8');
  for (const f of ['global-data.js', 'data/global/manifest.json', 'data/global/capacity-manifest.json', 'ui/stale.js']) assert.ok(src.includes("'" + f + "'"), f);
  assert.doesNotMatch(src, /grid-2026-11-29-layout-restore-3/);
  assert.match(src, /const VERSION = 'grid-\d{4}-\d{2}-\d{2}-[a-z0-9-]+';/);
});

test('sw.js: a global shard is fetched network first; offline it is served from the stored copy with x-grid-from-cache', async () => {
  const sw = loadSw();
  const url = 'https://x.test/grid/data/global/countries/BWA.json';
  // online: network answer, stored, no marker
  sw.sandbox.fetch = async () => json({ code: 'BWA', rows: [] });
  let res = await (await dispatchFetch(sw, url));
  assert.equal(res.headers.get('x-grid-from-cache'), null);
  await new Promise((r) => setTimeout(r, 5));
  // offline: the stored copy answers, marked
  sw.sandbox.fetch = async () => { throw new Error('offline'); };
  res = await (await dispatchFetch(sw, url));
  assert.equal(res.headers.get('x-grid-from-cache'), '1');
  assert.equal((await res.json()).code, 'BWA');
  // never stored and offline: an error, not a made-up answer
  const empty = loadSw();
  const r2 = await (await dispatchFetch(empty, 'https://x.test/grid/data/global/countries/ZZZ.json'));
  assert.equal(r2.type, 'error');
});
