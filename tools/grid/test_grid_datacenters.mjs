// Grid data centers, and electricity and water by county (run: node tools/grid/test_grid_datacenters.mjs).
// The OpenStreetMap compact form is checked against tools/grid/daily.py on the same input, so the relay and a
// browser's own Overpass read cannot drift apart; then the geometry, the counting rules, the county shares of
// each balancing authority, the apportionment model, the USGS file checks and the shipped data files.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const DC = await import(pathToFileURL(join(root, 'grid', 'live', 'datacenters.js')).href);
const SRC = await import(pathToFileURL(join(root, 'grid', 'live', 'sources.js')).href);
let n = 0; const ok = (m) => { n++; console.log('  ok', m); };
const py = (code, input, quiet = false) => JSON.parse(execFileSync('python3', ['-c', `import sys, json\nsys.path.insert(0, ${JSON.stringify(here)})\n${code}`], { input, encoding: 'utf8', stdio: ['pipe', 'pipe', quiet ? 'ignore' : 'inherit'] }));

// A square of side `m` metres centred on (lon, lat), closed, counter-clockwise.
const sq = (lon, lat, m) => { const dy = m / 2 / 111195, dx = m / 2 / (111195 * Math.cos(lat * Math.PI / 180)); return [[lon - dx, lat - dy], [lon + dx, lat - dy], [lon + dx, lat + dy], [lon - dx, lat + dy], [lon - dx, lat - dy]]; };
const geom = (ring) => ring.map(([lon, lat]) => ({ lat, lon }));

// An Overpass answer as the API sends it with `out geom`: a campus with two buildings and a marker inside it, a
// lone building with a marker inside it, a lone marker, a multipolygon campus, an open way, and junk.
const A = [-77.4870, 39.0200], B = [-77.4600, 39.0350], C = [-96.80, 32.78], Dm = [-119.70, 45.84];
const overpass = { version: 0.6, osm3s: { timestamp_osm_base: '2026-11-29T06:00:00Z' }, elements: [
  { type: 'way', id: 1, nodes: [1, 2, 3, 4, 1], tags: { telecom: 'data_center', landuse: 'industrial', name: 'Ashburn Campus', operator: 'Example DC', 'addr:city': 'Ashburn', 'addr:state': 'VA', note: 'dropped' }, geometry: geom(sq(A[0], A[1], 600)) },
  { type: 'way', id: 2, tags: { building: 'data_center', name: 'Hall A' }, geometry: geom(sq(A[0] - 0.001, A[1], 120)) },
  { type: 'way', id: 3, tags: { building: 'yes', telecom: 'data_center' }, geometry: geom(sq(A[0] + 0.001, A[1], 80)) },
  { type: 'node', id: 10, lat: A[1] + 0.0005, lon: A[0], tags: { telecom: 'data_center', name: 'Marker in campus' } },
  { type: 'way', id: 4, tags: { building: 'data_center', operator: 'Other Co', 'addr:city': 'Ashburn', start_date: '2019' }, geometry: geom(sq(B[0], B[1], 150)) },
  { type: 'node', id: 11, lat: B[1], lon: B[0], tags: { telecom: 'data_center', name: 'Marker in building' } },
  { type: 'node', id: 12, lat: C[1], lon: C[0], tags: { telecom: 'data_center', name: 'Dallas marker', operator: '  ' } },
  { type: 'relation', id: 20, tags: { type: 'multipolygon', telecom: 'data_center', name: 'Oregon campus' }, members: [
    { type: 'way', ref: 100, role: 'outer', geometry: geom(sq(Dm[0], Dm[1], 400)) }, { type: 'way', ref: 101, role: 'inner', geometry: geom(sq(Dm[0], Dm[1], 50)) }, { type: 'node', ref: 5, role: '' }] },
  { type: 'way', id: 5, tags: { telecom: 'data_center' }, geometry: [{ lat: 40, lon: -100 }, { lat: 40.001, lon: -100.001 }] },
  { type: 'way', id: 6, tags: { telecom: 'data_center' }, geometry: [{ lat: 40, lon: -100 }] },
  { type: 'node', id: 13, tags: { telecom: 'data_center' } },
  { type: 'way', tags: { telecom: 'data_center' } }, null,
] };

