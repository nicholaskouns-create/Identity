// Are these witnesses independent? Method carried over from the Kiliani collation (build_model.py, silences.py):
// manuscripts that share readings share an exemplar, and phones that always fail together share a circuit.
// Silence is counted as silence. A phone that was not reporting is never read as agreeing.
export const wilson = (k, n, z = 1.96) => { if (!n) return [0, 1]; const p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (c - h) / d), Math.min(1, (c + h) / d)]; };
// moments: [{ phoneId: 'out' | 'on' | undefined }] one per outage
// Two phones on one strip can still disagree now and then (a pulled plug), so 'separate' needs the whole 99.5% range under 0.9.
export function kinship(moments) {
  const ids = [...new Set(moments.flatMap((m) => Object.keys(m)))].sort(), pairs = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    let together = 0, opposed = 0, silent = 0;
    for (const m of moments) { const a = m[ids[i]], b = m[ids[j]]; if (a === 'out' && b === 'out') together++; else if ((a === 'out' && b === 'on') || (a === 'on' && b === 'out')) opposed++; else if (a === 'out' || b === 'out') silent++; }
    const n = together + opposed, ci = wilson(together, n);
    pairs.push({ a: ids[i], b: ids[j], together, opposed, silent, affinity: n ? together / n : null, ci, verdict: n < 5 ? 'too few outages to say' : wilson(together, n, 2.81)[1] < 0.9 ? 'separate circuits' : ci[0] > 0.7 ? 'treat as one witness' : 'not settled' });
  }
  return { ids, pairs };
}
// Independent witnesses: the largest group in which every pair has shown itself separate. Unsettled pairs never add one.
export function independent(phones, kin) {
  const sep = new Set(kin.pairs.filter((p) => p.verdict === 'separate circuits').map((p) => p.a + '\n' + p.b)), ok = (a, b) => sep.has(a + '\n' + b) || sep.has(b + '\n' + a);
  let best = phones.length ? 1 : 0; const list = phones.slice(0, 16);
  (function grow(g, from) { best = Math.max(best, g.length); for (let i = from; i < list.length; i++) if (g.every((x) => ok(x, list[i]))) grow([...g, list[i]], i + 1); })([], 0);
  return best;
}
// Who should be called? Outages shared with other buildings point to the utility; outages of one building alone
// point to its own wiring. The land app's idea (compare with a neighbour) brought back to the clinic.
export function whoToCall(moments, siteOf, site) {
  let shared = 0, alone = 0, unseen = 0;
  for (const m of moments) {
    const mine = Object.keys(m).filter((p) => siteOf[p] === site), other = Object.keys(m).filter((p) => siteOf[p] !== site && m[p]);
    if (!mine.some((p) => m[p] === 'out')) continue;
    if (!other.length) unseen++; else if (other.some((p) => m[p] === 'out')) shared++; else alone++;
  }
  const n = shared + alone, ci = wilson(alone, n);
  return { shared, alone, unseen, call: n < 5 ? 'not enough shared history yet' : ci[0] > 0.5 ? 'electrician' : ci[1] < 0.5 ? 'utility' : 'both' };
}
