import { track, align, signature, classify } from './core/hum.js';
import { powerState, countdown, agree, toSms, fromSms, record, backupNeeded } from './core/power.js';
import { kinship, independent, whoToCall } from './core/kinship.js';
import { seal } from './core/seal.js';
import { before } from './core/foresight.js';
import { checkpoint, holds, newSeed } from './core/quantum-safe.js';
import { change, compare } from './core/land.js';
const $ = (i) => document.getElementById(i), E = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), H = 36e5;
const KEY = 'power-witness-1', ZERO = '0'.repeat(64);
const when = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const span = (m) => (m < 1 ? 'under 1 min' : m < 60 ? `${Math.floor(m)} min` : `${Math.floor(m / 60)} h ${String(Math.floor(m % 60)).padStart(2, '0')} min`);
const hrs = (h) => (h < 1 ? `${Math.round(h * 60)} min` : `${+h.toFixed(1)} h`);

// ---------------------------------------------------------------- state
function practice() {
  const now = Date.now(), ev = [], durations = [1.2, 0.6, 3.5, 2.1, 0.8, 6.4, 1.7, 2.6]; let t = now - 21 * 24 * H;
  ev.push({ t, state: 'on' });
  durations.forEach((d, i) => { const a = now - (20 - i * 2.4) * 24 * H; ev.push({ t: a, state: 'out' }); if (i % 3 === 1) ev.push({ t: a + 0.2 * H, type: 'promise', promised: a + (i === 4 ? 2 : 1.5) * H }); ev.push({ t: a + d * H, state: 'on' }); if (i === 3) ev.push({ t: a + (d + 3) * H, state: 'unknown' }, { t: a + (d + 15) * H, state: 'on' }); });
  ev.push({ t: now - 25 * 6e4, state: 'out' });
  const moments = Array.from({ length: 16 }, (_, i) => { const m = i % 5 === 4 ? { 'Ward A': 'out', 'Ward B': 'out', Pharmacy: 'on', School: 'on' } : i % 7 === 3 ? { 'Ward A': 'on', 'Ward B': 'on', Pharmacy: 'out', School: 'on' } : { 'Ward A': 'out', 'Ward B': 'out', Pharmacy: 'out', School: 'out' }; if (i % 6 === 5) delete m.Pharmacy; return { t: 0, seen: m }; });
  return { drill: true, site: 'Practice clinic', circuit: 'Ward A', events: ev, chain: [], labelled: [], reports: [], moments, siteOf: { 'Ward A': 'c', 'Ward B': 'c', Pharmacy: 'c', School: 's' },
    equip: [{ kind: 'oxygen', name: 'Oxygen, maternity', litres: 10, bar: 137, flow: 5 }, { kind: 'battery', name: 'Battery, suction', wh: 1000, watts: 90 }, { kind: 'fridge', name: 'Vaccine fridge', holdoverHours: 20 }] };
}
const blank = () => ({ drill: false, site: '', circuit: '', events: [], chain: [], labelled: [], reports: [], moments: [], siteOf: {}, equip: [] });
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || practice(); } catch { S = practice(); }
const seen = () => S.moments.map((m) => m.seen);
// A page that was closed was not watching. An outage stays open, so its countdown survives a restart.
if (!S.drill) { const p = [...S.events].reverse().find((e) => e.type !== 'promise'); if (p?.state === 'on') S.events.push({ t: Math.max(p.t, S.seenAt || p.t), state: 'unknown', how: 'the page was closed' }); }
const keep = () => { if (!S.drill) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { $('chk').textContent = 'This browser is not saving the record. Export it before closing.'; } };
const power = () => { for (let i = S.events.length - 1; i >= 0; i--) if (S.events[i].type !== 'promise') return S.events[i]; return null; };

// Entries are signed one at a time, in order.
let line = Promise.resolve();
const signAll = () => (line = line.then(async () => { while (S.chain.length < S.events.length) { const mine = S, i = mine.chain.length, r = await KKPReceipt.sign('power-witness', { ...mine.events[i], site: mine.site, circuit: mine.circuit, practice: mine.drill }, { prevSha256: mine.chain.at(-1)?.sha256 || ZERO }); if (mine !== S) return; S.chain.push(r); } keep(); drawRecord(); drawSms(); }).catch((e) => { $('chk').textContent = 'Signing is unavailable here: ' + e.message; }));
function add(e) { S.events.push(e); keep(); signAll(); draw(); }

