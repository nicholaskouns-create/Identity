import test from "node:test";
import assert from "node:assert/strict";
import {
  IEEE14, LBNL, compareReplicas, dcPowerFlow, economicDispatch, efficiencyScenario,
  jointKernel, storageSchedule, windCapacityFactor, solarCapacityFactor, DISPATCH_UNITS,
  sha256Hex, canonicalize,
} from "./core.js";

test("IEEE 14 published load is 259 MW and DC balance closes", () => {
  const load = IEEE14.buses.reduce((s, b) => s + b.pd, 0);
  assert.ok(Math.abs(load - 259) < 1e-9);
  const flow = dcPowerFlow();
  assert.ok(Math.abs(flow.loadMW - 259) < 1e-9);
  assert.ok(Math.abs(flow.slackMW - (259 - 40)) < 1e-6);
  assert.ok(flow.maxMismatchMW < 1e-6);
  assert.equal(flow.anglesDeg[0], 0);
});

test("two DC assemblies agree", () => {
  const cmp = compareReplicas(IEEE14, { loadScale: 1.15 });
  assert.equal(cmp.agree, true);
  assert.ok(cmp.maxAngleRad < 1e-8);
  assert.ok(cmp.maxFlowMW < 1e-4);
  assert.ok(cmp.b.iterations > 0);
});

test("dispatch serves the demand inside generator limits", () => {
  const d = economicDispatch(DISPATCH_UNITS, 1000);
  assert.ok(d.shortage < 1e-3);
  assert.ok(Math.abs(d.served - 1000) < 1e-3);
  d.marginal.forEach((m, i) => {
    const u = DISPATCH_UNITS[i];
    assert.ok(m.p >= u.pmin - 1e-6 && m.p <= u.pmax + 1e-6);
  });
  const free = d.marginal.filter((m) => !m.atBound);
  if (free.length >= 2) {
    const spread = Math.max(...free.map((m) => m.incremental)) - Math.min(...free.map((m) => m.incremental));
    assert.ok(spread < 1e-2);
  }
});

test("storage does not raise the peak of a varying net load", () => {
  const net = Array.from({ length: 24 }, (_, h) => 900 + 400 * Math.sin((h - 6) / 24 * Math.PI * 2));
  const s = storageSchedule(net, 200, 800);
  assert.ok(s.peakAfter <= s.peakBefore + 1e-6);
  s.soc.forEach((soc) => {
    assert.ok(soc >= -1e-6 && soc <= 800 + 1e-6);
  });
});

test("wind and solar curves match their stated knots", () => {
  assert.equal(windCapacityFactor(2), 0);
  assert.equal(windCapacityFactor(25), 0);
  assert.equal(windCapacityFactor(12), 1);
  assert.ok(Math.abs(windCapacityFactor(6) - (3 / 9) ** 3) < 1e-12);
  assert.equal(solarCapacityFactor(0), 0);
  assert.ok(Math.abs(solarCapacityFactor(1000) - 0.85) < 1e-12);
  assert.equal(solarCapacityFactor(5000), 0.85);
});

test("efficiency scenario recovers the published 10 percent illustration", () => {
  const e = efficiencyScenario({ electricityTWh: 176, reductionPct: 10, directWaterL: LBNL.directWaterL, indirectWaterL: LBNL.indirectWaterL });
  assert.ok(Math.abs(e.savedTWh - 17.6) < 1e-9);
  assert.ok(Math.abs(e.avgGW - 2.009132420091324) < 1e-9);
  assert.ok(Math.abs(e.directSavedL - 6.6e9) < 1);
  assert.ok(Math.abs(e.indirectSavedL - 8e10) < 1);
});

test("joint kernel dimension follows the coupling graph, not 47", () => {
  const z = Array.from({ length: 5 }, () => Array(5).fill(0));
  const open = jointKernel(z);
  assert.equal(open.predictedDim, 5);
  assert.equal(open.kernelDim, 5);
  assert.notEqual(open.kernelDim, 47);
  const chain = z.map((row) => row.slice());
  for (let i = 0; i < 4; i++) chain[i][i + 1] = 0.2;
  const linked = jointKernel(chain);
  assert.equal(linked.predictedDim, 1);
  assert.equal(linked.kernelDim, 1);
  const split = z.map((row) => row.slice());
  split[0][1] = 0.4;
  split[2][3] = 0.4;
  const parts = jointKernel(split);
  assert.equal(parts.predictedDim, 3);
  assert.equal(parts.kernelDim, 3);
  assert.ok(parts.kernelResidual < 1e-9);
  assert.ok(linked.kernelResidual < 1e-9);
});

test("receipt hash is stable", async () => {
  const body = canonicalize({ b: 1, a: [2, 1] });
  assert.equal(body, '{"a":[2,1],"b":1}');
  const hex = await sha256Hex(body);
  assert.equal(hex.length, 64);
  assert.equal(hex, await sha256Hex(body));
});
