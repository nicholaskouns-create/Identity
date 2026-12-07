import {
  IEEE14, LAYOUT, LBNL, DOMAINS, ENGINES, CATALOG, PLACES, DISPATCH_UNITS, PHASES,
  E47_REFERENCE, compareReplicas, dcPowerFlow, economicDispatch, efficiencyScenario,
  jointKernel, storageSchedule, windCapacityFactor, solarCapacityFactor, loadShape,
  canonicalize, sha256Hex,
} from "./core.js";

const VIEWS = [
  ["twin", "Twin", "DC network"],
  ["forecast", "Forecast", "Weather cone"],
  ["optimize", "Optimize", "Dispatch"],
  ["temporal", "Temporal", "Playback"],
  ["proof", "Proof", "Two engines"],
  ["emergence", "Emergence", "Joint kernel"],
  ["efficiency", "Efficiency", "LBNL 2023"],
  ["registry", "Registry", "Engines & data"],
];

const state = {
  view: location.hash.replace("#", "") || "twin",
  loadScale: 1,
  busScale: {},
  place: "las-vegas",
  windMW: 400,
  solarMW: 280,
  peakMW: 1400,
  storageMW: 180,
  storageMWh: 720,
  demandMW: 1100,
  reduction: 10,
  electricityTWh: LBNL.electricityTWh,
  series: null,
  seriesError: "",
  hour: 0,
  loading: false,
  coupling: DOMAINS.map(() => DOMAINS.map(() => 0)),
  receipt: "",
};

function mainEl() {
  return document.querySelector("#main");
}
function modesEl() {
  return document.querySelector("#modes");
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => {
    if (c === "&") return "\u0026amp;";
    if (c === "<") return "\u0026lt;";
    if (c === ">") return "\u0026gt;";
    if (c === '"') return "\u0026quot;";
    return "\u0026#39;";
  });
}
function num(n, d = 2) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function place() {
  return PLACES.find((p) => p.id === state.place) ?? PLACES[0];
}

function renderModes() {
  const modes = modesEl();
  if (!modes) return;
  modes.innerHTML = VIEWS.map(([id, name, hint]) =>
    `<button type="button" data-view="${id}" aria-current="${state.view === id ? "page" : "false"}">${esc(name)}<small>${esc(hint)}</small></button>`
  ).join("");
}

function twinCase() {
  return compareReplicas(IEEE14, { loadScale: state.loadScale, busScale: state.busScale });
}

function networkSvg(cmp) {
  const flows = cmp.a.flows;
  const max = Math.max(...flows.map((f) => Math.abs(f.mw)), 1);
  const lines = flows.map((f) => {
    const a = LAYOUT[f.from];
    const b = LAYOUT[f.to];
    const w = (1.2 + 4.2 * Math.abs(f.mw) / max).toFixed(2);
    const hot = Math.abs(f.mw) / max;
    const color = hot > 0.72 ? "#d4b483" : "#7ed9cb";
    return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${0.55 + 0.45 * hot}"/>`;
  }).join("");
  const buses = IEEE14.buses.map((b) => {
    const [x, y] = LAYOUT[b.id];
    const ang = cmp.a.anglesDeg[b.id - 1];
    const scaled = (state.busScale[b.id] ?? 1) !== 1;
    const fill = b.type === 3 ? "#d4b483" : scaled ? "#9de7d9" : "#16302d";
    const ink = b.type === 3 || scaled ? "#06211e" : "#e7ecea";
    return `<g class="bus" data-bus="${b.id}" tabindex="0" role="button" aria-label="Bus ${b.id}, angle ${num(ang, 2)} degrees">
      <circle cx="${x}" cy="${y}" r="${b.type === 3 ? 16 : 13}" fill="${fill}" stroke="#9de7d9" stroke-width="1.4"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" style="fill:${ink}">${b.id}</text>
      <text x="${x + 18}" y="${y - 10}" style="fill:#9aaba6">${num(ang, 2)}°</text>
    </g>`;
  }).join("");
  return `<svg class="network" viewBox="0 0 430 460" role="img" aria-label="IEEE 14-bus direct-current twin. Line width is flow. Numbers on buses are the bus index. Nearby figures are angles in degrees.">${lines}${buses}</svg>`;
}

function flowTable(flow) {
  const rows = [...flow.flows].sort((a, b) => Math.abs(b.mw) - Math.abs(a.mw)).slice(0, 6);
  return `<table><thead><tr><th>Branch</th><th>MW</th></tr></thead><tbody>${
    rows.map((f) => `<tr><td>${f.from}–${f.to}</td><td>${num(f.mw, 2)}</td></tr>`).join("")
  }</tbody></table>`;
}

