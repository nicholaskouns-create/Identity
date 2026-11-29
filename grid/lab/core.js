// GRID laboratory core.
// Browser replicas of published power-system equations, the LBNL efficiency
// model, and the joint-kernel construction. External engines are not imported.

export const IEEE14 = {
  schema: "KKP-GRID-TOPOLOGY-1.0",
  system: "IEEE 14-bus",
  source: "MATPOWER case14 (PYPOWER 5.1.21, BSD-3-Clause). Reactance and tap only; the pinned Grid file has no resistance, so this twin is the DC model.",
  baseMVA: 100,
  buses: [
    { id: 1, type: 3, pd: 0, qd: 0 },
    { id: 2, type: 2, pd: 21.7, qd: 12.7 },
    { id: 3, type: 2, pd: 94.2, qd: 19 },
    { id: 4, type: 1, pd: 47.8, qd: -3.9 },
    { id: 5, type: 1, pd: 7.6, qd: 1.6 },
    { id: 6, type: 2, pd: 11.2, qd: 7.5 },
    { id: 7, type: 1, pd: 0, qd: 0 },
    { id: 8, type: 2, pd: 0, qd: 0 },
    { id: 9, type: 1, pd: 29.5, qd: 16.6 },
    { id: 10, type: 1, pd: 9, qd: 5.8 },
    { id: 11, type: 1, pd: 3.5, qd: 1.8 },
    { id: 12, type: 1, pd: 6.1, qd: 1.6 },
    { id: 13, type: 1, pd: 13.5, qd: 5.8 },
    { id: 14, type: 1, pd: 14.9, qd: 5 },
  ],
  branches: [
    [1, 2, 0.05917, 0, 1], [1, 5, 0.22304, 0, 1], [2, 3, 0.19797, 0, 1],
    [2, 4, 0.17632, 0, 1], [2, 5, 0.17388, 0, 1], [3, 4, 0.17103, 0, 1],
    [4, 5, 0.04211, 0, 1], [4, 7, 0.20912, 0.978, 1], [4, 9, 0.55618, 0.969, 1],
    [5, 6, 0.25202, 0.932, 1], [6, 11, 0.1989, 0, 1], [6, 12, 0.25581, 0, 1],
    [6, 13, 0.13027, 0, 1], [7, 8, 0.17615, 0, 1], [7, 9, 0.11001, 0, 1],
    [9, 10, 0.0845, 0, 1], [9, 14, 0.27038, 0, 1], [10, 11, 0.19207, 0, 1],
    [12, 13, 0.19988, 0, 1], [13, 14, 0.34802, 0, 1],
  ],
  gens: [
    { bus: 1, pg: 232.4 },
    { bus: 2, pg: 40 },
    { bus: 3, pg: 0 },
    { bus: 6, pg: 0 },
    { bus: 8, pg: 0 },
  ],
};

export const LAYOUT = {
  1: [78, 42], 2: [210, 42], 3: [360, 86], 4: [210, 150], 5: [78, 150],
  6: [78, 268], 7: [210, 214], 8: [340, 214], 9: [210, 300], 10: [140, 352],
  11: [78, 352], 12: [48, 418], 13: [150, 418], 14: [270, 400],
};

export const LBNL = Object.freeze({
  year: 2023,
  electricityTWh: 176,
  directWaterL: 66e9,
  indirectWaterL: 800e9,
  report: "LBNL-2001637",
  doi: "10.71468/P1WC7Q",
  citation: "Shehabi, Smith, Hubbard, Newkirk, Lei, Siddik, Holecek, Koomey, Masanet and Sartor. 2024 United States Data Center Energy Usage Report. Lawrence Berkeley National Laboratory.",
});

export const DOMAINS = ["energy", "water", "atmosphere", "transport", "compute"];

