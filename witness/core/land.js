// Has this land greened more than comparable land nearby? Grid's raster arithmetic plus a comparison plot,
// so a wet year is not mistaken for recovery.
const ratio = (a, b) => (Math.abs(a + b) > 1e-8 ? (a - b) / (a + b) : NaN);
export function change(pair) {
  const n = pair.width * pair.height, out = new Float64Array(n).fill(NaN), b = pair.before, a = pair.after;
  for (let i = 0; i < n; i++) if (b.valid[i] && a.valid[i]) out[i] = ratio(a.bands.nir[i], a.bands.red[i]) - ratio(b.bands.nir[i], b.bands.red[i]);
  return out;
}
// Neighbouring pixels are not independent, so each plot is averaged in blocks and the blocks are the sample.
export function plot(map, width, { x, y, w, h }, block = 5) {
  const v = []; let ok = 0;
  for (let r = y; r + block <= y + h; r += block) for (let c = x; c + block <= x + w; c += block) { let s = 0, n = 0; for (let i = r; i < r + block; i++) for (let j = c; j < c + block; j++) { const q = map[i * width + j]; if (Number.isFinite(q)) { s += q; n++; } } ok += n; if (n >= block * block / 2) v.push(s / n); }
  const m = v.reduce((a, b) => a + b, 0) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1));
  return { mean: m, se: sd / Math.sqrt(v.length), blocks: v.length, clear: ok / (w * h) };
}
export function compare(pair, site, reference, need) {
  const hit = !(site.x + site.w <= reference.x || reference.x + reference.w <= site.x || site.y + site.h <= reference.y || reference.y + reference.h <= site.y);
  if (hit) return { verdict: 'invalid', why: 'the two plots overlap' };
  const m = change(pair), s = plot(m, pair.width, site), r = plot(m, pair.width, reference);
  if (s.blocks < 8 || r.blocks < 8 || s.clear < 0.7 || r.clear < 0.7) return { verdict: 'no answer', why: 'too little clear imagery' };
  const d = s.mean - r.mean, half = 2 * Math.hypot(s.se, r.se);
  return { site: s, reference: r, difference: d, low: d - half, high: d + half, need, verdict: d - half >= need ? 'met' : d + half < need ? 'not met' : 'not settled' };
}
// Same season, year by year, back to `from`: replaces the 100-day search window in Grid.
export async function seasons([lon, lat], { month, from = 2017, to = new Date().getUTCFullYear(), get }) {
  const out = [];
  for (let y = from; y <= to; y++) {
    const a = new Date(Date.UTC(y, month - 1, 1)), b = new Date(Date.UTC(y, month, 0, 23, 59, 59));
    const q = new URLSearchParams({ collections: 'sentinel-2-c1-l2a', bbox: [lon - 0.015, lat - 0.015, lon + 0.015, lat + 0.015].join(','), datetime: `${a.toISOString()}/${b.toISOString()}`, limit: '50' });
    const f = ((await get('https://earth-search.aws.element84.com/v1/search?' + q)).features || []).filter((s) => Number.isFinite(s.properties?.['eo:cloud_cover'])).sort((p, r) => p.properties['eo:cloud_cover'] - r.properties['eo:cloud_cover'])[0];
    out.push({ year: y, scene: f ? f.id : null, time: f ? f.properties.datetime : null, cloud: f ? f.properties['eo:cloud_cover'] : null });
  }
  return out;                                    // a year with no clear scene stays in the list as a gap
}
