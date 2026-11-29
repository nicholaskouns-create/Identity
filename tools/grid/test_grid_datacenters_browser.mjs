// Headless browser check of Grid's data centers, and electricity and water by county, in the real app.
// Publisher responses are synthetic fixtures made here to exercise the integration; they are never presented as
// measurements. Serve the repository first:  python3 -m http.server 8765 --bind 127.0.0.1
//   node tools/grid/test_grid_datacenters_browser.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const base = process.env.GRID_TEST_URL || 'http://127.0.0.1:8765/grid/';
const power = JSON.parse(fs.readFileSync(join(root, 'grid', 'data', 'county-power.json'), 'utf8'));
const atlas = JSON.parse(fs.readFileSync(join(root, 'grid', 'data', 'us-counties-10m.json'), 'utf8'));

// Synthetic fixtures. Three sites in Loudoun County, VA, one in Dallas County, TX, one in Maricopa County, AZ.
const hour = new Date(Date.now() - 2 * 3600e3).toISOString().slice(0, 13);
const site = (id, kind, lon, lat, area, bldg, name) => [id, kind, lon, lat, area, bldg, 0, name, 'Synthetic operator', null, 'Testville', null];
const sites = { schema: 'KKP-GRID-DC-SITES-1.0', generated_utc: new Date().toISOString(), osm_base: '2026-11-29T06:00:00Z', stale: false, error: null, features: 9,
  fields: ['id', 'kind', 'lon', 'lat', 'area_m2', 'buildings_m2', 'parts', 'name', 'operator', 'address', 'city', 'start_date'],
  rows: [site('w1', 'campus', -77.487, 39.02, 300000, 90000, 'Synthetic campus'), site('w2', 'building', -77.46, 39.03, 20000, 20000, 'Synthetic hall'), site('n3', 'point', -77.5, 39.05, 0, 0, 'Synthetic marker'),
    site('w4', 'building', -96.8, 32.8, 40000, 40000, 'Synthetic Dallas'), site('w5', 'building', -112.0, 33.45, 30000, 30000, 'Synthetic Phoenix')] };
const fips = atlas.objects.counties.geometries.map((g) => g.id);
const water = { schema: 'KKP-GRID-WATER-USE-1.0', generated_utc: new Date().toISOString(), source: { title: 'synthetic test fixture' },
  fields: ['fips', 'pop_k', 'total', 'fresh', 'saline', 'ground', 'surface', 'ps', 'do', 'in', 'ir', 'li', 'aq', 'mi', 'pt', 'ir_cu', 'pt_cu'],
  rows: fips.map((f, i) => [f, 50, 100 + (i % 7), 95, 5, 40, 60, 20, 2, 10, 30, 1, 1, 1, 35, 10, null]), check: { ok: true, computed_total_bgal_d: 322, reference_total_bgal_d: 322 } };
const live = { schema: 'KKP-GRID-RELAY-1.0', generated_utc: new Date().toISOString(), isos: {},
  eia: { series: {}, regions: {}, bas: Object.fromEntries(Object.entries(power.ba).map(([b, m]) => [b, [{ t: hour, v: m.avg_mw_2023 * 1.05 }]])) } };