// ---------------------------------------------------------------- watching
let watching = false, bat = null, mic = null, buf = [], heard = false, lastHum = null, alarm = null, ac = null, lock = null, humTimer;
function setState(state, why) {
  $('why').textContent = why; const p = power();
  // A person who reported an outage is not overruled by a sensor; only a person can end it.
  if (p?.state === 'out' && (p.how === 'reported by a person' || state === 'unplugged')) { if (state === 'on') $('why').textContent = `Since ${when(p.t)}. This phone senses power. Tap “Power is back” if it is.`; return; }
  if (state === 'unplugged') { $('state').textContent = 'Phone unplugged'; $('field').dataset.s = 'unknown'; return; }
  if (!p || p.state !== state) { add({ t: Date.now(), state, how: why }); if (state === 'out') sound(); else hush(); $('why').textContent = why; }
}
function sound() { hush(); $('hush').hidden = false; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); const beep = () => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.3, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.5); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.5); }; beep(); alarm = setInterval(beep, 1200); } catch { /* no sound in this browser; the red field still shows */ } navigator.vibrate?.([400, 200, 400]); }
function hush() { clearInterval(alarm); alarm = null; $('hush').hidden = true; }
async function listen() {
  mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  ac ||= new (window.AudioContext || window.webkitAudioContext)(); await ac.resume(); await ac.audioWorklet.addModule('core/tap-worklet.js');
  const n = new AudioWorkletNode(ac, 'tap'), z = ac.createGain(); z.gain.value = 0; ac.createMediaStreamSource(mic).connect(n); n.connect(z).connect(ac.destination);
  n.port.onmessage = (e) => { buf.push(e.data); if (buf.length > 60 * ac.sampleRate / 4800) buf.shift(); };
}
const join = (a) => { const o = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
function humNow(secs = 5) { if (!mic || !ac) return null; const n = Math.ceil(secs * ac.sampleRate / 4800); if (buf.length < n) return null; const tr = track(join(buf.slice(-n)), ac.sampleRate), ok = tr.filter((p) => p.f !== null).length / tr.length; if (ok > 0.6) { heard = true; return true; } return heard && ok < 0.2 ? false : null; } // absence counts only where hum was heard before
function judge() {
  if (!watching) return;
  const now = Date.now(); if (S.seenAt && now - S.seenAt > 9e4 && power()?.state === 'on') add({ t: S.seenAt, state: 'unknown', how: 'the phone was asleep' }); S.seenAt = now; keep();
  lastHum = humNow(); const r = powerState({ charging: bat ? bat.charging : null, hum: lastHum });
  if (r.state === 'unknown') { $('why').textContent = bat || mic ? 'Watching, with no trustworthy reading yet. If the lights go out, tap “Power is out”.' : 'This browser cannot sense power. If the lights go out, tap “Power is out”.'; return; }
  let extra = ''; if (r.state === 'out' && power()?.state === 'on' && mic) { const b = before(track(join(buf), ac.sampleRate)); if (b.heard) extra = ' The grid’s frequency jumped just before, which points to the wider grid.'; }
  setState(r.state, r.why[0].toUpperCase() + r.why.slice(1) + '.' + extra);
}
$('watch').onclick = async () => {
  if (S.drill) startReal();
  if (watching) { watching = false; clearInterval(humTimer); mic?.getTracks().forEach((t) => t.stop()); mic = null; buf = []; lock?.release?.().catch(() => {}); $('watch').textContent = 'Start watching'; add({ t: Date.now(), state: 'unknown', how: 'stopped watching' }); $('why').textContent = 'Stopped. Time from now on is recorded as unwatched.'; return; }
  watching = true; S.seenAt = Date.now(); $('watch').textContent = 'Stop watching'; $('why').textContent = 'Starting. This phone may ask to use the microphone; the sound stays on the phone.';
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); await ac.resume(); } catch { /* alarm will be silent */ }
  try { bat = await navigator.getBattery(); let w; bat.addEventListener('chargingchange', () => { clearTimeout(w); w = setTimeout(judge, 4000); }); } catch { bat = null; }
  try { await listen(); } catch { mic = null; }
  try { lock = await navigator.wakeLock.request('screen'); } catch { lock = null; }
  if (!watching) return; judge(); humTimer = setInterval(judge, 5000);
};
addEventListener('visibilitychange', async () => { if (watching && document.visibilityState === 'visible') { try { lock = await navigator.wakeLock.request('screen'); } catch { /* screen may sleep */ } } });
$('report').onclick = () => { const out = power()?.state === 'out'; if (watching && out && bat && !bat.charging) { $('why').textContent = 'Recorded, but this phone is still not charging. Check the socket.'; } hush(); add({ t: Date.now(), state: out ? 'on' : 'out', how: 'reported by a person' }); if (!out) sound(); };
$('hush').onclick = hush;
function startReal() { S = blank(); $('site').value = ''; $('circuit').value = ''; keep(); draw(); }
$('clear').onclick = () => { hush(); startReal(); location.hash = '#clinic'; $('site').focus(); };
for (const k of ['site', 'circuit']) { $(k).value = S[k]; $(k).oninput = () => { S[k] = $(k).value; keep(); drawSms(); }; }

