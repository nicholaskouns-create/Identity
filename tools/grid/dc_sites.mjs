#!/usr/bin/env node
// The day's OpenStreetMap data-center snapshot → datacenter-sites.json, the light file Grid reads first.
// Runs in .github/workflows/grid-daily.yml with the same code the browser runs (grid/live/datacenters.js), so the
// relay's sites and a browser's own Overpass read are counted identically.
//   node tools/grid/dc_sites.mjs out/datacenters.json out/datacenter-sites.json
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DC = await import(pathToFileURL(join(here, '..', '..', 'grid', 'live', 'datacenters.js')).href);
const [inp, out] = process.argv.slice(2);
if (!inp || !out) { console.error('usage: dc_sites.mjs IN.json OUT.json'); process.exit(2); }
const compact = JSON.parse(readFileSync(inp, 'utf8'));
const light = DC.lightSites(compact);
writeFileSync(out, JSON.stringify(light));
console.log(JSON.stringify({ sites: light.rows.length, features: light.features, rules: light.rules, stale: light.stale, error: light.error }));