function renderTwin() {
  const cmp = twinCase();
  const flow = cmp.a;
  return `
    <p class="lead">Two solvers, one published network.</p>
    <p class="sub">IEEE 14-bus from the pinned Grid topology. Replica A assembles the susceptance by incidence matrix and eliminates. Replica B stamps the reduced matrix and solves it by conjugate gradient. Resistance is not in the file, so this is the DC model, not an AC power flow.</p>
    <div class="grid-2">
      <div class="panel">
        <h2>Twin · ${esc(IEEE14.system)}</h2>
        ${networkSvg(cmp)}
        <div class="chips" style="margin-top:10px">${IEEE14.buses.filter((b) => b.pd > 0).map((b) =>
          `<button type="button" data-bus="${b.id}" aria-pressed="${(state.busScale[b.id] ?? 1) !== 1}">Bus ${b.id} · ×${num(state.busScale[b.id] ?? 1, 2)}</button>`
        ).join("")}</div>
        <p class="note">Tap a bus to cycle its load ×1.25, ×1.50, ×0.75, then back. Slack is bus 1.</p>
      </div>
      <div>
        <div class="grid-3">
          <div class="panel stat"><span class="mark">△ Model</span><b>${num(flow.loadMW, 1)}</b><span>Load MW</span></div>
          <div class="panel stat"><span class="mark">Slack</span><b>${num(flow.slackMW, 1)}</b><span>Balance MW</span></div>
          <div class="panel stat"><span class="mark">${cmp.agree ? "Agree" : "Split"}</span><b class="${cmp.agree ? "ok" : "bad"}">${cmp.agree ? "Yes" : "No"}</b><span>Replicas</span></div>
        </div>
        <div class="panel" style="margin-top:10px">
          <h2>System load scale · ${num(state.loadScale, 2)}</h2>
          <label class="field">Scale every published load
            <input id="load-scale" type="range" min="0.6" max="1.6" step="0.01" value="${state.loadScale}">
          </label>
          ${flowTable(flow)}
          <p class="note">Largest mismatch between Bθ and the injections: ${num(flow.maxMismatchMW, 6)} MW. Angle gap ${num(cmp.maxAngleRad * 180 / Math.PI, 6)}°. Flow gap ${num(cmp.maxFlowMW, 5)} MW.</p>
        </div>
      </div>
    </div>`;
}

function hourModel(hours) {
  return hours.map((h) => {
    const demand = state.peakMW * h.load;
    const wind = state.windMW * h.wind;
    const solar = state.solarMW * h.solar;
    const net = demand - wind - solar;
    return { ...h, demand, wind, solar, net };
  });
}