// ---------------------------------------------------------------- clinic
const STEPS = {
  en: ['Check every patient on powered equipment first.', 'Move concentrator patients to cylinder oxygen, at the flow the clinician ordered.', 'Keep the vaccine fridge shut. Put a “do not open” sign on it.', 'Read the fridge thermometer. Vaccines need +2 to +8 °C. If it leaves that range, set them aside, mark “do not use”, and call the immunisation office.', 'Run a generator only outdoors, away from doors and windows.', 'Before the first clock above runs out, call for more supplies or start the transfer.'],
  fr: ['Vérifiez d’abord chaque patient relié à un appareil électrique.', 'Passez les patients sous concentrateur à l’oxygène en bouteille, au débit prescrit.', 'Gardez le réfrigérateur à vaccins fermé. Affichez « Ne pas ouvrir ».', 'Lisez le thermomètre. Les vaccins doivent rester entre +2 et +8 °C. Sinon, mettez-les de côté, marquez « Ne pas utiliser » et appelez le service de vaccination.', 'Utilisez le générateur uniquement dehors, loin des portes et des fenêtres.', 'Avant la fin du premier compte à rebours, demandez du matériel ou commencez le transfert.'],
  es: ['Revise primero a cada paciente conectado a un equipo eléctrico.', 'Pase a los pacientes con concentrador a oxígeno en cilindro, con el flujo indicado.', 'Mantenga cerrado el refrigerador de vacunas. Ponga un cartel de «No abrir».', 'Lea el termómetro. Las vacunas necesitan de +2 a +8 °C. Si sale de ese rango, sepárelas, márquelas «No usar» y llame a la oficina de vacunación.', 'Use el generador solo al aire libre, lejos de puertas y ventanas.', 'Antes de que termine el primer reloj, pida suministros o inicie el traslado.'],
  sw: ['Kwanza angalia kila mgonjwa anayetumia kifaa cha umeme.', 'Wahamishe wagonjwa wa mashine ya oksijeni kwenye mtungi, kwa kiwango alichoagiza mtaalamu.', 'Weka friji ya chanjo ikiwa imefungwa. Bandika tangazo «Usifungue».', 'Soma kipimajoto. Chanjo zinahitaji +2 hadi +8 °C. Zikitoka kiwango hicho, zitenge, andika «Usitumie», na upigie ofisi ya chanjo.', 'Tumia jenereta nje tu, mbali na milango na madirisha.', 'Kabla saa ya kwanza haijaisha, omba vifaa zaidi au anza kumhamisha mgonjwa.'] };