// 1. The relay and the browser make the same compact form, from the same query.
const js = DC.compactOverpass(overpass);
const pyc = py('from daily import compact\nprint(json.dumps(compact(json.load(sys.stdin))))', JSON.stringify(overpass));
assert.deepEqual(pyc, js, 'daily.py compact() and compactOverpass() agree');
assert.equal(py('from daily import DC_QUERY, KEEP_TAGS\nprint(json.dumps([DC_QUERY, KEEP_TAGS]))', '')[0], DC.DC_QUERY);
assert.deepEqual(py('from daily import DC_QUERY, KEEP_TAGS\nprint(json.dumps([DC_QUERY, KEEP_TAGS]))', '')[1], DC.KEEP_TAGS);
assert.equal(js.elements.length, 9); assert.equal(js.osm_base, '2026-11-29T06:00:00Z');
assert.equal(js.elements[0].tags.note, undefined, 'only the listed tags are kept');
assert.equal(js.elements.find((e) => e.id === 12).tags.operator, undefined, 'a blank tag is dropped');
assert.equal(js.elements.find((e) => e.id === 20).m.length, 1, 'a relation keeps its outer ways only');
assert.throws(() => DC.compactOverpass({ remark: 'runtime error' }), /unexpected/);
ok('the relay (Python) and the browser (JS) compact Overpass identically, with one query and one tag list');

// 2. Geometry: a 100 m square at 39° N is 10,000 m² to well under one percent, centred where it was drawn.
const s100 = DC.ringStats(sq(-77.5, 39, 100));
assert.ok(Math.abs(s100.area / 10000 - 1) < 0.005, `area ${s100.area}`);
assert.ok(Math.abs(s100.c[0] + 77.5) < 1e-7 && Math.abs(s100.c[1] - 39) < 1e-7);
assert.ok(Math.abs(DC.ringStats(sq(-100, 60, 100)).area / 10000 - 1) < 0.005, 'and at 60° N');
assert.ok(Math.abs(DC.ringStats([...sq(-77.5, 39, 100)].reverse()).area / 10000 - 1) < 0.005, 'either winding');
ok('ring area and centroid on the sphere: 10,000 m² for a 100 m square at 39° and 60° N, either winding');

// 3. Counting: each feature once, with the larger mapped data center that holds it.
const ix = DC.siteIndex(js), top = ix.top;
const byId = new Map(top.map((s) => [s.id, s]));
assert.deepEqual(top.map((s) => s.id).sort(), ['n12', 'r20', 'w1', 'w4', 'w5'].sort());
const camp = byId.get('w1');
assert.equal(camp.kind, 'campus'); assert.equal(camp.parts, 3, 'two buildings and a marker inside the campus');
assert.ok(Math.abs(camp.bldg - (120 * 120 + 80 * 80)) / (120 * 120 + 80 * 80) < 0.01, 'campus building area is the sum of its buildings');
assert.ok(Math.abs(camp.area / 360000 - 1) < 0.005);
assert.equal(byId.get('w4').kind, 'building'); assert.equal(byId.get('w4').parts, 1);
assert.equal(byId.get('w4').name, 'Marker in building', 'an unnamed building takes the name of what it holds');
assert.equal(byId.get('n12').kind, 'point'); assert.equal(byId.get('r20').kind, 'campus');
assert.equal(byId.get('w5').kind, 'point', 'an open way is a position, not an area');
assert.equal(ix.host.get('w2'), 'w1'); assert.equal(ix.host.get('n10'), 'w1'); assert.equal(ix.host.get('n11'), 'w4'); assert.equal(ix.host.get('w1'), 'w1');
assert.equal(camp.addr, 'Ashburn, VA'); assert.equal(camp.city, 'Ashburn'); assert.equal(DC.siteLabel(byId.get('w4')), 'Marker in building');
assert.equal(DC.osmPath('r20'), 'relation/20'); assert.equal(DC.osmPath('n12'), 'node/12');
ok('a building inside a campus and a marker inside a building count once, with the larger site');

