// Data centers, and electricity and water county by county.
//
//   Where the data centers are: OpenStreetMap features tagged telecom=data_center or building=data_center,
//   read by Grid's daily relay from the Overpass API (grid-daily branch), or from Overpass directly in this
//   browser when no snapshot is reachable. The same compact form comes out of both paths (compactOverpass
//   here, compact() in tools/grid/daily.py), so one parser handles them.
//
//   Electricity by county: NREL's 2016–2023 county loads and each county's share of the balancing authority
//   that serves it (grid/data/county-power.json, built by tools/grid/build_county_power.py). This hour's
//   estimate multiplies those shares by each authority's EIA-930 demand.
//
//   Water by county: USGS county water withdrawals for 2015 (the last national county compilation), read by
//   the daily relay from ScienceBase and refused unless its national total reproduces USGS's 322 Bgal/d.
//
//   Data-center electricity and water by county: EPRI's 2023 data-center electricity for each state,
//   apportioned to counties by their share of the state's mapped data-center footprint; water from LBNL's
//   national on-site water intensity. Both are models and are always shown as such.
//
// Pure functions are exported for tools/grid/test_grid_datacenters.mjs.

export const DAILY_URL = 'https://raw.githubusercontent.com/nicholaskouns-create/Identity/grid-daily/';
export const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
export const DC_QUERY = '[out:json][timeout:240][maxsize:536870912];area["ISO3166-1"="US"][admin_level=2]->.us;(nwr["telecom"="data_center"](area.us);nwr["building"="data_center"](area.us););out geom qt;';
export const KEEP_TAGS = ['name', 'alt_name', 'operator', 'owner', 'brand', 'telecom', 'building', 'building:levels', 'height', 'landuse', 'start_date', 'addr:housenumber', 'addr:street', 'addr:city', 'addr:state', 'addr:postcode', 'website', 'wikidata'];
export const M2_PER_FT2 = 0.09290304;
export const L_PER_GAL = 3.785411784;

// ------------------------------------------------------------------ OpenStreetMap → compact form
// Nodes keep their position; ways their coordinates; relations the coordinates of their outer member ways.
export function compactOverpass(j) {
  if (!j || typeof j !== 'object' || !Array.isArray(j.elements)) throw new Error('Overpass: unexpected response');
  const keep = (t) => { const o = {}; for (const k of KEEP_TAGS) if (t && t[k] != null && String(t[k]).trim() !== '') o[k] = String(t[k]); return o; };
  const pt = (p) => [p.lon, p.lat];
  const ok = (p) => p && Number.isFinite(p.lon) && Number.isFinite(p.lat);
  const elements = [];
  for (const e of j.elements) {
    if (!e || !Number.isFinite(e.id)) continue;
    const tags = keep(e.tags);
    if (e.type === 'node' && ok(e)) elements.push({ t: 'n', id: e.id, tags, p: pt(e) });
    else if (e.type === 'way' && Array.isArray(e.geometry)) { const g = e.geometry.filter(ok).map(pt); if (g.length >= 2) elements.push({ t: 'w', id: e.id, tags, g }); }
    else if (e.type === 'relation' && Array.isArray(e.members)) {
      const m = e.members.filter((x) => x && x.type === 'way' && (x.role === 'outer' || x.role === '') && Array.isArray(x.geometry)).map((x) => x.geometry.filter(ok).map(pt)).filter((g) => g.length >= 2);
      if (m.length) elements.push({ t: 'r', id: e.id, tags, m });
    }
  }
  return { schema: 'KKP-GRID-DC-1.0', osm_base: (j.osm3s && j.osm3s.timestamp_osm_base) || null, elements };
}