function lang() { const l = $('lang').value; $('steps').lang = l; $('steps').innerHTML = STEPS[l].map((s) => `<li>${E(s)}</li>`).join(''); $('langnote').textContent = l === 'en' ? 'Reviewed by Nicholas Kouns, DO, 31 December 2026. Your clinic’s own plan comes first.' : 'Draft translation. A clinician who speaks this language must check it before use.'; }
$('lang').onchange = lang;
const FIELDS = { oxygen: [['name', 'Name', 'text', 'Oxygen, ward'], ['litres', 'Cylinder size, litres of water', 'number'], ['bar', 'Pressure on the gauge', 'number'], ['unit', 'Gauge reads in', 'unit'], ['flow', 'Total flow, L/min', 'number']], battery: [['name', 'Name', 'text', 'Battery'], ['wh', 'Battery size, Wh', 'number'], ['watts', 'Equipment draw, W', 'number']], fridge: [['name', 'Name', 'text', 'Vaccine fridge'], ['holdoverHours', 'Holdover on its label, hours', 'number']] };
function fields() { $('kindfields').innerHTML = FIELDS[$('kind').value].map(([k, l, t, v]) => `<label>${l}${t === 'unit' ? `<select id="f-${k}"><option>bar</option><option>psi</option></select>` : `<input id="f-${k}" type="${t}" ${t === 'number' ? 'min="0" step="any" inputmode="decimal"' : `value="${v}" maxlength="40"`} ${k === 'holdoverHours' ? '' : 'required'}>`}</label>`).join(''); }
$('kind').onchange = fields;
$('addform').onsubmit = (e) => { e.preventDefault(); if (S.drill) { startReal(); } const o = { kind: $('kind').value }; for (const [k, , t] of FIELDS[o.kind]) { const v = $('f-' + k).value; if (t === 'number') { if (v !== '') o[k] = +v; } else o[k] = v; } if (o.unit === 'psi') o.bar *= 0.0689476; delete o.unit; S.equip.push(o); keep(); fields(); draw(); };
function drawClocks() {
  const p = power(), out = p?.state === 'out', now = Date.now(), c = countdown(S.equip, out ? p.t : now, now);
  $('clocks').innerHTML = c.map((i) => `<div><small>${E(i.name)}</small><b>${i.left === null ? 'Unknown' : i.left <= 0 ? 'Used up' : span(i.left)}</b><small>${i.left === null ? 'Enter the holdover on its label' : i.left <= 0 ? 'Act now' : out ? 'until ' + when(i.endsAt) : 'if power failed now'}</small></div>`).join('') || '<div><small>Add oxygen, batteries and the fridge below to see how long each lasts.</small></div>';
}
function drawEquip() { $('equip').innerHTML = S.equip.map((i, n) => `<div class="eq"><span><b>${E(i.name)}</b><br><span class="soft">${i.kind === 'oxygen' ? `${i.litres} L at ${Math.round(i.bar)} bar, ${i.flow} L/min` : i.kind === 'battery' ? `${i.wh} Wh running ${i.watts} W` : i.holdoverHours ? `${i.holdoverHours} h holdover` : 'holdover not entered'}</span></span><button data-n="${n}" aria-label="Remove ${E(i.name)}">Remove</button></div>`).join('') || '<p class="soft">Nothing added yet.</p>'; }
$('equip').onclick = (e) => { const n = e.target.dataset.n; if (n !== undefined) { S.equip.splice(+n, 1); keep(); draw(); } };
function drawSms() { const p = power(); $('sms').textContent = p && p.state !== 'unknown' ? toSms({ site: S.site, circuit: S.circuit, state: p.state, t: p.t, sha256: S.chain[S.events.indexOf(p)]?.sha256 }) : 'A text appears here after the first power reading.'; $('copysms').disabled = !p || p.state === 'unknown'; }
$('copysms').onclick = async () => { try { await navigator.clipboard.writeText($('sms').textContent); $('copysms').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('sms')); $('copysms').textContent = 'Selected: copy it now'; } setTimeout(() => ($('copysms').textContent = 'Copy the text'), 2500); };

