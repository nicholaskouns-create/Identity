// Mains hum at 50 or 60 Hz, from Grid's outlet meter (grid/live/enf.js), generalised:
// either nominal, and a wide band so a generator's hum is read instead of refused.
export const HARMONICS = 3;
export function phasors(x, fs, nominal, dt = 0.1) {
  const N = Math.round(fs * dt), out = [];
  for (let s = 0; s + N <= x.length; s += N) {
    let e = 0; const re = new Float64Array(HARMONICS), im = new Float64Array(HARMONICS);
    for (let i = 0; i < N; i++) e += x[s + i] * x[s + i];
    for (let k = 1; k <= HARMONICS; k++) {
      // rotate by recurrence, re-anchored each block so rounding never builds up
      const w = 2 * Math.PI * nominal * k / fs, a = (w * s) % (2 * Math.PI), cw = Math.cos(w), sw = Math.sin(w);
      let c = Math.cos(a), q = Math.sin(a), r = 0, m = 0;
      for (let i = 0; i < N; i++) { const v = x[s + i]; r += v * c; m -= v * q; const t = c * cw - q * sw; q = q * cw + c * sw; c = t; }
      re[k - 1] = r / N; im[k - 1] = m / N;
    }
    out.push({ z: Array.from(re, (r, k) => [r, im[k]]), rms: Math.sqrt(e / N), dt });
  }
  return out;
}
export function estimate(blocks, nominal, { band = 2.5 } = {}) {
  const n = blocks.length; if (n < 10) return { ok: false, level: 0 };
  const dt = blocks[0].dt, rms = blocks.reduce((a, b) => a + b.rms, 0) / n, ests = [];
  for (let k = 0; k < HARMONICS; k++) {
    const h = k + 1; let prev = null, off = 0, amp = 0, amp2 = 0; const p = [];
    for (const b of blocks) {
      const [re, im] = b.z[k], a = Math.hypot(re, im); let q = Math.atan2(im, re) + off;
      if (prev !== null) { while (q - prev > Math.PI) { q -= 2 * Math.PI; off -= 2 * Math.PI; } while (q - prev < -Math.PI) { q += 2 * Math.PI; off += 2 * Math.PI; } }
      p.push(q); prev = q; amp += a; amp2 += a * a;
    }
    const mx = (n - 1) * dt / 2, my = p.reduce((a, b) => a + b, 0) / n; let sxx = 0, sxy = 0;
    p.forEach((q, i) => { const x = i * dt - mx; sxx += x * x; sxy += x * (q - my); });
    const sl = sxy / sxx; let rss = 0; p.forEach((q, i) => { const r = q - my - sl * (i * dt - mx); rss += r * r; });
    const resid = Math.sqrt(rss / (n - 2)), mean = amp / n;
    ests.push({ hz: nominal * h, h, f: nominal + sl / (2 * Math.PI * h), sd: Math.max(1e-7, resid / Math.sqrt(sxx) / (2 * Math.PI * h)), resid, cv: Math.sqrt(Math.max(0, amp2 / n - mean * mean)) / (mean || 1e-12), level: mean / (rms || 1e-12) });
  }
  // A harmonic's phase is unambiguous only while h*|f-nominal| < 1/(2 dt) = 5 Hz.
  let good = ests.filter((e) => e.resid < 0.9 && e.cv < 0.35 && e.level > 0.02 && Math.abs(e.f - nominal) <= Math.min(band, 4 / e.h));
  if (good.length > 1) { const best = good.reduce((a, b) => (a.level > b.level ? a : b)); good = good.filter((e) => Math.abs(e.f - best.f) <= Math.max(0.02, 4 * Math.hypot(e.sd, best.sd))); }
  if (!good.length) return { ok: false, level: 0 };
  let w = 0, fw = 0, level = 0; for (const e of good) { const wi = 1 / (e.sd * e.sd); w += wi; fw += wi * e.f; level += e.level * e.level; }
  return { ok: true, nominal, f: fw / w, sd: Math.sqrt(1 / w), level: Math.sqrt(level), used: good.map((e) => e.hz) };
}
// One reading per `step` seconds. The nominal with the stronger hum wins: a 50 Hz grid leaks weakly
// into the 60 Hz references and would otherwise alias into a false 60 Hz reading.
export function track(x, fs, { win = 2, step = 1, nominal = null } = {}) {
  const P = (nominal ? [nominal] : [50, 60]).map((n) => [n, phasors(x, fs, n)]), W = Math.round(win / 0.1), S = Math.round(step / 0.1), tr = [];
  for (let i = 0; i + W <= P[0][1].length; i += S) {
    const c = P.map(([n, b]) => estimate(b.slice(i, i + W), n)).filter((r) => r.ok).sort((a, b) => b.level - a.level)[0];
    tr.push({ t: (i + W / 2) * 0.1, f: c ? c.f : null, nominal: c ? c.nominal : null, sd: c ? c.sd : null, level: c ? c.level : 0 });
  }
  return tr;
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
export function signature(trace) {
  const f = trace.filter((p) => p.f !== null).map((p) => p.f); if (f.length < 8) return null;
  const d = f.slice(1).map((v, i) => Math.abs(v - f[i]));
  return { f: med(f), jitter: Math.log10(Math.max(1e-5, med(d))), n: f.length };
}
// Mains or generator, learned from this site's own labelled readings; never a universal threshold.
export function classify(sig, labelled) {
  const G = {}; for (const l of labelled) (G[l.label] ||= []).push(l.sig);
  if (!sig || !G.mains || !G.generator || G.mains.length < 3 || G.generator.length < 3) return { label: 'unknown', why: 'needs 3 labelled readings of each' };
  const sc = (g) => { const m = (k) => g.reduce((a, b) => a + b[k], 0) / g.length, s = (k, fl) => Math.max(fl, Math.sqrt(g.reduce((a, b) => a + (b[k] - m(k)) ** 2, 0) / g.length)); return ((sig.f - m('f')) / s('f', 0.05)) ** 2 + ((sig.jitter - m('jitter')) / s('jitter', 0.15)) ** 2; };
  const a = sc(G.mains), b = sc(G.generator);
  if (Math.min(a, b) > 25 || Math.abs(a - b) < 6) return { label: 'unknown', why: 'does not clearly match either' };
  return { label: a < b ? 'mains' : 'generator', distance: Math.min(a, b) };
}
// Do two traces come from the same grid at the same moment, and how far apart are the two clocks?
// Established method (Grigoras 2005; Li et al. 2017, "natural timestamps"). Each trace is smoothed over 5 s and
// has its 40 s mean removed, because slow drifts of unrelated grids can look alike.
function shape(T) {
  const p = T.filter((q) => q.f !== null).map((q) => [Math.round(q.t), q.f]), m = new Map(p), out = new Map();
  const mean = (t, h) => { let s = 0, n = 0; for (let k = -h; k <= h; k++) { const v = m.get(t + k); if (v !== undefined) { s += v; n++; } } return n >= h ? s / n : null; };
  for (const [t] of p) { const a = mean(t, 2), b = mean(t, 20); if (a !== null && b !== null) out.set(t, a - b); }
  return out;
}
const acf = (m, K) => { const v = [...m.values()], mu = v.reduce((a, b) => a + b, 0) / v.length, r = []; for (let k = 0; k <= K; k++) { let s = 0, n = 0; for (const [t, x] of m) { const y = m.get(t + k); if (y !== undefined) { s += (x - mu) * (y - mu); n++; } } r.push(n ? s / n : 0); } return r.map((x) => x / r[0]); };
export function align(A, B, { maxLag = 120, minN = 120 } = {}) {
  const a = shape(A), b = shape(B), r = [];
  if (a.size < minN || b.size < minN) return { same: false, reason: `needs at least ${minN} seconds of clear hum from each phone` };
  // Bartlett: how much unrelated traces this smooth would correlate by chance.
  const ra = acf(a, 40), rb = acf(b, 40); let infl = 1; for (let k = 1; k <= 40; k++) infl += 2 * ra[k] * rb[k]; infl = Math.max(1, infl);
  for (let L = -maxLag; L <= maxLag; L++) {
    let n = 0, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0;
    for (const [t, x] of a) { const y = b.get(t + L); if (y === undefined) continue; n++; sa += x; sb += y; aa += x * x; bb += y * y; ab += x * y; }
    if (n < minN) continue; const c = (ab - sa * sb / n) / Math.sqrt((aa - sa * sa / n) * (bb - sb * sb / n)); if (Number.isFinite(c)) r.push({ lag: L, r: c, n, z: c / Math.sqrt(infl / n) });
  }
  if (!r.length) return { same: false, reason: `needs ${minN} seconds of overlap` };
  r.sort((x, y) => y.z - x.z); const top = r[0], next = r.find((q) => Math.abs(q.lag - top.lag) > 8) || { r: 0, z: 0 };
  return { same: top.z > 5 && top.z > 1.4 * next.z, clockOffset: top.lag, r: top.r, runnerUp: next.r, seconds: top.n, z: top.z };
}