// 4. Footprint rules come from the map itself.
const rules = DC.footprintRules(top);
assert.equal(rules.coverageFrom, 1); assert.ok(Math.abs(rules.coverage - camp.bldg / camp.area) < 1e-12);
assert.equal(rules.pointFrom, 1); assert.equal(rules.pointM2, byId.get('w4').area);
assert.equal(DC.footprint(camp, rules), camp.bldg, 'a campus with buildings counts its buildings');
assert.equal(DC.footprint(byId.get('r20'), rules), byId.get('r20').area * rules.coverage, 'a campus without buildings counts its land at the measured coverage');
assert.equal(DC.footprint(byId.get('n12'), rules), rules.pointM2, 'a bare marker counts as the median mapped building');
ok('footprints: buildings as mapped; bare campuses at measured coverage; bare markers at the median building');

// 5. The light file the relay publishes reads back to the same sites.
const light = JSON.parse(JSON.stringify(DC.lightSites({ ...js, generated_utc: '2026-11-29T09:41:00Z' })));
const back = DC.fromLight(light);
assert.equal(light.schema, 'KKP-GRID-DC-SITES-1.0'); assert.equal(light.features, 9); assert.deepEqual(light.fields.length, light.rows[0].length);
assert.deepEqual(back.map((s) => [s.id, s.kind, s.parts, s.name, s.operator, s.city]), top.map((s) => [s.id, s.kind, s.parts, s.name, s.operator, s.city]));
const rb = DC.footprintRules(back);
assert.ok(Math.abs(rb.coverage - rules.coverage) < 0.01 && Math.abs(rb.pointM2 - rules.pointM2) <= 1, 'rules survive rounding to whole square metres');
assert.throws(() => DC.fromLight({ schema: 'x' }), /unexpected/);
const tool = mkdtempSync(join(tmpdir(), 'dcsites-'));
writeFileSync(join(tool, 'in.json'), JSON.stringify(js));
execFileSync('node', [join(here, 'dc_sites.mjs'), join(tool, 'in.json'), join(tool, 'out.json')]);
assert.deepEqual(JSON.parse(readFileSync(join(tool, 'out.json'), 'utf8')).rows, DC.lightSites(js).rows, 'dc_sites.mjs writes lightSites');
ok('datacenter-sites.json (dc_sites.mjs) reads back to the same sites, kinds, names and footprint rules');