// ---------------------------------------------------------------- other phones
function drawPhones() {
  const p = power(), mine = p ? [{ site: S.site || 'this clinic', circuit: S.circuit, state: p.state, t: p.t }] : [], g = agree([...mine, ...S.reports]).at(-1), k = kinship(seen()), ids = k.ids;
  $('verdict').textContent = g ? g.text[0].toUpperCase() + g.text.slice(1) + '.' : 'No outage reported by any phone.';
  const w = whoToCall(seen(), S.siteOf, 'c'), n = w.shared + w.alone;
  $('call').textContent = w.call === 'not enough shared history yet' ? 'After five shared outages, this will suggest whether to call the utility or an electrician.' : `${w.shared} of ${n} past outages also hit another building. ${w.call === 'utility' ? 'That points to the utility.' : w.call === 'electrician' ? 'Most stayed in this building, which points to its own wiring: call an electrician.' : 'Both the utility and this building’s wiring are worth checking.'}`;
  $('pairs').innerHTML = k.pairs.map((q) => `<div><span><b>${E(q.a)} and ${E(q.b)}</b><br><span class="soft">failed together ${q.together}, separately ${q.opposed}, one silent ${q.silent}</span></span><span>${q.verdict}</span></div>`).join('') || '<p class="soft">No shared history yet. Add texts from other phones to build it.</p>';
  $('pairnote').textContent = ids.length ? `${ids.length} phones, counted as ${independent(ids, k)} independent witness${independent(ids, k) === 1 ? '' : 'es'}.` : '';
}
$('readsms').onclick = () => {
  const r = fromSms($('smsin').value); if (!r.ok) { $('smsout').textContent = r.reason[0].toUpperCase() + r.reason.slice(1) + '.'; return; }
  if (S.reports.some((x) => x.site === r.site && x.circuit === r.circuit && x.t === r.t && x.state === r.state)) { $('smsout').textContent = 'Already added.'; return; }
  S.reports.push(r); const id = `${r.site} ${r.circuit}`, me = `${S.site || 'this clinic'} ${S.circuit}`.trim();
  if (!S.drill) { S.siteOf[id] = r.site === toSms({ site: S.site, t: 0 }).split(' ')[1] ? 'c' : r.site; S.siteOf[me] = 'c';
    const outs = S.events.filter((e) => e.state === 'out'); // An OUT text belongs to the outage at its time. An ON text received during my outage says that phone still has power.
    const mineNow = power()?.state === 'out' ? power().t : null, t = r.state === 'out' ? r.t : mineNow;
    if (t !== null && !(r.state === 'on' && r.t > t)) { let m = S.moments.find((q) => Math.abs(q.t - t) < 12e4); if (!m) { m = { t, seen: {} }; S.moments.push(m); const a = outs.some((e) => Math.abs(e.t - t) < 12e4) ? 'out' : stateAt(t); if (a) m.seen[me] = a; } m.seen[id] = r.state; } }
  $('smsin').value = ''; $('smsout').textContent = `Added: ${r.site} ${r.circuit}, power ${r.state === 'out' ? 'out' : 'on'} at ${when(r.t)}.`; keep(); drawPhones();
};
const stateAt = (t) => { let s = null; for (const e of S.events) if (e.type !== 'promise' && e.t <= t) s = e.state; return s === 'on' || s === 'out' ? s : undefined; };
async function hear(file) { const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 8000, 8000), a = await c.decodeAudioData(await file.arrayBuffer()); return track(a.getChannelData(0), a.sampleRate, { win: 4 }); }
function plotHum(A, B, off) {
  const w = Math.max(300, $('humplot').clientWidth), h = 190, all = [...A, ...B].filter((p) => p.f !== null); if (!all.length) { $('humplot').innerHTML = ''; return; }
  const lo = Math.min(...all.map((p) => p.f)), hi = Math.max(...all.map((p) => p.f)), T = Math.max(A.at(-1).t, B.at(-1).t), path = (P, o, c) => `<polyline fill="none" stroke="${c}" stroke-width="2" points="${P.filter((p) => p.f !== null).map((p) => `${((p.t - o) / T * w).toFixed(1)},${(h - 24 - (p.f - lo) / (hi - lo || 1) * (h - 50)).toFixed(1)}`).join(' ')}"/>`;
  $('humplot').innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Grid frequency heard by both phones">${path(A, 0, 'var(--link)')}${path(B, off, 'var(--stop)')}<text x="4" y="16" font-size="14" fill="var(--link)">Phone A</text><text x="76" y="16" font-size="14" fill="var(--stop)">Phone B${off ? ', shifted to match' : ''}</text><text x="4" y="${h - 4}" font-size="13" fill="var(--soft)">${lo.toFixed(3)} to ${hi.toFixed(3)} Hz over ${Math.round(T / 60)} min</text></svg>`;
}
function tell(A, B, sim) { const r = align(A, B); plotHum(A, B, r.same ? r.clockOffset : 0); $('humout').textContent = (sim ? 'Simulated: ' : '') + (r.same ? `these recordings match. ${r.clockOffset === 0 ? 'They line up from the start.' : `Phone B’s recording is ${Math.abs(r.clockOffset)} seconds ${r.clockOffset > 0 ? 'behind' : 'ahead of'} phone A’s.`}` : r.reason ? `no answer; it ${r.reason}.` : 'no clear match. They may be from different grids or times, or too noisy to tell.'); }
$('cmp').onclick = async () => { const a = $('fa').files[0], b = $('fb').files[0]; if (!a || !b) { $('humout').textContent = 'Choose a recording from each phone.'; return; } $('humout').textContent = 'Listening for the grid…'; await new Promise((r) => setTimeout(r, 30)); try { tell(await hear(a), await hear(b)); } catch { $('humout').textContent = 'One of those files could not be read as sound.'; } };
$('cmpdemo').onclick = () => { const g = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random()); let v = 0; const G = Array.from({ length: 760 }, () => 50 + (v += -v * 0.02 + 0.004 * g())), o = 10 + Math.floor(Math.random() * 60), P = (s) => Array.from({ length: 600 }, (_, i) => ({ t: i, f: G[s + i] + 0.004 * g() })); tell(P(80), P(80 - o), true); };