export const ENGINES = [
  { id: "pandapower", role: "AC/DC power flow, state estimation, optimal power flow", here: "DC replica", url: "https://www.pandapower.org/" },
  { id: "PyPSA", role: "Energy optimization, storage, renewables, economic dispatch", here: "Dispatch replica", url: "https://pypsa.org/" },
  { id: "OpenDSS", role: "Distribution networks, three-phase, distributed energy", here: "Catalogued", url: "https://www.epri.com/pages/sa/opendss" },
  { id: "GridLAB-D", role: "Buildings, markets, distribution simulation", here: "Catalogued", url: "https://www.gridlabd.org/" },
  { id: "ANDES", role: "Transient stability, dynamic electrical systems", here: "Catalogued", url: "https://docs.andes.app/" },
  { id: "HELICS", role: "Multidomain federated co-simulation", here: "Catalogued", url: "https://helics.org/" },
  { id: "MATPOWER", role: "Power-system numerical benchmarks", here: "case14 DC", url: "https://matpower.org/" },
  { id: "PowerMCP", role: "Natural-language interfaces to power-system engines", here: "Catalogued", url: "https://github.com/Power-Agent/PowerMCP" },
];

export const CATALOG = [
  { id: "HRRR", agency: "NOAA", role: "High-resolution atmospheric forecasts", url: "https://rapidrefresh.noaa.gov/hrrr/" },
  { id: "National Water Model", agency: "NOAA", role: "Forecasts on about 3.2 million stream reaches", url: "https://water.noaa.gov/about/nwm" },
  { id: "HEFS", agency: "NOAA", role: "Probabilistic hydrological ensemble forecasts", url: "https://water.noaa.gov/" },
  { id: "POWER", agency: "NASA", role: "Solar and meteorological resource data", url: "https://power.larc.nasa.gov/" },
  { id: "FIRMS", agency: "NASA", role: "Satellite thermal and wildfire observations", url: "https://firms.modaps.eosdis.nasa.gov/" },
  { id: "Open Data", agency: "EIA", role: "Energy production, consumption, economic series", url: "https://www.eia.gov/opendata/" },
  { id: "Water Data", agency: "USGS", role: "Hydrological observations", url: "https://waterdata.usgs.gov/" },
  { id: "OpenStreetMap", agency: "OSM", role: "Geographic context", url: "https://www.openstreetmap.org/" },
  { id: "Climate Data Store", agency: "Copernicus", role: "Global historical climate and atmosphere", url: "https://cds.climate.copernicus.eu/" },
  { id: "Open Data", agency: "World Bank", role: "International energy and socioeconomic indicators", url: "https://data.worldbank.org/" },
];

export const PLACES = [
  { id: "las-vegas", name: "Las Vegas", lat: 36.17, lon: -115.14 },
  { id: "phoenix", name: "Phoenix", lat: 33.45, lon: -112.07 },
  { id: "dallas", name: "Dallas", lat: 32.78, lon: -96.8 },
  { id: "denver", name: "Denver", lat: 39.74, lon: -104.99 },
  { id: "chicago", name: "Chicago", lat: 41.88, lon: -87.63 },
  { id: "atlanta", name: "Atlanta", lat: 33.75, lon: -84.39 },
  { id: "new-york", name: "New York", lat: 40.71, lon: -74.01 },
  { id: "seattle", name: "Seattle", lat: 47.61, lon: -122.33 },
];

/** Illustrative quadratic costs. Not a published bid stack. Cost = b·P + c·P² ($/h). */
export const DISPATCH_UNITS = [
  { id: "firm", name: "Firm", pmin: 200, pmax: 700, b: 18, c: 0.004 },
  { id: "mid", name: "Mid-merit", pmin: 80, pmax: 500, b: 32, c: 0.01 },
  { id: "peak", name: "Peaker", pmin: 0, pmax: 280, b: 55, c: 0.03 },
  { id: "flex", name: "Flexible", pmin: 0, pmax: 220, b: 48, c: 0.02 },
];

export function tapOf(tap) {
  return !tap ? 1 : tap;
}

export function branchSusceptance(x, tap, status) {
  if (!status || !x) return 0;
  return 1 / (x * tapOf(tap));
}

function zeros(n) {
  return Array.from({ length: n }, () => 0);
}

