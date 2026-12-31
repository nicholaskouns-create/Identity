// Power state, backup time, agreement between phones, and the outage record.
const iso = (t) => new Date(t).toISOString();
// Two missed charging readings are needed, so a jiggled cable does not raise an alarm.
export function powerState({ charging = null, hum = null, manual = null }) {
  if (manual) return { state: manual, why: 'reported by a person' };
  if (charging === true) return { state: 'on', why: 'the phone is charging' };
  if (charging === false) return hum === true ? { state: 'unplugged', why: 'not charging, but mains hum is still in the room' } : { state: 'out', why: hum === false ? 'not charging and no mains hum' : 'not charging; hum not checked' };
  if (hum === true) return { state: 'on', why: 'mains hum heard' };
  return { state: 'unknown', why: 'no trustworthy reading' };        // silence alone never means an outage
}
const pos = (x) => typeof x === 'number' && Number.isFinite(x) && x > 0;
export const runtime = {
  // Cylinder: litres of gas = water volume (L) x pressure above reserve (bar). Same rule as psi x tank factor.
  oxygen: ({ litres, bar, reserveBar = 14, flow }) => (pos(litres) && pos(bar) && pos(flow) ? Math.max(0, litres * (bar - reserveBar)) / flow : null),
  battery: ({ wh, watts, usable = 0.8, efficiency = 0.85 }) => (pos(wh) && pos(watts) ? (wh * usable * efficiency / watts) * 60 : null),
  // Fridge: only the holdover on this fridge's own label. No default exists, so none is offered.
  fridge: ({ holdoverHours }) => (pos(holdoverHours) ? holdoverHours * 60 : null),
};
export function countdown(items, since, now) {
  return items.map((i) => { const m = runtime[i.kind](i); return { ...i, minutes: m, endsAt: m === null ? null : since + m * 6e4, left: m === null ? null : m - (now - since) / 6e4 }; })
    .sort((a, b) => (a.endsAt ?? -1) - (b.endsAt ?? -1));          // unknown first: it needs a person now
}
// ---- agreement. Phones on one strip fail together, so witnesses are counted by circuit and by building.
export function agree(reports, { toleranceMs = 120000 } = {}) {
  const ev = reports.filter((r) => r.state === 'out').map((r) => ({ ...r, t: r.t - (r.clockOffsetMs || 0) })).sort((a, b) => a.t - b.t), groups = [];
  for (const e of ev) { const g = groups[groups.length - 1]; if (g && e.t - g[0].t <= toleranceMs) g.push(e); else groups.push([e]); }
  return groups.map((g) => {
    const sites = new Set(g.map((r) => r.site)), circuits = new Set(g.map((r) => r.site + '|' + (r.circuit || '?'))), still = reports.filter((r) => r.state === 'on' && Math.abs(r.t - g[0].t) <= 6e5);
    const same = still.filter((r) => sites.has(r.site)).length;
    const scope = sites.size >= 2 ? 'area' : circuits.size >= 2 ? 'building' : 'one circuit';
    return { t: g[0].t, scope, phones: g.length, circuits: circuits.size, sites: [...sites], contradictedBy: same, text: sites.size >= 2 ? `${sites.size} buildings lost power together` : circuits.size >= 2 ? (same ? 'part of the building lost power' : 'the whole building appears to be out; other buildings unknown') : 'one circuit or one plug; check the breaker' };
  });
}
// ---- one text message, for when the internet is down and the mobile network is not.
const crc = (s) => { let c = 0xffff; for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; } return c.toString(16).padStart(4, '0'); };
const tok = (s) => String(s || '?').toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 20);
export function toSms(r) { const b = `PW1 ${tok(r.site)} ${tok(r.circuit)} ${r.state === 'out' ? 'OUT' : 'ON'} ${iso(r.t).slice(0, 19)}Z ${(r.sha256 || '').slice(0, 12) || '-'}`; return `${b} ${crc(b)}`; }
export function fromSms(s) {
  const m = /PW1 (\S+) (\S+) (OUT|ON) (\S+Z) (\S+) ([0-9a-f]{4})/.exec(String(s)); if (!m) return { ok: false, reason: 'not a power message' };
  if (crc(m[0].slice(0, -5)) !== m[6]) return { ok: false, reason: 'the message was altered or cut' };
  const t = Date.parse(m[4]); if (!Number.isFinite(t)) return { ok: false, reason: 'bad time' };
  return { ok: true, site: m[1], circuit: m[2], state: m[3].toLowerCase(), t, sha: m[5], proven: false };
}
// ---- the record. Time nobody was watching is reported as unwatched, never as power on.
export function record(events, now) {
  const e = [...events].sort((a, b) => a.t - b.t), outs = []; let on = 0, out = 0, unknown = 0, promise = null;
  e.forEach((x, i) => {
    const end = i + 1 < e.length ? e[i + 1].t : now, d = end - x.t;
    if (x.type === 'promise') { promise = x.promised; }
    const st = x.type === 'promise' ? prevState(e, i) : x.state;
    if (st === 'on') on += d; else if (st === 'out') out += d; else unknown += d;
    if (x.type !== 'promise') {
      const last = outs[outs.length - 1];
      if (x.state === 'out' && !(last && last.end === null)) outs.push({ start: x.t, end: null });
      if (x.state !== 'out' && last && last.end === null) { last.end = x.t; last.known = x.state === 'on'; if (promise && x.state === 'on') last.lateMin = (x.t - promise) / 6e4; promise = null; }
    }
  });
  const done = outs.filter((o) => o.end !== null && o.known), hours = done.map((o) => (o.end - o.start) / 36e5).sort((a, b) => a - b), pr = done.filter((o) => o.lateMin !== undefined);
  return { outages: outs, count: outs.length, hoursOut: out / 36e5, hoursOn: on / 36e5, hoursUnwatched: unknown / 36e5, availability: on + out ? on / (on + out) : null, longest: hours.at(-1) ?? null, durations: hours, promises: { made: pr.length, kept: pr.filter((o) => o.lateMin <= 0).length } };
}
const prevState = (e, i) => { for (let k = i - 1; k >= 0; k--) if (e[k].type !== 'promise') return e[k].state; return 'unknown'; };
// What backup would have covered this share of the outages actually recorded here.
export function backupNeeded(durations, share, { flow = null, litres = null, bar = 137, watts = null } = {}) {
  if (!durations.length) return null; const s = [...durations].sort((a, b) => a - b), h = s[Math.min(s.length - 1, Math.ceil(share * s.length) - 1)];
  const per = pos(flow) && pos(litres) ? runtime.oxygen({ litres, bar, flow }) / 60 : null;
  return { hours: h, outages: s.length, cylinders: per ? Math.ceil(h / per) : null, batteryWh: pos(watts) ? Math.ceil(h * watts / (0.8 * 0.85)) : null, thin: s.length < 20 };
}