// 6. Counties and states, and EPRI's state figures shared by footprint.
const C2 = { features: [
  { id: '51107', properties: { st: 'VA', label: 'Loudoun, VA' }, ring: sq(-77.47, 39.03, 30000) },
  { id: '48113', properties: { st: 'TX', label: 'Dallas, TX' }, ring: sq(-96.8, 32.78, 30000) },
  { id: '41049', properties: { st: 'OR', label: 'Morrow, OR' }, ring: sq(-119.7, 45.84, 30000) },
] };
const at = (C, lon, lat) => C.features.find((f) => DC.pointInRing([lon, lat], f.ring)) || null;
const list = DC.assignCounties(DC.sites(js), C2, at);
assert.equal(list.find((s) => s.id === 'w5').fips, null, 'outside every county');
const T = DC.tally(list, rules);
assert.equal(T.byFips.get('51107').n, 2); assert.equal(T.byState.get('VA').n, 2);
const ref = JSON.parse(readFileSync(join(root, 'grid', 'data', 'datacenter-reference.json'), 'utf8'));
const ap = DC.apportion(T, ref);
const va = ref.epri.rows.find((r) => r[0] === 'VA')[1];
assert.ok(Math.abs(ap.get('51107').mwh - va) < 1e-6, 'one county holding all of Virginia’s mapped footprint gets all of EPRI’s Virginia figure');
assert.ok(Math.abs(ap.get('51107').share - 1) < 1e-12);
assert.ok(Math.abs(ap.get('51107').mwAvg - va / 8760) < 1e-9);
const lPerKwh = 66e9 / 176e9;
assert.ok(Math.abs(DC.directWaterIntensity(ref) - lPerKwh) < 1e-15, 'LBNL: 66 billion liters for 176 TWh');
assert.ok(Math.abs(ap.get('51107').waterGalPerDay - (va * 1000 * lPerKwh) / 3.785411784 / 365) < 1e-6);
// Two counties in one state split it in proportion to footprint.
const twin = { features: [{ id: 'A', properties: { st: 'VA' }, ring: sq(A[0], A[1], 2000) }, { id: 'B', properties: { st: 'VA' }, ring: sq(B[0], B[1], 2000) }] };
const T2 = DC.tally(DC.assignCounties(DC.sites(js), twin, at).filter((s) => s.fips), rules), ap2 = DC.apportion(T2, ref);
assert.ok(Math.abs(ap2.get('A').mwh + ap2.get('B').mwh - va) < 1e-6, 'the counties of a state add up to the state');
assert.ok(Math.abs(ap2.get('A').mwh / ap2.get('B').mwh - T2.byFips.get('A').fp / T2.byFips.get('B').fp) < 1e-9);
ok('EPRI’s state figure is shared by footprint, adds back up to the state, and carries LBNL’s on-site water rate');

// 7. The shipped reference figures: EPRI's 44 rows add to its own national total, to the MWh.
assert.equal(ref.epri.rows.length, 44); assert.equal(ref.epri.rows.reduce((s, r) => s + r[1], 0), 152120846);
for (const [st, mwh, p] of [['VA', 33851122, 25.59], ['TX', 21813159, 4.59], ['AZ', 6253268, 7.43], ['OR', 6413663, 11.39], ['WA', 5171612, 5.69], ['NV', 3416707, 8.69], ['UT', 2562037, 7.68], ['WY', 1857120, 11.26], ['ND', 3915720, 15.42]]) assert.deepEqual(ref.epri.rows.find((r) => r[0] === st), [st, mwh, p]);
assert.equal(ref.lbnl.electricity_twh, 176); assert.equal(ref.lbnl.share_of_us, 0.044); assert.deepEqual(ref.lbnl.projection_2028_twh, [325, 580]);
ok('reference figures: EPRI Table A1 sums to 152,120,846 MWh; LBNL 176 TWh, 4.4%, 325–580 TWh in 2028');

// 8. NREL's county electricity: every BA's county shares add to one (New England short by Connecticut, which NREL
//    publishes by planning region), and this hour's county estimates add back to each BA's demand.
const raw = JSON.parse(readFileSync(join(root, 'grid', 'data', 'county-power.json'), 'utf8'));
const P = DC.parseCountyPower(raw);
assert.equal(raw.source.commit, '06d09b2a426b8606acae1bbe6edb8bb708c11ecb'); assert.equal(P.byFips.size, 3100);
const sums = {}; for (const r of P.byFips.values()) for (const b of r.bas) sums[b.ba] = (sums[b.ba] || 0) + b.share;
for (const [ba, s] of Object.entries(sums)) if (ba !== 'ISNE') assert.ok(Math.abs(s - 1) < 2e-4, `${ba} shares sum to ${s}`);
assert.ok(sums.ISNE > 0.74 && sums.ISNE < 0.78, `ISNE without Connecticut: ${sums.ISNE}`);
const fake = {}; for (const [ba, m] of Object.entries(P.ba)) fake[ba] = [{ t: '2026-11-29T05', v: m.avg_mw_2023 * 0.9 }, { t: '2026-11-29T06', v: m.avg_mw_2023 * 1.1 }];
const now = Date.parse('2026-11-29T07:30:00Z');
const dem = DC.baDemand(fake, P, { now });
assert.equal(dem.size, Object.keys(P.ba).length);
const byBa = {}; for (const r of P.byFips.values()) { const c = DC.countyNow(r, dem); assert.ok(Number.isFinite(c.mw)); for (const p of c.parts) byBa[p.ba] = (byBa[p.ba] || 0) + p.mw; }
for (const [ba, mw] of Object.entries(byBa)) if (ba !== 'ISNE') assert.ok(Math.abs(mw / dem.get(ba).mw - 1) < 2e-4, `${ba}: counties ${mw} vs BA ${dem.get(ba).mw}`);
const loud = DC.countyNow(P.byFips.get('51107'), dem);
assert.ok(Math.abs(loud.ratio - 1.1) < 1e-9, 'at 1.1 × every BA’s 2023 average, every county reads 1.1 × its own');
assert.equal(P.zones[P.byFips.get('51107').zone].ba, 'PJM');
assert.equal(P.check.california_cec_2023.counties, 58);
ok('county shares of each balancing authority sum to one, and the counties of a BA add back to its demand this hour');