function matVec(B, x) {
  const n = x.length;
  const y = zeros(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const row = B[i];
    for (let j = 0; j < n; j++) s += row[j] * x[j];
    y[i] = s;
  }
  return y;
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function gauss(aug) {
  const n = aug.length;
  const A = aug.map((row) => row.slice());
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
    if (Math.abs(A[p][k]) < 1e-14) throw new Error("DC system is singular");
    if (p !== k) [A[k], A[p]] = [A[p], A[k]];
    const piv = A[k][k];
    for (let j = k; j <= n; j++) A[k][j] /= piv;
    for (let i = 0; i < n; i++) {
      if (i === k) continue;
      const f = A[i][k];
      if (f === 0) continue;
      for (let j = k; j <= n; j++) A[i][j] -= f * A[k][j];
    }
  }
  return A.map((row) => row[n]);
}

function solveCG(A, b, tol = 1e-12) {
  const n = b.length;
  const x = zeros(n);
  const r = b.slice();
  const p = b.slice();
  let rs = dot(r, r);
  let it = 0;
  const maxIt = Math.max(40, 4 * n);
  for (; it < maxIt && Math.sqrt(rs) > tol; it++) {
    const Ap = matVec(A, p);
    const denom = dot(p, Ap);
    if (Math.abs(denom) < 1e-18) break;
    const alpha = rs / denom;
    for (let i = 0; i < n; i++) {
      x[i] += alpha * p[i];
      r[i] -= alpha * Ap[i];
    }
    const rs2 = dot(r, r);
    const beta = rs2 / rs;
    for (let i = 0; i < n; i++) p[i] = r[i] + beta * p[i];
    rs = rs2;
  }
  return { x, iterations: it, residual: Math.sqrt(rs) };
}

function injections(net, loadScale, busScale) {
  const n = net.buses.length;
  const byId = new Map(net.buses.map((b, i) => [b.id, i]));
  const pd = zeros(n);
  const pg = zeros(n);
  net.buses.forEach((b, i) => {
    const s = busScale?.[b.id] ?? 1;
    pd[i] = b.pd * loadScale * s;
  });
  let slack = 0;
  net.buses.forEach((b, i) => { if (b.type === 3) slack = i; });
  net.gens.forEach((g) => {
    const i = byId.get(g.bus);
    if (i === undefined || i === slack) return;
    pg[i] += g.pg;
  });
  const p = zeros(n);
  let nonSlack = 0;
  for (let i = 0; i < n; i++) {
    if (i === slack) continue;
    p[i] = (pg[i] - pd[i]) / net.baseMVA;
    nonSlack += pg[i] - pd[i];
  }
  const slackMW = -nonSlack;
  p[slack] = slackMW / net.baseMVA;
  const loadMW = pd.reduce((s, v) => s + v, 0);
  return { p, pd, pg, slack, slackMW, loadMW, byId };
}

function susceptanceList(net) {
  return net.branches.map(([from, to, x, tap, status]) => ({
    from, to, b: branchSusceptance(x, tap, status),
  }));
}

function buildFullB(net, byId) {
  const n = net.buses.length;
  const B = Array.from({ length: n }, () => zeros(n));
  for (const br of susceptanceList(net)) {
    if (!br.b) continue;
    const f = byId.get(br.from);
    const t = byId.get(br.to);
    B[f][f] += br.b;
    B[t][t] += br.b;
    B[f][t] -= br.b;
    B[t][f] -= br.b;
  }
  return B;
}

function reducedFromFull(B, idx) {
  const m = idx.length;
  return Array.from({ length: m }, (_, r) => idx.map((c) => B[idx[r]][c]));
}

function stampReduced(net, byId, idx) {
  const pos = new Map(idx.map((bus, k) => [bus, k]));
  const m = idx.length;
  const A = Array.from({ length: m }, () => zeros(m));
  for (const br of susceptanceList(net)) {
    if (!br.b) continue;
    const f = pos.get(byId.get(br.from));
    const t = pos.get(byId.get(br.to));
    if (f !== undefined) A[f][f] += br.b;
    if (t !== undefined) A[t][t] += br.b;
    if (f !== undefined && t !== undefined) {
      A[f][t] -= br.b;
      A[t][f] -= br.b;
    }
  }
  return A;
}

function flowsFrom(net, byId, theta) {
  const flows = [];
  for (const [from, to, x, tap, status] of net.branches) {
    const b = branchSusceptance(x, tap, status);
    const f = byId.get(from);
    const t = byId.get(to);
    const mw = b * (theta[f] - theta[t]) * net.baseMVA;
    flows.push({ from, to, mw });
  }
  return flows;
}