function spark(values, color = "#9de7d9") {
  if (!values.length) return "";
  const w = 640;
  const h = 140;
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / Math.max(1, values.length - 1)) * (w - 8) + 4;
    const y = h - 16 - ((v - min) / span) * (h - 28);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const zero = h - 16 - ((0 - min) / span) * (h - 28);
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Series chart"><line x1="0" y1="${zero}" x2="${w}" y2="${zero}" stroke="#2a3438"/>
    <polyline fill="none" stroke="${color}" stroke-width="2.2" points="${pts}"/></svg>`;
}

function renderForecast() {
  const s = state.series;
  const banner = state.seriesError
    ? `<p class="banner">${esc(state.seriesError)}</p>`
    : s?.source === "live"
      ? `<p class="banner"><span class="mark">● Live</span> Open-Meteo hourly forecast for ${esc(s.place)} (${esc(s.timezone)}). Wind and solar capacity factors are the stated curves below, not a utility forecast.</p>`
      : `<p class="banner"><span class="mark">○ Stand-in</span> No live forecast yet.</p>`;
  const model = s ? hourModel(s.hours) : [];
  return `
    <p class="lead">From the weather that is published, not a guessed grid.</p>
    <p class="sub">NOAA HRRR, the National Water Model and HEFS are catalogued and not proxied here. What runs is the Open-Meteo hourly feed: temperature, 10 m wind and shortwave radiation. Capacity factors are explicit functions, so the cone can be checked.</p>
    ${banner}
    <div class="panel">
      <h2>Place and fleet</h2>
      <div class="row">
        <label class="field">City
          <select id="place">${PLACES.map((p) => `<option value="${p.id}" ${p.id === state.place ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>
        </label>
        <button class="btn primary" id="reload-wx" type="button">${state.loading ? "Reading…" : "Read forecast"}</button>
      </div>
      <label class="field">Peak load scale ${num(state.peakMW, 0)} MW
        <input id="peak" type="range" min="600" max="2200" step="10" value="${state.peakMW}">
      </label>
      <label class="field">Wind fleet ${num(state.windMW, 0)} MW
        <input id="wind" type="range" min="0" max="1200" step="10" value="${state.windMW}">
      </label>
      <label class="field">Solar fleet ${num(state.solarMW, 0)} MW
        <input id="solar" type="range" min="0" max="1200" step="10" value="${state.solarMW}">
      </label>
      <p class="note">Demand = peak × (0.55 + 0.22 heating + 0.20 cooling + 0.10 evening + 0.05 morning). Wind: 0 below 3 m/s and at 25 m/s, cubic to 12 m/s, then 1. Solar: 0.85 × min(1, GHI/1000).</p>
    </div>
    ${model.length ? `
      <div class="panel" style="margin-top:12px"><h2>Net load after wind and solar</h2>${spark(model.map((h) => h.net))}<p class="note">${esc(model[0].t)} → ${esc(model[model.length - 1].t)}. Teal is net MW.</p></div>
      <div class="grid-3" style="margin-top:12px">
        <div class="panel stat"><b>${num(Math.max(...model.map((h) => h.demand)), 0)}</b><span>Peak demand MW</span></div>
        <div class="panel stat"><b>${num(Math.max(...model.map((h) => h.wind + h.solar)), 0)}</b><span>Peak renewable MW</span></div>
        <div class="panel stat"><b>${num(Math.max(...model.map((h) => h.net)), 0)}</b><span>Peak net MW</span></div>
      </div>` : ""}`;
}

function renderOptimize() {
  const s = state.series;
  const model = s ? hourModel(s.hours) : [];
  const hour = model[Math.min(state.hour, Math.max(0, model.length - 1))];
  const demand = hour ? Math.max(0, hour.net) : state.demandMW;
  const dispatch = economicDispatch(DISPATCH_UNITS, demand);
  const store = model.length ? storageSchedule(model.map((h) => h.net), state.storageMW, state.storageMWh) : null;
  return `
    <p class="lead">A dispatch you can read, not a black-box commitment.</p>
    <p class="sub">Quadratic costs on four illustrative units. Equal incremental cost for units that are not on a limit. Storage is a median heuristic, labelled as such. This is not PyPSA and not an optimal power flow.</p>
    <div class="grid-2">
      <div class="panel">
        <h2>Hourly net used as demand</h2>
        ${hour ? `<p class="note">${esc(hour.t)} · net ${num(demand, 1)} MW · λ ${num(dispatch.lambda, 2)} $/MWh</p>` : `<p class="note">Read a forecast to drive this from weather. Using the slider instead.</p>`}
        ${model.length ? `<label class="field">Hour ${state.hour + 1} of ${model.length}<input id="opt-hour" type="range" min="0" max="${model.length - 1}" step="1" value="${Math.min(state.hour, model.length - 1)}"></label>` : `
          <label class="field">Demand ${num(state.demandMW, 0)} MW<input id="demand" type="range" min="400" max="1700" step="10" value="${state.demandMW}"></label>`}
        <table><thead><tr><th>Unit</th><th>MW</th><th>dC/dP</th><th></th></tr></thead><tbody>
          ${dispatch.marginal.map((m) => `<tr><td>${esc(m.id)}</td><td>${num(m.p, 1)}</td><td>${num(m.incremental, 2)}</td><td>${m.atBound ? "limit" : "marginal"}</td></tr>`).join("")}
        </tbody></table>
        <p class="note">Served ${num(dispatch.served, 1)} MW · shortage ${num(dispatch.shortage, 1)} MW · cost ${num(dispatch.cost, 0)} $/h. Costs are bP + cP² and are illustrative.</p>
      </div>
      <div class="panel">
        <h2>Storage heuristic</h2>
        <label class="field">Power ${num(state.storageMW, 0)} MW<input id="sp" type="range" min="0" max="400" step="10" value="${state.storageMW}"></label>
        <label class="field">Energy ${num(state.storageMWh, 0)} MWh<input id="se" type="range" min="100" max="1600" step="20" value="${state.storageMWh}"></label>
        ${store ? `<p class="note">Peak net ${num(store.peakBefore, 0)} MW → ${num(store.peakAfter, 0)} MW after the heuristic.</p>${spark(store.residual, "#d4b483")}<p class="note">${esc(store.heuristic)}</p>` : `<p class="note">Storage needs the forecast series. Open Forecast and read one.</p>`}
      </div>
    </div>`;
}

function renderTemporal() {
  const s = state.series;
  if (!s) {
    return `<p class="lead">Playback waits on a series.</p><p class="sub">Read a forecast first. The scrubber then scales the IEEE 14 injections so total load matches that hour’s model demand, and both DC replicas run again.</p><p><button class="btn primary" id="goto-forecast" type="button">Open forecast</button></p>`;
  }
  const model = hourModel(s.hours);
  const h = Math.min(state.hour, model.length - 1);
  const row = model[h];
  const scale = row.demand / 259;
  const cmp = compareReplicas(IEEE14, { loadScale: scale });
  return `
    <p class="lead">The same network, hour by hour.</p>
    <p class="sub">Topology stays the IEEE 14 benchmark. Only the injection scale moves, equal to this hour’s weather-shaped demand divided by the published 259 MW. ${esc(s.source === "live" ? "Live Open-Meteo series." : "Stand-in series.")}</p>
    <div class="panel">
      <label class="field">${esc(row.t)} · demand ${num(row.demand, 0)} MW · scale ${num(scale, 2)}
        <input id="scrub" type="range" min="0" max="${model.length - 1}" step="1" value="${h}">
      </label>
      ${spark(model.map((x) => x.demand))}
    </div>
    <div class="grid-2" style="margin-top:12px">
      <div class="panel">${networkSvg(cmp)}</div>
      <div class="panel">
        <h2>This hour</h2>
        <div class="grid-3">
          <div class="stat"><b>${num(row.temp, 1)}</b><span>°C</span></div>
          <div class="stat"><b>${num(row.windMs, 1)}</b><span>m/s</span></div>
          <div class="stat"><b>${num(row.ghi, 0)}</b><span>W/m²</span></div>
        </div>
        <p class="note" style="margin-top:12px">Replica gap ${num(cmp.maxFlowMW, 4)} MW. Slack ${num(cmp.a.slackMW, 1)} MW. Mismatch ${num(cmp.a.maxMismatchMW, 4)} MW.</p>
        ${flowTable(cmp.a)}
      </div>
    </div>`;
}

function receiptBody(cmp) {
  return {
    schema: "KKP-GRID-LAB-RECEIPT-1",
    system: IEEE14.system,
    source: IEEE14.source,
    loadScale: state.loadScale,
    busScale: state.busScale,
    incidence: {
      assembly: cmp.a.assembly,
      slackMW: round(cmp.a.slackMW),
      mismatchMW: round(cmp.a.maxMismatchMW),
      anglesDeg: cmp.a.anglesDeg.map((v) => round(v, 8)),
      flowsMW: cmp.a.flows.map((f) => ({ from: f.from, to: f.to, mw: round(f.mw) })),
    },
    stamp: {
      assembly: cmp.b.assembly,
      iterations: cmp.b.iterations,
      residual: round(cmp.b.solverResidual, 12),
      mismatchMW: round(cmp.b.maxMismatchMW),
    },
    maxAngleRad: round(cmp.maxAngleRad, 12),
    maxFlowMW: round(cmp.maxFlowMW, 8),
    agree: cmp.agree,
  };
}
function round(n, d = 6) {
  const p = 10 ** d;
  return Math.round(n * p) / p;
}

function renderProof() {
  const cmp = twinCase();
  return `
    <p class="lead">A receipt, not a badge.</p>
    <p class="sub">The auditor on the live Grid monitor refuses a corrupted topology against a pinned certificate. This page adds a second numerical path for the same DC equation and writes both results into a canonical JSON hash. It does not claim to have run pandapower, PyPSA or MATPOWER in process.</p>
    <div class="grid-3">
      <div class="panel stat"><span class="mark">Angle gap</span><b>${num(cmp.maxAngleRad, 8)}</b><span>radians</span></div>
      <div class="panel stat"><span class="mark">Flow gap</span><b>${num(cmp.maxFlowMW, 5)}</b><span>MW</span></div>
      <div class="panel stat"><span class="mark">Conservation</span><b class="${cmp.agree ? "ok" : "bad"}">${cmp.agree ? "Holds" : "Fails"}</b><span>both replicas</span></div>
    </div>
    <div class="panel" style="margin-top:12px">
      <h2>Assemblies</h2>
      <table><thead><tr><th></th><th>Incidence · Gauss</th><th>Stamp · CG</th></tr></thead><tbody>
        <tr><td>Slack MW</td><td>${num(cmp.a.slackMW, 4)}</td><td>${num(cmp.b.slackMW, 4)}</td></tr>
        <tr><td>Max |Bθ − P| MW</td><td>${num(cmp.a.maxMismatchMW, 6)}</td><td>${num(cmp.b.maxMismatchMW, 6)}</td></tr>
        <tr><td>Iterations</td><td>direct</td><td>${cmp.b.iterations}</td></tr>
        <tr><td>Solver residual</td><td>—</td><td>${num(cmp.b.solverResidual, 8)}</td></tr>
      </tbody></table>
      <div class="row" style="margin-top:12px">
        <button class="btn primary" id="hash" type="button">Hash this run</button>
        <button class="btn" id="download" type="button">Download receipt</button>
        <button class="btn" id="signed-download" type="button">Download signed receipt + RO-Crate</button>
      </div>
      <p class="note"><a href="spectral-continuity/">GRID × E₄₇ spectral continuity · Python-validated proof and five-qubit quantum dilation</a> · <a href="spectral-continuity/grid_quantum_validation.py" download>Download Python validator</a>. Separate benchmark reconstruction; no physical quantum hardware or prospective E4 timestamp claimed.</p>
      <p class="note">Related mathematical instrument: <a href="https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/aes-spectral/">AES × KKP-R exact spectrum</a>. The detached signature is ECDSA P-256 (not post-quantum); the included public key verifies integrity, not independently authenticated signer identity.</p>
      <p class="hash" id="hash-out">${state.receipt ? esc(state.receipt) : "No hash yet."}</p>
    </div>`;
}

function renderEmergence() {
  const result = jointKernel(state.coupling);
  const maxEv = Math.max(...result.eigenvalues.map((v) => Math.abs(v)), 1e-9);
  const bars = result.eigenvalues.map((v) => {
    const h = Math.max(2, Math.round(86 * Math.abs(v) / maxEv));
    return `<i class="${Math.abs(v) < 1e-7 ? "zero" : ""}" style="height:${h}px" title="${v.toExponential(2)}"></i>`;
  }).join("");
  const sliders = [];
  for (let i = 0; i < DOMAINS.length; i++) {
    for (let j = i + 1; j < DOMAINS.length; j++) {
      const c = state.coupling[i][j];
      sliders.push(`<label class="field">${esc(DOMAINS[i])}–${esc(DOMAINS[j])} · ${num(c, 2)}
        <input data-i="${i}" data-j="${j}" class="couple" type="range" min="0" max="1" step="0.01" value="${c}"></label>`);
    }
  }
  return `
    <p class="lead">The dimension is counted. It is not 47 unless the operator says so.</p>
    <p class="sub">Five path Laplacians, one per domain, plus the couplings you set. A = diag(Lₑ, L𝓌, Lₐ, Lₜ, L꜀) + Σ Bᵢⱼᵀ Bᵢⱼ. The invariant space is the intersection of the domain kernels with every coupling kernel. E₄₇ stays the reference construction on a different space.</p>
    <div class="formula">ker A = (⊕ᵢ ker Lᵢ) ∩ (∩ᵢⱼ ker Bᵢⱼ)</div>
    <div class="grid-2" style="margin-top:12px">
      <div class="panel">
        <h2>Couplings</h2>
        <div class="row">
          <button class="btn" id="couple-none" type="button">Sever all</button>
          <button class="btn" id="couple-chain" type="button">Chain them</button>
        </div>
        ${sliders.join("")}
      </div>
      <div>
        <div class="grid-3">
          <div class="panel stat"><span class="mark">Computed</span><b>${result.kernelDim}</b><span>dim ker A</span></div>
          <div class="panel stat"><span class="mark">Graph</span><b>${result.predictedDim}</b><span>components</span></div>
          <div class="panel stat"><span class="mark">‖Av‖</span><b>${result.kernelResidual.toExponential(1)}</b><span>kernel certificate</span></div>
        </div>
        <div class="panel" style="margin-top:10px">
          <h2>Eigenvalues · brass marks the kernel</h2>
          <div class="eig" aria-hidden="true">${bars}</div>
          <p class="note">Space dimension ${result.dimension}. A zero is an eigenvalue below 10⁻⁷. The certificate vector is constant on each connected component of domains and should be annihilated by A.</p>
        </div>
        <div class="panel" style="margin-top:10px">
          <h2>E₄₇ reference, not this operator</h2>
          <p class="note">${esc(E47_REFERENCE.operator)} on the 125-dimensional carrier. Kernel ${E47_REFERENCE.kernel}. Ω꜀ = ${E47_REFERENCE.omega}. ${esc(E47_REFERENCE.note)}</p>
        </div>
      </div>
    </div>`;
}

function renderEfficiency() {
  const fixed = efficiencyScenario({
    electricityTWh: state.electricityTWh,
    reductionPct: state.reduction,
  });
  return `
    <p class="lead">Resource efficiency, with the ratio showing.</p>
    <p class="sub">${esc(LBNL.citation)} Year ${LBNL.year}. Electricity ${LBNL.electricityTWh} TWh, on-site water ${num(LBNL.directWaterL / 1e9, 2)} billion litres, generation-associated water ${num(LBNL.indirectWaterL / 1e9, 2)} billion litres. ${esc(fixed.note)}</p>
    <div class="panel">
      <label class="field">Annual electricity ${num(state.electricityTWh, 1)} TWh
        <input id="twh" type="range" min="50" max="400" step="1" value="${state.electricityTWh}">
      </label>
      <label class="field">Energy reduction ${num(state.reduction, 1)}%
        <input id="red" type="range" min="0" max="40" step="0.5" value="${state.reduction}">
      </label>
    </div>
    <div class="grid-3" style="margin-top:12px">
      <div class="panel stat"><span class="mark">■ Published ratios</span><b>${num(fixed.savedTWh, 2)}</b><span>TWh/year saved</span></div>
      <div class="panel stat"><b>${num(fixed.avgGW, 2)}</b><span>Average GW avoided</span></div>
      <div class="panel stat"><b>${num(fixed.directSavedL / 1e9, 2)}</b><span>On-site billion litres</span></div>
      <div class="panel stat"><b>${num(fixed.indirectSavedL / 1e9, 2)}</b><span>Generation billion litres</span></div>
      <div class="panel stat"><b>${num(fixed.directLperKwh, 3)}</b><span>On-site L/kWh</span></div>
      <div class="panel stat"><b>${num(fixed.indirectLperKwh, 2)}</b><span>Generation L/kWh</span></div>
    </div>
    <p class="note">Water savings use the published national totals times the reduction fraction. Changing the electricity baseline changes the implied intensity (litres per kilowatt-hour) and the energy saved. It does not invent a new water census. Intensities above use your electricity setting against the 2023 water totals. Report ${esc(LBNL.report)}.</p>`;
}

function renderRegistry() {
  return `
    <p class="lead">Incorporate the engines. Do not pretend they ran.</p>
    <p class="sub">The rows marked “Running” are browser replicas of the shared equations. The rows marked “Catalogued” are real software and real archives. None of those processes were started by this page.</p>
    <div class="panel">
      <h2>Sequence</h2>
      ${PHASES.map((p) => `<div class="phase"><b>${String(p.n).padStart(2, "0")}</b><div><strong>${esc(p.name)}</strong><div class="note">${esc(p.detail)}</div></div><span class="mark">${esc(p.here)}</span></div>`).join("")}
    </div>
    <div class="panel" style="margin-top:12px">
      <h2>Engines</h2>
      <table><thead><tr><th>Engine</th><th>Capability</th><th>On this page</th></tr></thead><tbody>
        ${ENGINES.map((e) => `<tr><td><a href="${esc(e.url)}">${esc(e.id)}</a></td><td>${esc(e.role)}</td><td>${esc(e.here)}</td></tr>`).join("")}
      </tbody></table>
    </div>
    <div class="panel" style="margin-top:12px">
      <h2>Public archives</h2>
      <table><thead><tr><th>Source</th><th>Agency</th><th>What it would add</th></tr></thead><tbody>
        ${CATALOG.map((c) => `<tr><td><a href="${esc(c.url)}">${esc(c.id)}</a></td><td>${esc(c.agency)}</td><td>${esc(c.role)}</td></tr>`).join("")}
      </tbody></table>
    </div>
    <footer class="colophon">GRID laboratory · part of <a href="../">the live Grid monitor</a> · Mathematical City. Evidence marks follow the monitor: ● live, ■ published, △ model, ○ stand-in.</footer>`;
}

const renderers = {
  twin: renderTwin,
  forecast: renderForecast,
  optimize: renderOptimize,
  temporal: renderTemporal,
  proof: renderProof,
  emergence: renderEmergence,
  efficiency: renderEfficiency,
  registry: renderRegistry,
};

function render() {
  const main = mainEl();
  if (!main || !renderers[state.view]) {
    if (main && !renderers[state.view]) state.view = "twin";
    else if (!main) return;
  }
  if (!renderers[state.view]) state.view = "twin";
  renderModes();
  main.innerHTML = renderers[state.view]();
  if (["twin", "proof"].includes(state.view)) mountLocalReceipt(main);
  const path = location.pathname;
  if (path.endsWith("index.html") || path.includes("/grid-lab") || path.includes("/grid/lab")) {
    history.replaceState(null, "", `#${state.view}`);
  }
}

// Signed computational evidence: every receipt signed here is chained to the one before it in this
// browser's Grid Lab ledger (grid/receipt-signer.js); the verifier below the laboratory audits it.
function mountLocalReceipt(main) {
  main.insertAdjacentHTML("beforeend", `<div class="panel" style="margin-top:12px" id="local-receipt">
  <h2>Signed computational evidence</h2>
  <div class="row">
    <button class="btn primary" type="button" data-sign>Sign current twin receipt</button>
    <button class="btn" type="button" data-kkp-verify-latest>Verify latest</button>
    <button class="btn" type="button" data-kkp-audit-ledger>Audit chained ledger</button>
    <label class="field">Import signed JSON <input type="file" accept=".json,application/json"></label>
  </div>
  <p class="note" data-status role="status">Local browser key · each receipt chains to the one before it · integrity, not signer identity.</p>
</div>`);
  window.KKPReceipt?.mount(document.getElementById("local-receipt"), "grid-lab", () => receiptBody(twinCase()), { ledger: "grid-lab" });
}

document.addEventListener("click", (event) => {
  const viewBtn = event.target.closest?.("#modes button[data-view]");
  if (viewBtn) {
    state.view = viewBtn.dataset.view;
    render();
    return;
  }
  if (!event.target.closest?.("#main")) return;
  onMainClick(event);
});

document.addEventListener("input", (event) => {
  if (!event.target.closest?.("#main")) return;
  onMainInput(event);
});

document.addEventListener("change", (event) => {
  if (event.target.id === "place" && event.target.closest?.("#main")) {
    state.place = event.target.value;
    state.series = null;
    render();
  }
});

function onMainInput(event) {
  const t = event.target;
  if (t.id === "load-scale") state.loadScale = Number(t.value);
  else if (t.id === "peak") state.peakMW = Number(t.value);
  else if (t.id === "wind") state.windMW = Number(t.value);
  else if (t.id === "solar") state.solarMW = Number(t.value);
  else if (t.id === "demand") state.demandMW = Number(t.value);
  else if (t.id === "sp") state.storageMW = Number(t.value);
  else if (t.id === "se") state.storageMWh = Number(t.value);
  else if (t.id === "opt-hour" || t.id === "scrub") state.hour = Number(t.value);
  else if (t.id === "twh") state.electricityTWh = Number(t.value);
  else if (t.id === "red") state.reduction = Number(t.value);
  else if (t.classList.contains("couple")) {
    const i = Number(t.dataset.i);
    const j = Number(t.dataset.j);
    state.coupling[i][j] = Number(t.value);
    state.coupling[j][i] = Number(t.value);
  } else return;
  render();
  const root = mainEl();
  const again = (t.id && root?.querySelector(`#${CSS.escape(t.id)}`))
    || (t.dataset.i != null && root?.querySelector(`.couple[data-i="${t.dataset.i}"][data-j="${t.dataset.j}"]`));
  if (again) again.focus();
}


async function exportSignedGridLabReceipt(jsonBytes) {
  if (!globalThis.crypto?.subtle) throw new Error("WebCrypto requires HTTPS or a secure origin");
  const bytes = new TextEncoder().encode(jsonBytes);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, "0")).join("");
  const keys = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]
  );
  const signature = new Uint8Array(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" }, keys.privateKey, bytes
  ));
  const verified = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" }, keys.publicKey, signature, bytes
  );
  if (!verified) throw new Error("Local ECDSA signature verification failed");
  const filename = "kkp-grid-lab-receipt-1.json";
  const sigFile = "kkp-grid-lab-receipt-1.sig.json";
  const b64 = btoa(Array.from(signature, c => String.fromCharCode(c)).join(""));
  const sig = {
    schema: "KKP-GRID-LAB-SIG-1",
    algorithm: "ECDSA-P256-SHA256",
    signatureEncoding: "IEEE-P1363",
    target: filename, targetSha256: hex,
    publicKeyJwk: await crypto.subtle.exportKey("jwk", keys.publicKey),
    signatureBase64: b64
  };
  const roCrate = {
    "@context": "https://w3id.org/ro/crate/1.1/context",
    "@graph": [
      { "@id": "ro-crate-metadata.json", "@type": "CreativeWork",
        conformsTo: { "@id": "https://w3id.org/ro/crate/1.1" }, about: { "@id": "./" } },
      { "@id": "./", "@type": "Dataset",
        name: "GRID Laboratory IEEE 14-bus dual-solver verification run",
        description: "Browser-executed incidence-Gauss and stamp-CG verification with detached ECDSA signature.",
        datePublished: new Date().toISOString(),
        hasPart: [{ "@id": filename }, { "@id": sigFile }],
        mentions: [{ "@id": "#dual-solver" }] },
      { "@id": filename, "@type": "File", encodingFormat: "application/json",
        sha256: hex, isBasedOn: { "@id": "#case14" } },
      { "@id": sigFile, "@type": "File", encodingFormat: "application/json",
        about: { "@id": filename } },
      { "@id": "#case14", "@type": "Dataset", name: "IEEE 14-bus DC benchmark" },
      { "@id": "#dual-solver", "@type": "CreateAction",
        name: "DC twin: incidence-Gauss and stamp-CG",
        object: { "@id": "#case14" }, result: { "@id": filename } }
    ]
  };
  for (const [name, payload] of [
    [filename, jsonBytes],
    [sigFile, JSON.stringify(sig, null, 2)],
    ["ro-crate-metadata.json", JSON.stringify(roCrate, null, 2)]
  ]) {
    const url = URL.createObjectURL(new Blob([payload], {type:"application/json"}));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  return hex;
}