// 9. What counts as a believable EIA-930 reading.
const one = (pts) => DC.baDemand({ SOCO: pts }, { ba: { SOCO: { avg_mw_2023: 25000 } } }, { now });
assert.equal(one([{ t: '2026-11-29T06', v: 30000 }]).get('SOCO').mw, 30000);
assert.equal(one([{ t: '2026-11-29T05', v: 31000 }, { t: '2026-11-29T06', v: 0 }]).get('SOCO').mw, 31000, 'a zero is not a reading');
assert.equal(one([{ t: '2026-11-29T06', v: 80000 }]).size, 0, 'over three times the 2023 average is not a reading');
assert.equal(one([{ t: '2026-11-28T20', v: 30000 }]).size, 0, 'older than eight hours is not current');
assert.equal(DC.countyNow({ bas: [{ ba: 'SOCO', frac: 0.6, share: 0.01 }, { ba: 'TVA', frac: 0.4, share: 0.02 }] }, one([{ t: '2026-11-29T06', v: 30000 }])).mw, null, 'a county is incomplete while a BA carrying 40% of it is silent');
assert.equal(DC.countyNow({ bas: [{ ba: 'SOCO', frac: 0.995, share: 0.01 }, { ba: 'TVA', frac: 0.005, share: 1e-6 }] }, one([{ t: '2026-11-29T06', v: 30000 }])).mw, 300, 'but not for a sliver under 1%');
ok('EIA-930 readings: zeros, implausible spikes and stale hours are refused; a county waits for its main authorities');

// 10. The relay and the browser read EIA-930 by authority the same way.
const eiaRows = { response: { data: [
  { period: '2026-11-29T06', respondent: 'SOCO', type: 'D', value: 30000 }, { period: '2026-11-29T05', respondent: 'SOCO', type: 'D', value: 29000 },
  { period: '2026-11-29T04', respondent: 'SOCO', type: 'D', value: 28000 }, { period: '2026-11-29T03', respondent: 'SOCO', type: 'D', value: 27000 },
  { period: '2026-11-29T06', respondent: 'TVA', type: 'D', value: null }, { period: '2026-11-29T05', respondent: 'TVA', type: 'D', value: '21000' },
  { period: '2026-11-29T06', respondent: 'CAL', type: 'D', value: 31000 }, { period: '2026-11-29T06', respondent: 'US48', type: 'D', value: 500000 },
  { period: '2026-11-29T06', respondent: 'PJM', type: 'DF', value: 1 },
] } };
const jsBas = SRC.baDemandRows(eiaRows);
const pyBas = py('from relay import ba_demand\nd=json.load(sys.stdin)\nprint(json.dumps(ba_demand(d["response"]["data"], skip={"CAL","CAR","CENT","FLA","MIDA","MIDW","NE","NW","NY","SE","SW","TEN","TEX","US48"})))', JSON.stringify(eiaRows));
assert.deepEqual(pyBas, jsBas);
assert.deepEqual(jsBas, { SOCO: [{ t: '2026-11-29T04', v: 28000 }, { t: '2026-11-29T05', v: 29000 }, { t: '2026-11-29T06', v: 30000 }], TVA: [{ t: '2026-11-29T05', v: 21000 }] });
ok('EIA-930 demand by authority: relay.py and sources.js keep the same three latest hours and skip regions');