export function dcPowerFlow(net = IEEE14, opts = {}) {
  const loadScale = opts.loadScale ?? 1;
  const busScale = opts.busScale ?? {};
  const assembly = opts.assembly === "stamp" ? "stamp" : "incidence";
  const { p, slack, slackMW, loadMW, byId } = injections(net, loadScale, busScale);
  const n = net.buses.length;
  const idx = [];
  for (let i = 0; i < n; i++) if (i !== slack) idx.push(i);
  const B = buildFullB(net, byId);
  let theta = zeros(n);
  let iterations = null;
  let solverResidual = 0;

  if (assembly === "incidence") {
    const A = reducedFromFull(B, idx);
    const aug = A.map((row, k) => [...row, p[idx[k]]]);
    const x = gauss(aug);
    idx.forEach((bus, k) => { theta[bus] = x[k]; });
  } else {
    const A = stampReduced(net, byId, idx);
    const b = idx.map((bus) => p[bus]);
    const solved = solveCG(A, b);
    idx.forEach((bus, k) => { theta[bus] = solved.x[k]; });
    iterations = solved.iterations;
    solverResidual = solved.residual;
  }

  const pCalc = matVec(B, theta);
  let maxMismatchMW = 0;
  for (let i = 0; i < n; i++) maxMismatchMW = Math.max(maxMismatchMW, Math.abs((pCalc[i] - p[i]) * net.baseMVA));
  const anglesDeg = theta.map((t) => t * 180 / Math.PI);
  return {
    assembly: assembly === "incidence" ? "incidence-gauss" : "stamp-cg",
    theta,
    anglesDeg,
    slackMW,
    loadMW,
    flows: flowsFrom(net, byId, theta),
    maxMismatchMW,
    iterations,
    solverResidual,
    baseMVA: net.baseMVA,
  };
}

export function compareReplicas(net = IEEE14, opts = {}) {
  const a = dcPowerFlow(net, { ...opts, assembly: "incidence" });
  const b = dcPowerFlow(net, { ...opts, assembly: "stamp" });
  let maxAngleRad = 0;
  let maxFlowMW = 0;
  for (let i = 0; i < a.theta.length; i++) maxAngleRad = Math.max(maxAngleRad, Math.abs(a.theta[i] - b.theta[i]));
  for (let k = 0; k < a.flows.length; k++) maxFlowMW = Math.max(maxFlowMW, Math.abs(a.flows[k].mw - b.flows[k].mw));
  const agree = maxAngleRad < 1e-6 && maxFlowMW < 1e-3 && a.maxMismatchMW < 1e-4 && b.maxMismatchMW < 1e-3;
  return { a, b, maxAngleRad, maxFlowMW, agree };
}

export function economicDispatch(units, demand) {
  const lo0 = Math.min(...units.map((u) => u.b));
  const hi0 = Math.max(...units.map((u) => u.b + 2 * u.c * u.pmax)) + 1;
  function at(lambda) {
    let served = 0;
    const powers = units.map((u) => {
      let x = u.c > 0 ? (lambda - u.b) / (2 * u.c) : u.pmax;
      x = Math.min(u.pmax, Math.max(u.pmin, x));
      served += x;
      return x;
    });
    return { powers, served };
  }
  let lo = lo0;
  let hi = hi0;
  for (let k = 0; k < 70; k++) {
    const mid = (lo + hi) / 2;
    if (at(mid).served < demand) lo = mid;
    else hi = mid;
  }
  const lambda = (lo + hi) / 2;
  const { powers, served } = at(lambda);
  const marginal = units.map((u, i) => {
    const p = powers[i];
    const atBound = p <= u.pmin + 1e-6 || p >= u.pmax - 1e-6;
    return { id: u.id, p, incremental: u.b + 2 * u.c * p, atBound };
  });
  const cost = units.reduce((s, u, i) => s + u.b * powers[i] + u.c * powers[i] * powers[i], 0);
  return {
    lambda,
    powers,
    served,
    shortage: Math.max(0, demand - served),
    marginal,
    cost,
  };
}