// ------------------------------------------------------------------ geometry on a small patch of the sphere
const R = 6371008.8, D2R = Math.PI / 180;
const closed = (g) => g.length >= 4 && g[0][0] === g[g.length - 1][0] && g[0][1] === g[g.length - 1][1];
// Area in m² and centroid of one ring, projected equirectangularly about its own mean latitude (buildings
// and campuses are small enough that the error is well under one percent).
export function ringStats(ring) {
  let lat0 = 0; for (const p of ring) lat0 += p[1]; lat0 /= ring.length;
  const kx = R * D2R * Math.cos(lat0 * D2R), ky = R * D2R, lon0 = ring[0][0];
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = (ring[i][0] - lon0) * kx, yi = ring[i][1] * ky, xj = (ring[j][0] - lon0) * kx, yj = ring[j][1] * ky;
    const c = xj * yi - xi * yj; a += c; cx += (xj + xi) * c; cy += (yj + yi) * c;
  }
  a /= 2;
  if (Math.abs(a) < 1e-9) { let x = 0, y = 0; for (const p of ring) { x += p[0]; y += p[1]; } return { area: 0, c: [x / ring.length, y / ring.length] }; }
  return { area: Math.abs(a), c: [lon0 + cx / (6 * a) / kx, cy / (6 * a) / ky] };
}
export function pointInRing(pt, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi)) c = !c;
  }
  return c;
}
const bboxOf = (rings) => { let x0 = 180, y0 = 90, x1 = -180, y1 = -90; for (const r of rings) for (const [x, y] of r) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };

// ------------------------------------------------------------------ sites
// Kind: a node is a point; a closed way or a relation is a building when it carries any building tag and a
// campus otherwise. A feature whose centre lies inside a larger mapped data center (a building inside its
// campus, a marker inside its building) is counted with that one, so nothing is counted twice.
export const sites = (compact) => siteIndex(compact).top;
// top: the sites; host: every feature's id → the id of the site it is counted with (itself when on top).
export function siteIndex(compact) {
  const els = (compact && Array.isArray(compact.elements)) ? compact.elements : [];
  const all = [];
  for (const e of els) {
    const tags = e.tags || {};
    let rings = null, c = null, area = 0;
    if (e.t === 'n' && Array.isArray(e.p)) c = e.p;
    else if (e.t === 'w' && Array.isArray(e.g)) {
      if (closed(e.g)) { rings = [e.g]; const s = ringStats(e.g); area = s.area; c = s.c; } else { const s = ringStats(e.g); c = s.c; }
    } else if (e.t === 'r' && Array.isArray(e.m)) {
      rings = e.m.filter(closed);
      if (rings.length) { let ax = 0, ay = 0; for (const r of rings) { const s = ringStats(r); area += s.area; ax += s.c[0] * s.area; ay += s.c[1] * s.area; } c = area > 0 ? [ax / area, ay / area] : ringStats(rings[0]).c; }
      else { rings = null; const b = bboxOf(e.m); c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }
    }
    if (!c || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) continue;
    const kind = e.t === 'n' ? 'point' : rings && rings.length ? (tags.building ? 'building' : 'campus') : 'point';
    all.push({ id: e.t + e.id, osm: osmPath(e.t + e.id), kind, tags, name: tags.name || '', operator: tags.operator || tags.owner || tags.brand || '', addr: addrOf(tags), city: tags['addr:city'] || '', start: tags.start_date || '',
      lon: c[0], lat: c[1], area, rings, bbox: rings ? bboxOf(rings) : null, parts: 0, bldg: kind === 'building' ? area : 0, within: null, fips: null });
  }
  // Smallest larger polygon holding each feature's centre.
  const polys = all.filter((s) => s.rings && s.area > 0).sort((a, b) => a.area - b.area);
  for (const s of all) {
    for (const p of polys) {
      if (p === s || p.area <= s.area) continue;
      const b = p.bbox; if (s.lon < b[0] || s.lon > b[2] || s.lat < b[1] || s.lat > b[3]) continue;
      if (p.rings.some((r) => pointInRing([s.lon, s.lat], r))) { s.within = p.id; break; }
    }
  }
  const byId = new Map(all.map((s) => [s.id, s]));
  const top = (s) => { let t = s, guard = 0; while (t.within && guard++ < 8) t = byId.get(t.within); return t; };
  const host = new Map();
  for (const s of all) {
    if (!s.within) { host.set(s.id, s.id); continue; }
    const t = top(s); t.parts += 1; host.set(s.id, t.id);
    if (s.kind === 'building' && t.kind === 'campus') t.bldg += s.area;
    if (!t.name && s.name) t.name = s.name;
    if (!t.operator && s.operator) t.operator = s.operator;
  }
  return { top: all.filter((s) => !s.within), host };
}

export const osmPath = (id) => `${{ n: 'node', w: 'way', r: 'relation' }[String(id)[0]] || 'way'}/${String(id).slice(1)}`;
export const addrOf = (t) => [[t?.['addr:housenumber'], t?.['addr:street']].filter(Boolean).join(' '), t?.['addr:city'], t?.['addr:state']].filter(Boolean).join(', ');

