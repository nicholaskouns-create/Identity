# GRID global national study template
Source reference: [Saudi monograph](../saudi/saudi-grid-analysis.docx), [trajectory](../saudi/trajectory.csv). Every jurisdiction is a coverage record, not a completed study.

## National report
1. Scope, date, operators, synchronous regions, frequency standard and data sources.
2. Baseline state: capacity by technology, annual generation/demand/imports, access, losses, storage, reliability and dispatch; distinguish instantaneous measurements from nameplate and annual statistics.
3. Energy-transition scenarios: baseline, 2030 and 2035 (or official national horizons), published targets versus assumptions; low/central/high cases and source years.
4. Dynamic state: region-specific measured frequency, inertia and response only with appropriate operator data. Aggregate swing relation 2E df/dt = f0 ΔP, with E in MW·s and ΔP in MW; signed imbalance and consistent units. Use validated representative test systems for hypothetical dynamics; do not infer actual dynamic stability from generation shares.
5. Resilience risk matrix: service access, reliability and restoration, weather and climate exposure, water availability, fuel affordability, supply adequacy, transition readiness. For every row record hazard, exposure, consequence, mitigation, source, measurement time, uncertainty, and status. Missing evidence = unknown; no weighted risk ranking by default. Public aggregate reporting only.
6. Convergent analysis: join compatible national observations by geography, observation time and evidence class. Preserve all unjoined data and report exclusions. No proximity-only causal claims.
7. Mitigation roadmap: public operator plans, diversified supply, storage, demand response, restoration preparedness and grid modernization; separate recommendations from verified outcomes.
8. Forecasting: time-ordered train/test splits, persistence and simple baselines, MAE/RMSE, directional accuracy, interval coverage; retain E5 commitment timestamps and subsequent observed truth. CAISO skill is not transferred to other grids without evaluation.
9. Reproducibility: raw source references, retrieval time, publication/observation time, transformations, input hashes, version, units, tests, limitations and country-level coverage.

## Stream contracts
- World Bank: seven annual indicators; latest non-null observation per indicator and country, with original year; different years are not a single contemporaneous measurement. Access and losses are descriptive, not outage probabilities. 195-country roster is 193 UN members and two observer states; territories and additional electricity-market economies can be separately added. No observation is fabricated for absent records.
- Ember annual electricity: separate acquisition of calendar-year generation, demand, trade, capacity and emissions, with source SHA-256 and original aggregate labels. Monthly Ember and UN statistics remain prospective adapters.
- Grid source registry: EIA-930, CAISO/ISO/RTO relay, ERCOT frequency/inertia, ODIN outages, NREL, EPA, USGS water, NOAA/NWS, NIFC, data-center and published test-system inputs. US-only sources remain US-only. The archived relay is a regional snapshot, not a national sum.
- Radar shared streams: MRMS (US), USGS earthquakes (global), NOAA SWPC Kp/aurora (global model/observations distinguished), NWS/NIFC (US), NASA GIBS imagery, FIRMS thermal detections, satellite inventory, Sentinel-2 raster receipts, ground camera catalogs. A catalog is not a measurement. Weather radar reflectivity is not velocity or complex I/Q. No operational electrical consequence inferred from a hazard alone.
- Global extensions: national operators, meteorological services, GDACS and WMO; adapters and national aggregation still required. Source directory: https://github.com/nicholaskouns-create/Radar/blob/main/MULTIMODAL.md
- E47 spectral outputs remain distinct from raw data and forecast outcomes. Regional raster receipt is a local experiment; no national operational performance extrapolation.

## Status
The browser loads the archived national snapshot and can request annual indicators directly. GitHub Actions run 48918758682 succeeded: 194/195 states have observations, 1,251/1,365 fields, all seven series acquired, 145 complete records. Vatican City (VA) has no World Bank observation in this archive. The separate Ember/stream inventory workflow is tracked independently; country-level hazard joins, operator dynamic studies and browser runtime verification remain outstanding. See actual JSON and workflow receipts for execution status.

## Distributed observation boundary (2026-12-11)
Two supplied GRID-GLOBAL-1 files were byte-identical empty national templates (195 identifiers, no annual, dynamic or environmental fields). They do not replace the independently acquired 194-state annual archive. CAISO, RELAY and RASTER receipts retain their own geographic scope. Distributed processing can compose known bounds, not manufacture absent national telemetry. [Murmuration compositional recovery](https://nicholaskouns-create.github.io/Identity/murmuration/graph/evolution/#distributed-recovery).