export function storageSchedule(net, powerMW, energyMWh, soc0 = 0.5) {
  const H = net.length;
  const sorted = [...net].sort((a, b) => a - b);
  const med = sorted[Math.floor((H - 1) / 2)] ?? 0;
  let soc = Math.min(energyMWh, Math.max(0, soc0 * energyMWh));
  const charge = [];
  const discharge = [];
  const socTrace = [];
  for (let h = 0; h < H; h++) {
    let c = 0;
    let d = 0;
    if (net[h] > med && soc > 1e-9) {
      d = Math.min(powerMW, soc, net[h] - med);
      soc -= d;
    } else if (net[h] < med && soc < energyMWh - 1e-9) {
      c = Math.min(powerMW, energyMWh - soc, med - net[h]);
      soc += c;
    }
    charge.push(c);
    discharge.push(d);
    socTrace.push(soc);
  }
  const residual = net.map((v, h) => v - discharge[h] + charge[h]);
  const peak = (arr) => arr.reduce((m, v) => Math.max(m, v), -Infinity);
  return {
    charge, discharge, soc: socTrace, residual,
    peakBefore: peak(net), peakAfter: peak(residual),
    heuristic: "Charge below the median net load and discharge above it, within power and energy limits. Not an optimal power flow.",
  };
}

export function windCapacityFactor(ms) {
  if (ms < 3 || ms >= 25) return 0;
  if (ms >= 12) return 1;
  const t = (ms - 3) / 9;
  return t * t * t;
}

export function solarCapacityFactor(ghi) {
  return Math.max(0, Math.min(1, ghi / 1000)) * 0.85;
}

export function loadShape(tempC, hour) {
  const heat = Math.max(0, 15 - tempC) / 15;
  const cool = Math.max(0, tempC - 18) / 15;
  const evening = Math.exp(-0.5 * ((hour - 19) / 2.2) ** 2);
  const morning = Math.exp(-0.5 * ((hour - 8) / 1.8) ** 2);
  return 0.55 + 0.22 * heat + 0.2 * cool + 0.1 * evening + 0.05 * morning;
}

export function efficiencyScenario({
  electricityTWh = LBNL.electricityTWh,
  reductionPct = 10,
  directWaterL = LBNL.directWaterL,
  indirectWaterL = LBNL.indirectWaterL,
} = {}) {
  const savedTWh = electricityTWh * reductionPct / 100;
  const avgGW = savedTWh * 1000 / 8760;
  return {
    savedTWh,
    avgGW,
    directSavedL: directWaterL * reductionPct / 100,
    indirectSavedL: indirectWaterL * reductionPct / 100,
    directLperKwh: directWaterL / (electricityTWh * 1e9),
    indirectLperKwh: indirectWaterL / (electricityTWh * 1e9),
    note: "Proportional to the stated annual electricity and the stated water totals. Actual savings depend on cooling technology, generation mix and location.",
  };
}

function jacobiEigenvalues(Ain) {
  const n = Ain.length;
  const A = Ain.map((row) => row.slice());
  for (let sweep = 0; sweep < 32; sweep++) {
    let max = 0;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = A[p][q];
        const v = Math.abs(apq);
        if (v > max) max = v;
        if (v < 1e-15) continue;
        const app = A[p][p];
        const aqq = A[q][q];
        const tau = (aqq - app) / (2 * apq);
        const t = Math.abs(tau) < 1e-18
          ? 1
          : Math.sign(tau) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        A[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
        A[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
        A[p][q] = 0;
        A[q][p] = 0;
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue;
          const aik = A[k][p];
          const aiq = A[k][q];
          const np = c * aik - s * aiq;
          const nq = s * aik + c * aiq;
          A[k][p] = np;
          A[p][k] = np;
          A[k][q] = nq;
          A[q][k] = nq;
        }
      }
    }
    if (max < 1e-12) break;
  }
  return A.map((row, i) => row[i]).sort((a, b) => a - b);
}