// The sites alone, for the national map: what the relay publishes as datacenter-sites.json (tools/grid/dc_sites.mjs
// runs lightSites on the day's snapshot), so a phone reads a few hundred kilobytes instead of every outline.
export const LIGHT_FIELDS = ['id', 'kind', 'lon', 'lat', 'area_m2', 'buildings_m2', 'parts', 'name', 'operator', 'address', 'city', 'start_date'];
// What the relay says about each Census division it read (tools/grid/daily.py): fresh, kept from an earlier day, or missing.
export const REGION_FIELDS = ['id', 'name', 'states', 'ok', 'carried', 'missing', 'features', 'osm_base', 'read_utc'];
export function lightSites(compact) {
  const { top } = siteIndex(compact);
  const r5 = (x) => Math.round(x * 1e5) / 1e5;
  const regions = Array.isArray(compact.regions) ? compact.regions.map((r) => Object.fromEntries(REGION_FIELDS.filter((k) => r[k] != null).map((k) => [k, r[k]]))) : null;
  return { schema: 'KKP-GRID-DC-SITES-1.0', generated_utc: compact.generated_utc || null, osm_base: compact.osm_base || null, stale: !!compact.stale,
    complete: compact.complete !== false, regions, error: compact.error || null,
    features: compact.elements.length, rules: footprintRules(top), fields: LIGHT_FIELDS,
    rows: top.map((s) => [s.id, s.kind, r5(s.lon), r5(s.lat), Math.round(s.area), Math.round(s.bldg), s.parts, s.name || null, s.operator || null, s.addr || null, s.city || null, s.start || null]) };
}
export function fromLight(j) {
  if (!j || j.schema !== 'KKP-GRID-DC-SITES-1.0' || !Array.isArray(j.rows)) throw new Error('relay sites: unexpected schema');
  return j.rows.map(([id, kind, lon, lat, area, bldg, parts, name, operator, addr, city, start]) => ({
    id, osm: osmPath(id), kind, lon, lat, area: area || 0, bldg: bldg || 0, parts: parts || 0, name: name || '', operator: operator || '', addr: addr || '', city: city || '', start: start || '', tags: {}, rings: null, fips: null }));
}
// Outlines of every mapped campus and building, for the close-up map.
export function outlines(compact) {
  const feats = [];
  for (const e of (compact && compact.elements) || []) {
    const rings = (e.t === 'w' ? [e.g] : e.t === 'r' ? e.m : []).filter((g) => Array.isArray(g) && closed(g));
    if (!rings.length) continue;
    feats.push({ type: 'Feature', geometry: rings.length === 1 ? { type: 'Polygon', coordinates: rings } : { type: 'MultiPolygon', coordinates: rings.map((g) => [g]) }, properties: { id: e.t + e.id, kind: e.tags && e.tags.building ? 'building' : 'campus' } });
  }
  return { type: 'FeatureCollection', features: feats };
}

// Footprint used to share a state's data-center electricity between its counties: mapped building area
// where buildings are mapped; for a campus mapped without buildings, its land area at the median building
// coverage of the campuses that do have them; for a bare marker, the median footprint of mapped buildings.
// Both medians are measured from the map itself and reported beside the result.
export function footprintRules(list) {
  const cov = list.filter((s) => s.kind === 'campus' && s.bldg > 0 && s.area > 0).map((s) => Math.min(1, s.bldg / s.area)).sort((a, b) => a - b);
  const blds = list.filter((s) => s.kind === 'building' && s.area > 0).map((s) => s.area).sort((a, b) => a - b);
  const med = (v, d) => (v.length ? v[Math.floor(v.length / 2)] : d);
  return { coverage: med(cov, 0.3), coverageFrom: cov.length, pointM2: med(blds, 5000), pointFrom: blds.length };
}
export function footprint(s, rules) {
  if (s.kind === 'building') return s.area;
  if (s.kind === 'campus') return s.bldg > 0 ? s.bldg : s.area * rules.coverage;
  return rules.pointM2;
}

