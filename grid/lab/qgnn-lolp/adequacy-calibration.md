# Aggregate resource adequacy calibration · evidence and identifiability

## Publisher references (reviewed December 2026)

- [CAISO seasonal assessment library](https://www.caiso.com/library/seasonal-assessments): 2026 public stochastic model (195.03 MB, posted May 4, 2026), accompanying technical appendix, multi-hour stack model, and seasonal report. The public model is located, not downloaded or executed in this increment.
- [CAISO 2026 assessment](https://www.caiso.com/generation-transmission/resource-adequacy/2026-summer-loads-and-resources-assessment): public planning adequacy criterion of one loss-of-load day per ten years; reported modeled surplus of 2,547 MW at that planning criterion and required planning reserve margin of 25%. These are study outputs, not current operating reserves or a fitted distribution.
- [NERC GADS](https://www.nerc.com/programs/reliability-assessment--performance-analysis/generating-availability-data-system): historical equipment availability statistics; aggregate fleet statistics do not establish region-hour joint availability.
- [CPUC study history](https://www.cpuc.ca.gov/industries-and-topics/electrical-energy/electric-power-procurement/resource-adequacy-homepage/resource-adequacy-history): independent probabilistic planning studies.
- [ENTSO-E ERAA 2025](https://www.entsoe.eu/eraa/2025/reports%26results/): pan-European adequacy methodology, assumptions and aggregate LOLE/ENS output.
- [EIA Form 930](https://www.eia.gov/electricity/930-content/about.html): aggregate balancing authority telemetry. Observed generation is not available capacity. Interchange observations are not verified electrical network topology.

## First-principles calibration contract

For a finite joint scenario distribution with weights w_s >= 0, sum_s w_s = 1, define shortage X_s = max(D_s - A_s,0). Then LOLP = sum_s w_s 1{X_s > 0} and EENS = Δt sum_s w_s X_s. The existing Python adequacy function evaluates these exactly on supplied finite distributions. A planning LOLE measured in event-days cannot be treated as an hourly probability; reconcile its temporal aggregation and convention first. Supply calibration needs a separately documented joint scenario distribution, including temporal dependence and the publisher's assumptions. Demand forecast residuals alone do not identify A_s.

### Identifiability example (synthetic, not an electrical region)

Let D=10 and two equally structured distributions:
- A=10 with probability 0.9; A=9 with probability 0.1.
- A=10 with probability 0.9; A=2 with probability 0.1.

Both give LOLP=0.1. With Δt=1 hour they give EENS=0.1 and 0.8 respectively. Thus even a known LOLP does not identify shortage magnitude or supply availability. A single LOLE target cannot uniquely calibrate the distribution.

## Evidence status

The official aggregate planning references and regional reporting identifiers are recorded in adequacy-sources.json. Actual supply distributions have not been reconstructed, physical transmission adjacency has not been independently established, and no operational regional LOLP values are produced. The independent prospective CAISO demand experiment is a different empirical question, recorded under prospective-protocol.json. Its outcomes cannot substitute for observed load-loss labels or supply-distribution validation.