const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const failures = [], styleWarnings = [];
async function open(viewport, sitesBody = sites) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', (e) => failures.push('page: ' + e.message));
  page.on('console', (m) => { if (/\[grid map\]|layers\[\d+\]/.test(m.text())) styleWarnings.push(m.text()); });
  const json = (r, body) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(base.replace(/grid\/$/, ''))) return r.continue();
    if (u.includes('/grid-daily/datacenter-sites.json')) return json(r, sitesBody);
    if (u.includes('/grid-daily/water-use.json')) return json(r, water);
    if (u.includes('/grid-live/live.json')) return json(r, live);
    return r.abort();
  });
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__gridMap && /5\s*sites/.test(document.querySelector('#p-dc')?.innerText || ''), null, { timeout: 60000 });
  return page;
}
try {
  const page = await open({ width: 1440, height: 900 });
  // The map loaded its style (a bad layer expression would stop it), and every site is on it.
  assert.deepEqual(styleWarnings, []);
  assert.equal(await page.evaluate(() => window.__gridMap.getSource('dc').serialize().data.features.length), 5);
  assert.equal(await page.evaluate(() => window.__gridMap.getLayoutProperty('dc-core', 'visibility')), 'visible');
  // Tapping a data center opens its popup, with its county.
  await page.evaluate(() => window.__gridMap.jumpTo({ center: [-77.46, 39.03], zoom: 14, pitch: 0 }));
  await page.waitForFunction(() => window.__gridMap.queryRenderedFeatures(window.__gridMap.project([-77.46, 39.03]), { layers: ['dc-glow'] }).length > 0, null, { timeout: 30000 });
  const px = await page.evaluate(() => { const p = window.__gridMap.project([-77.46, 39.03]), r = window.__gridMap.getCanvas().getBoundingClientRect(); return [r.left + p.x, r.top + p.y]; });
  await page.mouse.click(px[0], px[1]);
  await page.waitForSelector('.maplibregl-popup .pop', { timeout: 10000 });
  const pop = await page.innerText('.maplibregl-popup .pop');
  for (const want of ['Synthetic hall', 'Loudoun, VA', 'OpenStreetMap']) assert.ok(pop.includes(want), `popup lacks ${want}: ${pop}`);
  await page.evaluate(() => { document.querySelectorAll('.maplibregl-popup').forEach((p) => p.remove()); window.__gridMap.jumpTo({ center: [-96, 38], zoom: 4 }); });
  // Electricity this hour: every county gets a value; Loudoun's is its share of PJM at 1.05 × PJM's 2023 average.
  await page.click('#p-dc [data-metric="now"]');
  await page.waitForSelector('#p-dc .ramp');
  const loud = power.rows.find((r) => r[0] === '51107'), pjm = power.ba.PJM.avg_mw_2023 * 1.05;
  const v = await page.evaluate(() => window.__gridMap.getFeatureState({ source: 'countyuse', id: '51107' }).v);
  assert.ok(Math.abs(v - loud[3][0][2] * pjm) < 1e-6 * pjm, `Loudoun now ${v}`);
  assert.equal(await page.evaluate(() => window.__gridMap.getLayoutProperty('countyuse-fill', 'visibility')), 'visible');
  // The data-center model: Virginia's EPRI figure goes to Loudoun, the only Virginia county with sites.
  await page.click('#p-dc [data-metric="dc"]');
  const ref = JSON.parse(fs.readFileSync(join(root, 'grid', 'data', 'datacenter-reference.json'), 'utf8'));
  const dcv = await page.evaluate(() => window.__gridMap.getFeatureState({ source: 'countyuse', id: '51107' }).v);
  assert.ok(Math.abs(dcv - ref.epri.rows.find((r) => r[0] === 'VA')[1] / 1000) < 1e-6);
  // A county, in full.
  await page.click('#p-dc .dcrow');
  await page.waitForSelector('#p-dc .dccard .dcm');
  const card = await page.innerText('#p-dc .dccard');
  assert.equal(await page.locator('#p-dc .dccard .dcm').count(), 4);
  for (const want of ['LOUDOUN, VA', 'MW', 'TWh', 'Mgal/d', 'EPRI', 'Virginia']) assert.ok(card.includes(want), `card lacks ${want}: ${card}`);
  // Water.
  await page.waitForFunction(() => /Mgal\/d/.test(document.querySelector('#p-dc .dccard')?.innerText || ''), null, { timeout: 20000 });
  await page.click('#p-dc [data-metric="water"]');
  const wv = await page.evaluate(() => window.__gridMap.getFeatureState({ source: 'countyuse', id: '51107' }).v);
  assert.equal(wv, water.rows.find((r) => r[0] === '51107')[2]);
  fs.mkdirSync('artifacts', { recursive: true });
  await page.screenshot({ path: 'artifacts/grid-datacenters-desktop.png' });
  // Off clears the colours.
  await page.click('#p-dc [data-metric="off"]');
  assert.equal(await page.evaluate(() => window.__gridMap.getLayoutProperty('countyuse-fill', 'visibility')), 'none');
  // Search finds a data center by name.
  await page.keyboard.press('/'); await page.fill('#palette-q', 'Synthetic hall');
  assert.match(await page.innerText('#palette-res'), /data center[\s\S]*synthetic hall/i);
  await page.keyboard.press('Escape');

  // A phone: the panel fits its sheet without sideways scrolling.
  const phone = await open({ width: 390, height: 844 });
  await phone.click('#sheet-panels'); await phone.waitForTimeout(400);
  await phone.evaluate(() => document.querySelector('#p-dc').scrollIntoView());
  const over = await phone.evaluate(() => { const el = document.querySelector('#p-dc'); return el.scrollWidth - el.clientWidth; });
  assert.ok(over <= 1, `panel overflows by ${over}px`);
  await phone.screenshot({ path: 'artifacts/grid-datacenters-phone.png' });
  // The Sources tab on a phone: one card per source, every field named, nothing wider than the screen.
  await phone.click('#tab-sources');
  await phone.waitForSelector('#src-table tr:nth-child(3) td[data-k="Publisher"]');
  const cards = await phone.evaluate(() => {
    const t = document.querySelector('#src-table'), row = t.querySelectorAll('tr')[3], cell = row.querySelector('td[data-k="Status"]');
    return { head: getComputedStyle(t.querySelector('tr.hd')).display, row: getComputedStyle(row).display, label: getComputedStyle(cell, '::before').content,
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth, width: row.getBoundingClientRect().width };
  });
  assert.equal(cards.head, 'none'); assert.equal(cards.row, 'block'); assert.equal(cards.label, '"Status"');
  assert.ok(cards.over <= 1 && cards.width > 300, `sources cards: ${JSON.stringify(cards)}`);
  await phone.screenshot({ path: 'artifacts/grid-sources-phone.png' });
  // A relay snapshot missing a Census division says so beside the count, and in Sources.
  const regions = ['New England', 'Middle Atlantic', 'East North Central', 'West North Central', 'South Atlantic', 'East South Central', 'West South Central', 'Mountain', 'Pacific']
    .map((name) => ({ id: name.toLowerCase().replace(/ /g, '-'), name, ok: name !== 'Pacific', ...(name === 'Pacific' ? { missing: true, features: 0, states: ['AK', 'CA', 'HI', 'OR', 'WA'] } : { features: 9, osm_base: '2026-11-29T06:00:00Z', read_utc: '2026-11-29T09:41:00Z' }) }));
  const gap = await open({ width: 390, height: 844 }, { ...sites, complete: false, regions, error: 'no good Overpass answer for Pacific (missing)' });
  await gap.click('#sheet-panels'); await gap.waitForTimeout(300);
  const note = await gap.innerText('#p-dc');
  assert.ok(note.includes('These counts cover 8 of 9 Census divisions: no data yet for Pacific.'), note);
  await gap.click('#tab-sources');
  await gap.waitForFunction(() => /8 of 9 Census divisions/.test(document.querySelector('#src-table')?.innerText || ''));
  // ...and a county in the missing division reads "no data yet", not "none mapped".
  const gapDesk = await open({ width: 1440, height: 900 }, { ...sites, complete: false, regions, error: 'no good Overpass answer for Pacific (missing)' });
  await gapDesk.keyboard.press('/'); await gapDesk.fill('#palette-q', 'Los Angeles, CA');
  await gapDesk.waitForFunction(() => /county[\s\S]*los angeles, ca/i.test(document.querySelector('#palette-res')?.innerText || ''));
  await gapDesk.keyboard.press('Enter');
  await gapDesk.waitForFunction(() => /LOS ANGELES, CA/.test(document.querySelector('#p-dc .dccard')?.innerText || ''), null, { timeout: 20000 });
  const la = await gapDesk.innerText('#p-dc .dccard');
  assert.ok(la.includes('no data yet for Pacific') && !la.includes('none in OpenStreetMap'), la);
  assert.deepEqual(failures, []);
  console.log(JSON.stringify({ status: 'PASS', tests: ['style loads', '5 sites drawn', 'site popup', 'county now = share × BA demand', 'EPRI × footprint', 'county card', 'water', 'off', 'search', 'phone fits', 'sources as phone cards', 'missing division named', 'county in a missing division: no data, not zero'], simulation: 'all publisher responses synthetic in this test' }, null, 2));
} finally { await browser.close(); }