// ------------------------------------------------------------------ counties and states
// counties: { features, byFips } from counties.js; at: (C, lon, lat) → feature | null.
export function assignCounties(list, C, at) {
  for (const s of list) { const f = at(C, s.lon, s.lat); s.fips = f ? f.id : null; s.st = f ? f.properties.st : null; s.county = f ? f.properties.label : null; }
  return list;
}
export function tally(list, rules) {
  const byFips = new Map(), byState = new Map();
  const add = (m, k, s, fp) => {
    if (!k) return;
    const t = m.get(k) || { n: 0, campus: 0, building: 0, point: 0, m2: 0, fp: 0, sites: [] };
    t.n += 1; t[s.kind] += 1; t.m2 += s.kind === 'point' ? 0 : (s.kind === 'campus' && s.bldg > 0 ? s.bldg : s.area); t.fp += fp; t.sites.push(s);
    m.set(k, t);
  };
  for (const s of list) { const fp = footprint(s, rules); s.fp = fp; add(byFips, s.fips, s, fp); add(byState, s.st, s, fp); }
  for (const m of [byFips, byState]) for (const t of m.values()) t.sites.sort((a, b) => b.fp - a.fp);
  return { byFips, byState };
}

// EPRI's 2023 state figures, shared out by footprint. ref: datacenter-reference.json.
// Returns Map fips → { share, mwh, mwAvg, waterGalPerDay } (model).
export function apportion(t, ref) {
  const out = new Map(); if (!ref || !ref.epri) return out;
  const epri = new Map(ref.epri.rows.map((r) => [r[0], { mwh: r[1], pct: r[2] }]));
  const lPerKwh = directWaterIntensity(ref);
  for (const [fips, c] of t.byFips) {
    const st = c.sites[0]?.st, S = t.byState.get(st), e = epri.get(st);
    if (!S || !e || !(S.fp > 0)) continue;
    const share = c.fp / S.fp, mwh = e.mwh * share;
    out.set(fips, { st, share, mwh, mwAvg: mwh / 8760, waterGalPerDay: (mwh * 1000 * lPerKwh) / L_PER_GAL / 365 });
  }
  return out;
}
// LBNL: 66 billion liters consumed on site for 176 TWh in 2023 → liters per kWh.
export const directWaterIntensity = (ref) => ref.lbnl.direct_water_liters / (ref.lbnl.electricity_twh * 1e9);

// ------------------------------------------------------------------ electricity by county (NREL + EIA-930)
export function parseCountyPower(j) {
  if (!j || j.schema !== 'KKP-GRID-COUNTY-POWER-1.0' || !Array.isArray(j.rows)) throw new Error('county power: unexpected file');
  const byFips = new Map();
  for (const [fips, mwh, pop, bas, zone] of j.rows) byFips.set(fips, { fips, mwh, pop, bas: bas.map(([ba, frac, share]) => ({ ba, frac, share })), zone });
  return { byFips, ba: j.ba, zones: j.zones, years: j.years, source: j.source, check: j.check, coverage: j.coverage };
}
// The latest believable hour of each BA's EIA-930 demand. bas: { BA: [{ t, v }] } (relay or browser).
// A value is believed when positive, under three times the BA's 2023 average, and at most `maxAgeH` old.
export function baDemand(bas, P, { now = Date.now(), maxAgeH = 8 } = {}) {
  const out = new Map(); if (!bas || !P) return out;
  for (const [ba, meta] of Object.entries(P.ba)) {
    const s = (bas[ba] || []).filter((p) => Number.isFinite(p.v) && p.v > 0 && p.v < 3 * meta.avg_mw_2023).sort((a, b) => (a.t < b.t ? -1 : 1));
    const last = s.at(-1); if (!last) continue;
    const t = Date.parse(String(last.t).length <= 13 ? last.t + ':00:00Z' : last.t);
    if (!Number.isFinite(t) || now - t > maxAgeH * 3600e3) continue;
    out.set(ba, { mw: last.v, t, avg: meta.avg_mw_2023 });
  }
  return out;
}
// This hour for one county: the sum over its BAs of the county's share × the BA's demand. Complete only when
// every BA carrying at least 1 % of the county's load has a believable reading.
export function countyNow(row, demand) {
  if (!row) return null;
  let mw = 0, avg = 0, t = 0, missing = [];
  const parts = [];
  for (const b of row.bas) {
    const d = demand.get(b.ba);
    if (!d) { if (b.frac >= 0.01) missing.push(b.ba); continue; }
    const v = b.share * d.mw; mw += v; avg += b.share * d.avg; t = Math.max(t, d.t);
    parts.push({ ba: b.ba, frac: b.frac, share: b.share, mw: v, baMw: d.mw, t: d.t });
  }
  if (missing.length) return { mw: null, missing, parts };
  return { mw, avg, ratio: avg > 0 ? mw / avg : null, t, parts, missing };
}

