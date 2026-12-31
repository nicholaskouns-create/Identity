// Did the grid itself stumble before this building went dark? Grid's Texas disturbance detector, unmodified, run on
// what one phone heard. Its step test does not depend on 60 Hz. A clean trace proves nothing either way.
import { detect } from './disturbance.js';
export function before(trace, bin = 5) {
  const m = new Map(); for (const p of trace) if (p.f !== null) { const k = Math.floor(p.t / bin); m.has(k) ? m.get(k).push(p.f) : m.set(k, [p.f]); }
  const h = [...m].filter(([, v]) => v.length >= 3).sort((a, b) => a[0] - b[0]).map(([k, v]) => ({ t: k * bin * 1000, f: v.sort((a, b) => a - b)[v.length >> 1] }));
  const e = detect(h, { stepHz: 0.05 }); return e.length ? { heard: true, direction: e.at(-1).direction, hz: Math.abs(e.at(-1).stepHz) } : { heard: false };
}