// 11. USGS county water use: the header is found under a title row, "--" is no value, FIPS are padded, and the
//     file is refused unless it reproduces USGS's national total.
const head = ['STATE', 'STATEFIPS', 'COUNTY', 'COUNTYFIPS', 'FIPS', 'YEAR', 'TP-TotPop', 'PS-Wtotl', 'DO-WFrTo', 'IN-Wtotl', 'IR-WFrTo', 'LI-WFrTo', 'AQ-Wtotl', 'MI-Wtotl', 'PT-Wtotl', 'TO-WGWTo', 'TO-WSWTo', 'TO-WFrTo', 'TO-WSaTo', 'TO-Wtotl', 'IR-CUsFr'];
const rowsFor = (perCounty) => { const r = [['usco2015v2.0: Estimated use of water in the United States, 2015'], head]; for (let i = 0; i < 3220; i++) r.push(['AL', '1', `C${i}`, String(i), String(1000 + i), '2015', '10.5', '1.0', '--', '0', '2.5', '0.1', '', '0', '10', '3', '9', '12', '0', String(perCounty), '1.2']); return r; };
const doc = py('from daily import parse_usgs_table, water_document\nrows=json.load(sys.stdin)\nd,t,a=parse_usgs_table(rows)\nprint(json.dumps(water_document(d,t,a,{"file":"usco2015v2.0.csv"})))', JSON.stringify(rowsFor(100)));
assert.equal(doc.check.ok, true); assert.equal(doc.rows.length, 3220); assert.equal(doc.rows[0][0], '01000');
assert.ok(Math.abs(doc.check.computed_total_bgal_d - 322) < 1e-9);
assert.deepEqual(doc.fields, DC.WATER_FIELDS);
const parsed = DC.parseWaterUse(doc); const w0 = parsed.byFips.get('01000');
assert.equal(w0.total, 100); assert.equal(w0.do, null, '"--" is no value'); assert.equal(w0.aq, null, 'an empty cell is no value'); assert.equal(w0.pt, 10); assert.equal(w0.pt_cu, null, 'a column the file lacks is no value');
assert.ok(doc.check.columns_absent.includes('PT-CUTot'));
const bad = py('from daily import parse_usgs_table, water_document\nrows=json.load(sys.stdin)\nprint(json.dumps(water_document(*parse_usgs_table(rows),{})))', JSON.stringify(rowsFor(80)));
assert.equal(bad.check.ok, false); assert.equal(bad.rows, undefined); assert.match(bad.error, /refused/);
assert.throws(() => DC.parseWaterUse(bad), /refused/);
assert.throws(() => py('from daily import parse_usgs_table\nprint(json.dumps(parse_usgs_table(json.load(sys.stdin))[1]))', JSON.stringify([['no', 'header']]), true), /Command failed/);
ok('USGS water use: header under a title row, "--" as no value, padded FIPS; refused unless it adds up to 322 Bgal/d');

// 12. The county colour scale spans the values present, on a log scale.
const vals = new Map([['a', 10], ['b', 100], ['c', 1000], ['d', 0], ['e', 10000]]);
const rs = DC.rampStops(vals.values(), DC.METRICS.now.ramp);
assert.equal(rs.stops.length, DC.METRICS.now.ramp.length); assert.ok(rs.lo >= 10 && rs.hi <= 10000 && rs.hi > rs.lo);
assert.equal(DC.rampStops([0, -1], DC.METRICS.now.ramp), null);
assert.equal(DC.metricValues('water', { water: parsed }).get('01000'), 100);
assert.equal(DC.metricValues('dc', { apport: ap }).get('51107'), va / 1000);
ok('county colours: log-spaced stops over the values present; each metric reads its own source');