// ---------------------------------------------------------------- record
function drawRecord() {
  const now = Date.now(), r = record(S.events, now), T = r.hoursOn + r.hoursOut + r.hoursUnwatched;
  $('rechead').textContent = r.count ? `${r.count} outage${r.count > 1 ? 's' : ''}, ${hrs(r.hoursOut)} without power` : 'No outages recorded yet';
  const t0 = S.events[0]?.t || now, st = S.events.filter((e) => e.type !== 'promise');
  $('bar').innerHTML = st.map((e, i) => `<i style="width:${((st[i + 1]?.t || now) - e.t) / (now - t0 || 1) * 100}%;background:${e.state === 'out' ? 'var(--stop)' : e.state === 'on' ? 'var(--go)' : 'repeating-linear-gradient(45deg,var(--rule) 0 4px,transparent 4px 8px)'}"></i>`).join('');
  $('barnote').textContent = T ? `${when(t0)} to now. Green is power on, red is out, striped is time nobody was watching.` : 'Start watching to begin the record.';
  $('nums').innerHTML = [[r.availability === null ? '–' : (r.availability * 100).toFixed(1) + '%', 'of watched time with power'], [r.longest === null ? '–' : hrs(r.longest), 'longest finished outage'], [hrs(r.hoursUnwatched), 'unwatched'], [r.promises.made ? `${r.promises.kept} of ${r.promises.made}` : '–', 'utility promises kept']].map(([b, l]) => `<div><b>${b}</b><span class="soft">${l}</span></div>`).join('');
  const ox = S.equip.find((e) => e.kind === 'oxygen'), ba = S.equip.find((e) => e.kind === 'battery'), n = backupNeeded(r.durations, +$('share').value, { flow: ox?.flow, litres: ox?.litres, watts: ba?.watts });
  $('enough').textContent = n ? `${hrs(n.hours)} of backup` : 'No finished outages yet'; $('enoughnote').textContent = n ? [n.cylinders ? `${n.cylinders} full ${ox.litres} L oxygen cylinder${n.cylinders > 1 ? 's' : ''} at 137 bar for ${ox.flow} L/min.` : '', n.batteryWh ? `${n.batteryWh.toLocaleString()} Wh of battery for ${ba.watts} W.` : '', `Based on ${n.outages} outages${n.thin ? '; too few to plan on yet' : ''}. A longer one can always come.`].filter(Boolean).join(' ') : '';
  $('events').innerHTML = S.events.map((e, i) => [e, i]).slice(-12).reverse().map(([e, i]) => `<div><span><b>${e.type === 'promise' ? `Utility promised ${when(e.promised)}` : e.state === 'out' ? 'Power out' : e.state === 'on' ? 'Power on' : 'Not watching'}</b><br><span class="soft">${when(e.t)}${S.chain[i] ? ' · signed ' + S.chain[i].sha256.slice(0, 10) : ' · signing'}</span></span><button data-p="${i}" ${S.chain[i] ? '' : 'disabled'}>Prove this one</button></div>`).join('') || '<p class="soft">Nothing recorded yet.</p>';
}
$('share').onchange = drawRecord;
let dl = null; window.claude?.use?.('downloads').then((d) => { dl = d; }).catch(() => {});
async function give(name, obj) { const t = JSON.stringify(obj, null, 1); if (dl) { try { await dl.save({ filename: name, data: new Blob([t], { type: 'application/json' }) }); return 'Saved.'; } catch { /* declined or unavailable: show it instead */ } } else if (!window.claude) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); return 'Saved to this device’s downloads.'; } $('out').hidden = false; $('out').value = t; $('out').select(); return 'Shown below; copy it from there.'; }
$('save').onclick = async () => { await signAll(); $('chk').textContent = await give('power-record.json', { entries: S.chain, quantumSafeSeal: S.checkpoint?.entries === S.chain.length ? S.checkpoint : null }); };
$('check').onclick = async () => { await signAll(); try { let prev = ZERO; for (const r of S.chain) { await KKPReceipt.verify(r); if (r.payload.prevSha256 !== prev) throw Error('a link is broken'); prev = r.sha256; } $('chk').textContent = `All ${S.chain.length} entries are intact and in order. This does not prove who made them.`; } catch (e) { $('chk').textContent = 'Problem found: ' + e.message; } };
$('events').onclick = async (e) => { const i = e.target.dataset.p; if (i === undefined) return; const proof = await KKPMerkleProof.generateInclusionProof(S.chain, +i), v = await KKPMerkleProof.verifyInclusionProof(proof, S.chain[+i]); $('chk').textContent = v.valid ? await give('one-entry-proof.json', { receipt: S.chain[+i], proof }) : v.reason; };
$('promise').onclick = () => { const t = Date.parse($('prom').value); if (power()?.state !== 'out') { $('promout').textContent = 'Record a promise during an outage.'; return; } if (!Number.isFinite(t)) { $('promout').textContent = 'Choose the promised time.'; return; } add({ t: Date.now(), type: 'promise', promised: t }); $('promout').textContent = 'Recorded.'; };