// ------------------------------------------------------------------ water by county (USGS 2015 via the relay)
export const WATER_FIELDS = ['fips', 'pop_k', 'total', 'fresh', 'saline', 'ground', 'surface', 'ps', 'do', 'in', 'ir', 'li', 'aq', 'mi', 'pt', 'ir_cu', 'pt_cu'];
export const WATER_USES = [
  ['pt', 'Thermoelectric power', '#f1e3b8'], ['ir', 'Irrigation', '#9bc53d'], ['ps', 'Public supply', '#66b7ff'], ['in', 'Industrial', '#a0a8b0'],
  ['aq', 'Aquaculture', '#6edfd4'], ['mi', 'Mining', '#bc9c6c'], ['do', 'Domestic wells', '#c1e8ce'], ['li', 'Livestock', '#d9b45f'],
];
export function parseWaterUse(j) {
  if (!j || j.schema !== 'KKP-GRID-WATER-USE-1.0') throw new Error('water use: unexpected file');
  if (j.error) throw new Error(j.error);
  if (!j.check || !j.check.ok) throw new Error('water use: national total did not match USGS');
  const ix = Object.fromEntries((j.fields || WATER_FIELDS).map((k, i) => [k, i]));
  const byFips = new Map();
  for (const r of j.rows || []) {
    const o = {}; for (const [k, i] of Object.entries(ix)) o[k] = r[i] === undefined ? null : r[i];
    o.fips = String(o.fips).padStart(5, '0'); byFips.set(o.fips, o);
  }
  return { byFips, source: j.source, national: j.national, check: j.check, generated: j.generated_utc };
}

// ------------------------------------------------------------------ the map's county metrics
// Each returns Map fips → value; null or missing means "no value" (drawn clear).
export const METRICS = {
  now: { label: 'Electricity this hour', unit: 'MW', ev: 'MODEL', ramp: ['#0e2a2c', '#1d5a57', '#2f8f7f', '#9bc98a', '#f1e3b8', '#fff6dc'] },
  dc: { label: 'Data-center electricity', unit: 'GWh a year', ev: 'MODEL', ramp: ['#1b1433', '#33255f', '#5a3fae', '#8b6cf0', '#b9a3fb', '#e4dbff'] },
  water: { label: 'Water withdrawn, 2015', unit: 'Mgal/d', ev: 'PUBLISHED', ramp: ['#0b1a2b', '#163a5f', '#23639a', '#4f97d3', '#9fd0ff', '#e6f4ff'] },
};
export function metricValues(key, { P, demand, apport, water } = {}) {
  const out = new Map();
  if (key === 'now' && P && demand) for (const [f, row] of P.byFips) { const n = countyNow(row, demand); if (n && Number.isFinite(n.mw)) out.set(f, n.mw); }
  if (key === 'dc' && apport) for (const [f, a] of apport) out.set(f, a.mwh / 1000);
  if (key === 'water' && water) for (const [f, w] of water.byFips) if (Number.isFinite(w.total)) out.set(f, w.total);
  return out;
}
// Log-spaced colour stops spanning the 2nd to 99.5th percentile of the values present.
export function rampStops(values, ramp) {
  const v = [...values].filter((x) => x > 0).sort((a, b) => a - b);
  if (!v.length) return null;
  const q = (p) => v[Math.min(v.length - 1, Math.max(0, Math.floor(p * (v.length - 1))))];
  let lo = Math.log10(q(0.02)), hi = Math.log10(q(0.995)); if (!(hi > lo)) hi = lo + 1;
  return { lo: 10 ** lo, hi: 10 ** hi, stops: ramp.map((c, i) => [lo + ((hi - lo) * i) / (ramp.length - 1), c]) };
}