// 13. Wording.
assert.equal(DC.area(10000), '108,000 ft²'); assert.equal(DC.area(200000), '2.2 million ft²'); assert.equal(DC.area(50), '< 1,000 ft²'); assert.equal(DC.area(0), '—');
assert.equal(DC.power(812.4), '812 MW'); assert.equal(DC.power(1590), '1.59 GW'); assert.equal(DC.energy(33851122), '33.9 TWh'); assert.equal(DC.energy(6641377), '6.64 TWh'); assert.equal(DC.energy(52000), '52 GWh');
assert.equal(DC.mgd(58.3), '58.3 Mgal/d'); assert.equal(DC.mgd(0.36), '360 thousand gal/d');
ok('numbers read as people say them: ft², MW and GW, GWh and TWh, Mgal/d');

// 14. The relay's reading of Overpass and ScienceBase, with every server simulated (tools/grid/test_daily.py), including
//     a replay of the first real run, when a months-old partial copy of OpenStreetMap was published as the nation.
const relay = JSON.parse(execFileSync('python3', [join(here, 'test_daily.py')], { encoding: 'utf8' }).trim().split('\n').at(-1));
assert.ok(relay.checks >= 10, `test_daily.py: ${relay.checks} checks`);
ok(`daily relay: ${relay.checks} checks on Overpass divisions, refusals, last good copies and ScienceBase routes`);

// 15. The browser refuses a partial Overpass answer in the relay's words, and reads the relay's divisions back.
const remark = 'runtime error: Query timed out in "query" at line 1 after 241 seconds.';
const pyWhy = py(`from daily import check_answer\nfrom datetime import datetime, timezone\nprint(json.dumps(check_answer(json.load(sys.stdin), ["VA"], datetime(2026, 11, 29, tzinfo=timezone.utc))))`, JSON.stringify({ ...overpass, remark }));
assert.equal(DC.overpassProblem({ ...overpass, remark }), pyWhy);
assert.equal(DC.overpassProblem(overpass), null);
const regions = [['new-england', 'New England', ['CT', 'ME']], ['mountain', 'Mountain', ['AZ']], ['pacific', 'Pacific', ['CA', 'OR']]].map(([id, name, states]) => ({ id, name, states, ok: true, features: 10, osm_base: '2026-11-29T06:00:00Z', read_utc: '2026-11-29T09:41:00Z', server: 'overpass-api.de' }));
assert.equal(DC.coverageNote(regions), null, 'every division fresh: nothing to say');
assert.equal(DC.coverageNote(null), null, 'a browser’s own read has no divisions');
const gaps = [{ ...regions[0], ok: false, carried: true, read_utc: '2026-11-28T09:41:00Z' }, { ...regions[1], ok: false, missing: true, features: 0 }, { ...regions[2], ok: false, missing: true, features: 0 }];
assert.deepEqual(DC.coverageNote(gaps), { text: 'no data yet for Mountain and Pacific · New England kept from Nov 28', missing: 2, of: 3, goneStates: new Map([['AZ', 'Mountain'], ['CA', 'Pacific'], ['OR', 'Pacific']]) });
const lightR = DC.lightSites({ ...js, regions: gaps, complete: false, stale: true, error: 'no good Overpass answer for Mountain (missing)' });
assert.equal(lightR.complete, false); assert.equal(lightR.regions.length, 3);
assert.deepEqual(Object.keys(lightR.regions[0]).sort(), ['carried', 'features', 'id', 'name', 'ok', 'osm_base', 'read_utc', 'states'], 'divisions travel with their states, not the servers’ notes');
assert.equal(DC.lightSites(js).complete, true); assert.equal(DC.lightSites(js).regions, null);
ok('a partial Overpass answer is refused in the relay’s words; the relay’s divisions read back as one line on what is missing');

console.log(`data centers: ${n} checks passed`);