let cp = null;
$('qs').onclick = async () => { await signAll(); if (!S.chain.length) { $('qo').textContent = 'There is no record to seal yet.'; return; } S.pqSeed ||= newSeed(); cp = checkpoint(S.chain, S.pqSeed); S.checkpoint = cp; keep(); $('qo').textContent = holds(S.chain, cp) ? `Sealed ${cp.entries} entries with a ${(cp.signature.length / 2).toLocaleString()}-byte quantum-safe signature, and checked it.` : 'The seal did not check.'; };
$('qt').onclick = () => { if (!cp || cp.entries !== S.chain.length) { $('qo').textContent = 'Seal the record first.'; return; } const x = structuredClone(S.chain); x[0].payload.data.t += 6e4; $('qo').textContent = holds(x, cp) ? 'The change was missed.' : 'One entry was moved by a minute in a copy. The seal caught it. Your record is unchanged.'; };
// ---------------------------------------------------------------- mains or generator
async function teach(label, tr) { const s = signature(tr); if (!s) { $('src').textContent = 'Not enough clear hum to use. Move the phone nearer a socket or charger.'; return; } if (label) S.labelled.push({ label, sig: s }); keep(); const n = (l) => S.labelled.filter((x) => x.label === l).length, c = classify(s, S.labelled); $('src').textContent = `Heard ${s.f.toFixed(2)} Hz. ${label ? `Saved as ${label}: ${n('mains')} mains and ${n('generator')} generator readings.` : c.label === 'unknown' ? `Cannot tell: it ${c.why}.` : `This sounds like the ${c.label}.`}`; }
document.querySelectorAll('[data-l]').forEach((b) => (b.onclick = async () => { if (!mic) { try { await listen(); } catch { $('src').textContent = 'The microphone is not available here. Use a recording instead.'; return; } } $('src').textContent = 'Listening for 20 seconds…'; buf = []; setTimeout(() => { teach(b.dataset.l, track(join(buf), ac.sampleRate)); if (!watching) { mic.getTracks().forEach((t) => t.stop()); mic = null; } }, 20500); }));
$('fg').onchange = async () => { try { teach(null, await hear($('fg').files[0])); } catch { $('src').textContent = 'That file could not be read as sound.'; } };