// ------------------------------------------------------------------ fetching
async function getJSON(url, { timeoutMs = 30000, init = {} } = {}) {
  const c = new AbortController(), h = setTimeout(() => c.abort(), timeoutMs);
  try { const r = await fetch(url, { mode: 'cors', ...init, signal: c.signal }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r.json(); }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'timed out' : String(e.message || e)); }
  finally { clearTimeout(h); }
}
const day = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
export async function fetchDailySites() {
  const j = await getJSON(`${DAILY_URL}datacenter-sites.json?d=${day()}`, { timeoutMs: 45000 });
  if (!j || j.schema !== 'KKP-GRID-DC-SITES-1.0') throw new Error('relay snapshot: unexpected schema');
  if (!j.rows.length) throw new Error(j.error || 'empty snapshot');
  return j;
}
export async function fetchDailyDataCenters() {
  const j = await getJSON(`${DAILY_URL}datacenters.json?d=${day()}`, { timeoutMs: 90000 });
  if (!j || j.schema !== 'KKP-GRID-DC-1.0' || !Array.isArray(j.elements)) throw new Error('relay snapshot: unexpected schema');
  return j;
}
// Overpass answers a timeout or memory stop with HTTP 200, the partial result and a `remark`: that is a refusal, worded
// as tools/grid/daily.py words it.
export const overpassProblem = (j) => (j && j.remark ? `Overpass stopped early: ${String(j.remark).trim().slice(0, 160)}` : null);
export async function fetchOverpassDataCenters() {
  const j = await getJSON(OVERPASS_URL, { timeoutMs: 180000, init: { method: 'POST', body: new URLSearchParams({ data: DC_QUERY }) } });
  const why = overpassProblem(j);
  if (why) throw new Error(why);
  return compactOverpass(j);
}
// One line on how whole a relay snapshot is, or null when every division was read fresh that day.
const dayOf = (iso) => { const d = new Date(iso); return Number.isFinite(d.getTime()) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : null; };
const andList = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
export function coverageNote(regions) {
  if (!Array.isArray(regions) || !regions.length) return null;
  const gone = regions.filter((r) => r.missing), kept = regions.filter((r) => r.carried && !r.missing);
  if (!gone.length && !kept.length) return null;
  const parts = [];
  if (gone.length) parts.push(`no data yet for ${andList(gone.map((r) => r.name))}`);
  for (const r of kept) parts.push(`${r.name} kept from ${dayOf(r.read_utc || r.osm_base) || 'an earlier day'}`);
  // goneStates: state → its missing division, so a county there reads “no data yet”, not “none mapped”.
  return { text: parts.join(' · '), missing: gone.length, of: regions.length, goneStates: new Map(gone.flatMap((r) => (r.states || []).map((st) => [st, r.name]))) };
}
export const fetchWaterUse = () => getJSON(`${DAILY_URL}water-use.json?d=${day()}`, { timeoutMs: 45000 }).then(parseWaterUse);

// ------------------------------------------------------------------ wording
export const area = (m2, short = false) => {
  if (!(m2 > 0)) return '—';
  const ft2 = m2 / M2_PER_FT2;
  if (ft2 >= 1e6) return `${(ft2 / 1e6).toFixed(ft2 >= 1e7 ? 0 : 1)}${short ? 'M' : ' million'} ft²`;
  if (ft2 < 1000) return '< 1,000 ft²';
  return short ? `${Math.round(ft2 / 1000)}k ft²` : `${(Math.round(ft2 / 1000) * 1000).toLocaleString()} ft²`;
};
export const power = (mw) => (!Number.isFinite(mw) ? '—' : mw >= 1000 ? `${(mw / 1000).toFixed(mw >= 10000 ? 1 : 2)} GW` : mw >= 10 ? `${Math.round(mw).toLocaleString()} MW` : `${mw.toFixed(1)} MW`);
export const energy = (mwh) => (!Number.isFinite(mwh) ? '—' : mwh >= 1e6 ? `${(mwh / 1e6).toFixed(mwh >= 1e7 ? 1 : 2)} TWh` : mwh >= 1e3 ? `${Math.round(mwh / 1e3).toLocaleString()} GWh` : `${Math.round(mwh).toLocaleString()} MWh`);
export const mgd = (v) => (!Number.isFinite(v) ? '—' : v >= 100 ? `${Math.round(v).toLocaleString()} Mgal/d` : v >= 1 ? `${v.toFixed(1)} Mgal/d` : `${(v * 1000).toFixed(v >= 0.01 ? 0 : 1)} thousand gal/d`);
export const kindText = { campus: 'campus', building: 'building', point: 'mapped marker' };
export function siteLabel(s) {
  const city = s.city || '';
  return s.name || (s.operator ? `${s.operator}${city ? ', ' + city : ''}` : city ? `Data center, ${city}` : 'Data center (unnamed in OpenStreetMap)');
}