async function onMainClick(event) {
  const bus = event.target.closest("[data-bus]");
  if (bus && state.view === "twin") {
    const id = Number(bus.dataset.bus);
    const cur = state.busScale[id] ?? 1;
    const next = cur === 1 ? 1.25 : cur === 1.25 ? 1.5 : cur === 1.5 ? 0.75 : 1;
    if (next === 1) delete state.busScale[id];
    else state.busScale[id] = next;
    render();
    return;
  }
  if (event.target.id === "goto-forecast") {
    state.view = "forecast";
    render();
    return;
  }
  if (event.target.id === "reload-wx") {
    await loadForecast();
    return;
  }
  if (event.target.id === "couple-none") {
    state.coupling = DOMAINS.map(() => DOMAINS.map(() => 0));
    render();
    return;
  }
  if (event.target.id === "couple-chain") {
    state.coupling = DOMAINS.map(() => DOMAINS.map(() => 0));
    for (let i = 0; i < DOMAINS.length - 1; i++) {
      state.coupling[i][i + 1] = 0.35;
      state.coupling[i + 1][i] = 0.35;
    }
    render();
    return;
  }
  if (event.target.id === "hash" || event.target.id === "download" || event.target.id === "signed-download") {
    const body = receiptBody(twinCase());
    const text = canonicalize(body);
    const hex = await sha256Hex(text);
    state.receipt = hex;
    if (event.target.id === "download") {
      const blob = new Blob([JSON.stringify({ sha256: hex, body }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `grid-lab-receipt-${hex.slice(0, 12)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
    if (event.target.id === "signed-download") {
      try {
        const exactPayload = JSON.stringify({ sha256: hex, body }, null, 2);
        state.receipt = await exportSignedGridLabReceipt(exactPayload);
      } catch (error) {
        state.receipt = "Signing failed: " + String(error?.message || error);
      }
    }
    render();
  }
}

async function loadForecast() {
  const p = place();
  state.loading = true;
  state.seriesError = "";
  render();
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&hourly=temperature_2m,shortwave_radiation,wind_speed_10m&forecast_days=2&wind_speed_unit=ms&timezone=auto`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);
    const data = await res.json();
    const h = data.hourly;
    if (!h?.time?.length) throw new Error("Open-Meteo returned no hours");
    state.series = {
      source: "live",
      place: p.name,
      timezone: data.timezone || "local",
      hours: h.time.map((t, i) => ({
        t,
        hour: Number(String(t).slice(11, 13)) || 0,
        temp: h.temperature_2m[i],
        windMs: h.wind_speed_10m[i],
        ghi: h.shortwave_radiation[i],
        load: loadShape(h.temperature_2m[i], Number(String(t).slice(11, 13)) || 0),
        wind: windCapacityFactor(h.wind_speed_10m[i]),
        solar: solarCapacityFactor(h.shortwave_radiation[i]),
      })),
    };
    state.hour = Math.min(state.hour, state.series.hours.length - 1);
  } catch (err) {
    state.series = standIn(p.name);
    state.seriesError = `Open-Meteo could not be read (${err instanceof Error ? err.message : "request failed"}). Showing a stated 48-hour stand-in, not a forecast.`;
  } finally {
    state.loading = false;
    render();
  }
}

function localStamp(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:00`;
}

function standIn(name) {
  const hours = [];
  const start = new Date();
  start.setMinutes(0, 0, 0);
  for (let i = 0; i < 48; i++) {
    const d = new Date(start.getTime() + i * 3600e3);
    const hour = d.getHours();
    const temp = 16 + 8 * Math.sin(((hour - 8) / 24) * Math.PI * 2);
    const windMs = 5 + 3 * Math.sin(((hour - 2) / 24) * Math.PI * 2);
    const ghi = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI)) * 860;
    hours.push({
      t: localStamp(d),
      hour, temp, windMs, ghi,
      load: loadShape(temp, hour),
      wind: windCapacityFactor(windMs),
      solar: solarCapacityFactor(ghi),
    });
  }
  return { source: "stand-in", place: name, timezone: "local", hours };
}

export function boot() {
  render();
  if (!state.series && !state.loading) loadForecast();
}

if (document.querySelector("#modes")) boot();