// ---------------------------------------------------------------- land
let pair = null, sealed = null, plots = { site: { x: 12, y: 14, w: 30, h: 30 }, ref: { x: 58, y: 14, w: 30, h: 30 } };
function paint(id, colour) { const x = $(id).getContext('2d'), n = pair.width, k = 300 / n; for (let i = 0; i < n * n; i++) { x.fillStyle = colour(i); x.fillRect((i % n) * k, Math.floor(i / n) * k, k, k); } for (const [q, c, l] of [['site', '#ffffff', 'Site'], ['ref', '#f2c14e', 'Compare']]) { const p = plots[q]; x.lineWidth = 6; x.strokeStyle = '#000'; x.strokeRect(p.x * k, p.y * k, p.w * k, p.h * k); x.lineWidth = 3; x.strokeStyle = c; x.strokeRect(p.x * k, p.y * k, p.w * k, p.h * k); x.font = '600 15px sans-serif'; x.fillStyle = '#000c'; x.fillRect(p.x * k, p.y * k, x.measureText(l).width + 12, 22); x.fillStyle = c; x.fillText(l, p.x * k + 6, p.y * k + 16); } }
function drawLand() {
  if (!pair) return; const b = pair.before.bands, s = (v) => Math.max(0, Math.min(255, v * 620)) | 0;
  paint('m1', (i) => `rgb(${s(b.nir[i] * 0.45)},${s(b.red[i])},${s(b.green[i])})`); $('c1').textContent = `Before: ${pair.before.time.slice(0, 10)}. False colour: growing plants show red.`;
  if (!sealed) { const x = $('m2').getContext('2d'); x.fillStyle = '#26322c'; x.fillRect(0, 0, 300, 300); $('c2').textContent = 'Hidden until the test is sealed'; return; }
  const m = change(pair); paint('m2', (i) => { const v = m[i]; if (!Number.isFinite(v)) return '#888'; const a = Math.min(1, Math.abs(v) / 0.25); return v > 0 ? `rgb(${245 - 230 * a},${245 - 130 * a},${240 - 170 * a})` : `rgb(${245 - 70 * a},${245 - 165 * a},${240 - 220 * a})`; }); $('c2').textContent = `Change by ${pair.after.time.slice(0, 10)}. Green gained plant cover; brown lost it.`;
}
$('m1').onclick = (e) => { if (sealed || !pair) { $('landwhy').textContent = 'This test is sealed. Start a new one to move the plots.'; return; } const r = $('m1').getBoundingClientRect(), p = plots[$('which').value]; p.x = Math.max(0, Math.min(70, Math.round((e.clientX - r.left) / r.width * 100 - 15))); p.y = Math.max(0, Math.min(70, Math.round((e.clientY - r.top) / r.height * 100 - 15))); drawLand(); };
$('sealbtn').onclick = async () => { if (!pair || sealed) return; const need = +$('need').value; if (!($('need').value !== '' && need >= 0 && need <= 0.5)) { $('landwhy').textContent = 'Enter a target between 0 and 0.5.'; return; }
  const probe = compare(pair, plots.site, plots.ref, need); if (probe.verdict === 'invalid') { $('landout').textContent = 'The plots overlap'; $('landwhy').textContent = 'Move one so they are separate.'; return; }
  sealed = await seal({ need, site: plots.site, reference: plots.ref, images: [pair.before.id, pair.after.id] }); $('sealbtn').disabled = true; $('need').disabled = true; drawLand();
  const f = (v) => (v > 0 ? '+' : '') + v.toFixed(3); if (probe.verdict === 'no answer') { $('landout').textContent = 'No answer'; $('landwhy').textContent = probe.why; return; }
  $('landout').textContent = { met: 'Target met', 'not met': 'Target not met', 'not settled': 'Not settled' }[probe.verdict]; $('landwhy').textContent = `The site changed ${f(probe.site.mean)} and the comparison land ${f(probe.reference.mean)}. The difference is ${f(probe.difference)}, likely between ${f(probe.low)} and ${f(probe.high)}; you asked for ${need}. Seal ${sealed.commitment.slice(0, 12)}, made on this device at ${when(sealed.sealedAt)}.`; };
$('again').onclick = () => { sealed = null; $('sealbtn').disabled = false; $('need').disabled = false; $('landout').textContent = 'Nothing tested yet'; $('landwhy').textContent = 'You have now seen this image, so a second test on it is weaker evidence.'; drawLand(); };
fetch('texas-pair.json').then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => { pair = d; drawLand(); }).catch(() => { $('c1').textContent = 'The example images did not load.'; $('sealbtn').disabled = true; });

fetch('proof/AgentGuard.txt').then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => { $('proof').textContent = t; }).catch(() => { $('proof').textContent = 'The proof file did not load.'; });
// Reopens without internet once it has been opened here.
if (!window.claude && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
// ---------------------------------------------------------------- page
function draw() {
  const p = power(); $('drill').hidden = !S.drill; $('field').dataset.s = p?.state || 'unknown'; $('state').textContent = !p || p.state === 'unknown' ? (watching ? 'Watching' : 'Not watching') : p.state === 'out' ? 'Power is out' : 'Power is on';
  $('report').textContent = p?.state === 'out' ? 'Power is back' : 'Power is out'; if (p?.state === 'out') $('why').textContent = `Since ${when(p.t)}. ${S.drill ? 'This is a drill.' : ''}`; else if (p?.state === 'on') $('why').textContent = `Since ${when(p.t)}.`; else if (!watching) $('why').textContent = 'Plug this phone into the wall, then start watching.';
  drawClocks(); drawEquip(); drawSms(); drawPhones(); drawRecord();
}
function route() { const h = ['clinic', 'phones', 'record', 'land', 'security', 'method'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'clinic'; $('field').classList.toggle('small', h !== 'clinic'); document.querySelectorAll('main section').forEach((s) => s.classList.toggle('on', s.id === h)); document.querySelectorAll('nav a').forEach((a) => { const on = a.hash === '#' + h; a.classList.toggle('on', on); if (on) { const n = a.parentElement; n.scrollLeft = a.offsetLeft - n.offsetLeft - 40; } on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); }
addEventListener('hashchange', route); lang(); fields(); route(); draw(); signAll(); setInterval(drawClocks, 10000);