export function jointKernel(coupling) {
  const d = DOMAINS.length;
  const m = 4;
  const n = d * m;
  const A = Array.from({ length: n }, () => zeros(n));
  const L = [
    [1, -1, 0, 0],
    [-1, 2, -1, 0],
    [0, -1, 2, -1],
    [0, 0, -1, 1],
  ];
  for (let dom = 0; dom < d; dom++) {
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) A[dom * m + i][dom * m + j] += L[i][j];
    }
  }
  const parent = DOMAINS.map((_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const unite = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };
  for (let i = 0; i < d; i++) {
    for (let j = i + 1; j < d; j++) {
      const c = Math.max(0, coupling?.[i]?.[j] ?? 0);
      if (c > 0) unite(i, j);
      for (let k = 0; k < m; k++) {
        const ii = i * m + k;
        const jj = j * m + k;
        A[ii][ii] += c;
        A[jj][jj] += c;
        A[ii][jj] -= c;
        A[jj][ii] -= c;
      }
    }
  }
  const eigenvalues = jacobiEigenvalues(A);
  const kernelDim = eigenvalues.filter((v) => Math.abs(v) < 1e-7).length;
  const predictedDim = new Set(DOMAINS.map((_, i) => find(i))).size;
  const roots = new Map();
  DOMAINS.forEach((_, i) => {
    const r = find(i);
    if (!roots.has(r)) roots.set(r, []);
    roots.get(r).push(i);
  });
  let kernelResidual = 0;
  for (const members of roots.values()) {
    const v = zeros(n);
    for (const dom of members) for (let k = 0; k < m; k++) v[dom * m + k] = 1;
    const Av = matVec(A, v);
    kernelResidual = Math.max(kernelResidual, Math.sqrt(dot(Av, Av)));
  }
  return { eigenvalues, kernelDim, predictedDim, dimension: n, kernelResidual };
}

export function canonicalize(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonicalize(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function rotr(n, x) {
  return (x >>> n) | (x << (32 - n));
}

/** SHA-256 without Web Crypto, so a local file:// open still seals a receipt. */
export function sha256HexPure(input) {
  const bytes = input instanceof Uint8Array ? input : new TextEncoder().encode(String(input));
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const bitLen = bytes.length * 8;
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padded.length - 4, bitLen >>> 0, false);
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  for (let i = 0; i < padded.length; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((n) => n.toString(16).padStart(8, "0")).join("");
}

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  if (globalThis.isSecureContext && globalThis.crypto?.subtle) {
    try {
      const buf = await crypto.subtle.digest("SHA-256", data);
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch {
      /* A local file page has no Web Crypto. The pure function is the same hash. */
    }
  }
  return sha256HexPure(data);
}

export const E47_REFERENCE = Object.freeze({
  carrier: 125,
  kernel: 47,
  omega: "47/125",
  omegaFloat: 47 / 125,
  operator: "K = (C − 6I)(C − 30I)",
  note: "Reference construction on the City's spin-2 carrier. The joint kernel on this page is a different operator. Its dimension is counted from the eigenvalues. It is not set to 47.",
});

export const PHASES = [
  { n: 1, name: "Independent DC engines", here: "Running", detail: "Incidence-matrix Gaussian elimination and a stamped conjugate-gradient solve of the same DC susceptance." },
  { n: 2, name: "Spectral comparison", here: "Running", detail: "Angle gap, flow gap, conservation residual, and a SHA-256 receipt. Not yet five external Python stacks." },
  { n: 3, name: "Forecast and playback", here: "Running", detail: "Open-Meteo hourly weather, stated wind and solar curves, and a time scrubber. HRRR, NWM and HEFS stay in the catalogue." },
  { n: 4, name: "Distribution engines", here: "Catalogued", detail: "OpenDSS and GridLAB-D are registered. They are not executed in the browser." },
  { n: 5, name: "Federated co-simulation", here: "Catalogued", detail: "HELICS is the reference federation layer. This page does not open a broker." },
  { n: 6, name: "Energy–water–compute laboratory", here: "Running", detail: "LBNL 2023 national totals, proportional savings only." },
  { n: 7, name: "Joint spectral operators", here: "Running", detail: "Five domain Laplacians plus explicit couplings. Kernel dimension is computed." },
  { n: 8, name: "Reproducible receipts", here: "Running", detail: "Canonical JSON of the twin inputs and both solver outputs, hashed in the browser." },
];
