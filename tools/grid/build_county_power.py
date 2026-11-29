#!/usr/bin/env python3
"""Build Grid's county electricity layer and its data-center reference figures.

Outputs, under grid/data/:

  county-power.json
      Annual electricity load of every county in the contiguous United States, 2016-2023, and
      each county's share of the balancing authority (BA) that serves it. Grid multiplies those
      shares by each BA's live EIA-930 demand to estimate a county's electricity use this hour.

      Source: NREL HistoricalLoadData (the code and data behind Obika, Cole and Rivers 2025,
      "Hourly Electricity Demand Profiles for Each County in the Contiguous United States",
      OEDI submission 8562), pinned by commit. Files read:
        data/county_load_magnitudes.csv      annual county load, MWh (2016-2023)
        data/county_zone_load_percentage.csv share of each county's load served by each
                                             EIA-930 BA or BA subregion ("zone")
        data/county_ftm_sales_estimates.csv  used only for Connecticut, which NREL publishes
                                             by planning region and has no load magnitude for
        data/population/processed/county_populations_by_year.csv
        data/baseline_load_profiles/processed/<BA>.csv  hourly EIA-930 demand, imputed
        data/EIA930_Reference_Tables.xlsx    BA and subregion names
        config/*_county_subregion_map.json   which ISO each subregion belongs to

      How NREL built the annual county loads (load_scaling/calculate_county_zone_area_coverage):
      each zone's EIA-930 load is spread over the census tracts inside it in proportion to
      2020 population, summed to counties, then scaled so every state matches its EIA-861
      retail sales. Load therefore follows people within a zone: a small BA dominated by data
      centers (Grant County PUD, WA) carries them into its county, but data centers inside a
      large zone (Dominion, VA) are spread over the whole zone.

      Share of a BA, per county c and BA b:
          x(c,z) = w(c,z) * L(c)                 (w: share of c's load in zone z; L: 2023 load)
          s(c,b) = sum_{z in b} x(c,z) / sum_{c', z in b} x(c',z)
      so the shares of every BA sum to 1 over the counties it serves (Connecticut's planning
      regions stay in the denominator, though they have no county on Grid's map).

  datacenter-reference.json
      LBNL's national data-center electricity and water figures for 2023 and EPRI's
      data-center electricity by state for 2023, transcribed from the reports with page and
      table numbers. The EPRI rows must add up to EPRI's own national total to the MWh.

Run from the repository root, with a checkout of github.com/NREL/HistoricalLoadData:
  python3 tools/grid/build_county_power.py --nrel PATH [--check]
"""
import argparse
import csv
import glob
import hashlib
import json
import math
import os
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "grid" / "data"
NREL_COMMIT = "06d09b2a426b8606acae1bbe6edb8bb708c11ecb"   # 2026-05-04, "Correct mislabeled column headers"
YEARS = list(range(2016, 2024))
ATLAS = DATA / "us-counties-10m.json"
MIN_PIECE = 1e-4   # a county's load in a BA below 0.01 % of the county's total is a border sliver: left out

# ---------------------------------------------------------------- data-center reference figures
# LBNL: Shehabi, A., Smith, S.J., Hubbard, A., Newkirk, A., Lei, N., Siddik, M.A.B., Holecek, B.,
# Koomey, J., Masanet, E., Sartor, D. (2024). 2024 United States Data Center Energy Usage Report.
# LBNL-2001637. doi:10.71468/P1WC7Q
LBNL = {
    "title": "2024 United States Data Center Energy Usage Report",
    "authors": "Shehabi, Smith, Hubbard, Newkirk, Lei, Siddik, Holecek, Koomey, Masanet and Sartor",
    "publisher": "Lawrence Berkeley National Laboratory", "report": "LBNL-2001637", "doi": "10.71468/P1WC7Q",
    "url": "https://eta-publications.lbl.gov/sites/default/files/2024-12/us_data_center_energy_usage_report_lbnl-2001637.pdf",
    "year": 2023,
    "electricity_twh": 176, "share_of_us": 0.044,                       # p. 7
    "projection_2028_twh": [325, 580], "projection_2028_share": [0.067, 0.12],   # p. 7
    "direct_water_liters": 66e9,                                          # p. 57: on-site cooling, consumed
    "direct_water_hyperscale_colo_share": 0.84,                           # p. 57
    "indirect_water_liters": 800e9,                                       # p. 58: "nearly 800 billion liters"
    "indirect_l_per_kwh": 4.52,                                           # p. 58, national average for data centers
    "pages": {"electricity": 7, "direct_water": 57, "indirect_water": 58},
}
# EPRI (2024). Powering Intelligence: Analyzing Artificial Intelligence and Data Center Energy
# Consumption. White paper 3002028905, May 2024. Appendix A, Table A1 (pp. 28-29): 2023 data-center
# load in MWh/y and as a share of total state electricity consumption, for the 44 states with
# significant data-center load. Table 3 (p. 18) gives the national 2023 average load used as a check.
EPRI = {
    "title": "Powering Intelligence: Analyzing Artificial Intelligence and Data Center Energy Consumption",
    "publisher": "Electric Power Research Institute (EPRI)", "product": "3002028905", "date": "May 2024",
    "url": "https://restservice.epri.com/publicdownload/000000003002028905/0/Product",
    "table": "Table A1, Appendix A, pp. 28-29", "year": 2023,
    "national_check_mwh": 152120846,   # Table 3, p. 18: average 2023 data-center load
}
EPRI_A1 = [  # state, 2023 data-center load (MWh), share of state electricity consumption (%)
    ("AL", 1489200, 1.71), ("AZ", 6253268, 7.43), ("CA", 9331619, 3.70), ("CO", 1509640, 2.66),
    ("CT", 262800, 0.95), ("FL", 1384080, 0.56), ("GA", 6175391, 4.26), ("HI", 8760, 0.10),
    ("ID", 148920, 0.57), ("IL", 7450176, 5.48), ("IN", 192720, 0.19), ("IA", 6193320, 11.43),
    ("KS", 8760, 0.02), ("KY", 1620600, 2.15), ("LA", 78840, 0.08), ("ME", 26280, 0.22),
    ("MD", 96360, 0.16), ("MA", 1062369, 2.08), ("MI", 525600, 0.52), ("MN", 824316, 1.24),
    ("MO", 972360, 1.21), ("MT", 578160, 3.71), ("NE", 3959520, 11.70), ("NV", 3416707, 8.69),
    ("NH", 17520, 0.16), ("NJ", 4038360, 5.42), ("NM", 402960, 1.48), ("NY", 4067385, 2.84),
    ("NC", 2672676, 1.92), ("ND", 3915720, 15.42), ("OH", 2363886, 1.58), ("OK", 1226400, 1.76),
    ("OR", 6413663, 11.39), ("PA", 4590240, 3.16), ("RI", 17520, 0.23), ("SC", 2023560, 2.45),
    ("SD", 70080, 0.52), ("TN", 1327140, 1.30), ("TX", 21813159, 4.59), ("UT", 2562037, 7.68),
    ("VA", 33851122, 25.59), ("WA", 5171612, 5.69), ("WI", 148920, 0.21), ("WY", 1857120, 11.26),
]
STATE_FIPS = {"01": "AL", "04": "AZ", "05": "AR", "06": "CA", "08": "CO", "09": "CT", "10": "DE", "11": "DC", "12": "FL", "13": "GA",
              "16": "ID", "17": "IL", "18": "IN", "19": "IA", "20": "KS", "21": "KY", "22": "LA", "23": "ME", "24": "MD", "25": "MA",
              "26": "MI", "27": "MN", "28": "MS", "29": "MO", "30": "MT", "31": "NE", "32": "NV", "33": "NH", "34": "NJ", "35": "NM",
              "36": "NY", "37": "NC", "38": "ND", "39": "OH", "40": "OK", "41": "OR", "42": "PA", "44": "RI", "45": "SC", "46": "SD",
              "47": "TN", "48": "TX", "49": "UT", "50": "VT", "51": "VA", "53": "WA", "54": "WV", "55": "WI", "56": "WY",
              "02": "AK", "15": "HI", "72": "PR"}


def sha256(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def sig(x, n=5):
    """Round to n significant figures (shares span 1 down to about 1e-6)."""
    if not x:
        return 0
    return float(f"{x:.{n}g}")


def read_rows(p):
    with open(p, newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def build(nrel, check_only=False):
    nrel = Path(nrel)
    head = subprocess.run(["git", "-C", str(nrel), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    if head != NREL_COMMIT:
        sys.exit(f"NREL HistoricalLoadData is at {head or '?'}; this build is pinned to {NREL_COMMIT}. Check out that commit.")
    files = {
        "load": "data/county_load_magnitudes.csv",
        "zone": "data/county_zone_load_percentage.csv",
        "ftm": "data/county_ftm_sales_estimates.csv",
        "pop": "data/population/processed/county_populations_by_year.csv",
        "ref": "data/EIA930_Reference_Tables.xlsx",
    }
    load = {r["FIPS"][1:]: [float(r[str(y)]) for y in YEARS] for r in read_rows(nrel / files["load"])}
    ftm = {r["FIPS"][1:]: [float(r[str(y)]) for y in YEARS] for r in read_rows(nrel / files["ftm"])}
    pop = {r["FIPS"][1:]: float(r["2023"]) for r in read_rows(nrel / files["pop"])}
    share = defaultdict(dict)   # fips -> zone -> w(c, z) in 2023
    for r in read_rows(nrel / files["zone"]):
        w = float(r["2023"] or 0)
        if w > 0:
            share[r["FIPS"][1:]][r["EIAcode"]] = w

    # zone -> parent BA (ISO) from NREL's county-subregion maps; other zones are BAs themselves
    parent = {}
    for f in sorted(glob.glob(str(nrel / "config" / "*_county_subregion_map.json"))):
        iso = os.path.basename(f).split("_")[0].upper()
        files["cfg_" + iso.lower()] = os.path.relpath(f, nrel)
        for zones in json.load(open(f, encoding="utf-8")).values():
            for z in zones:
                if parent.setdefault(z, iso) != iso:
                    sys.exit(f"zone {z} maps to two ISOs")
    ba_of = lambda z: parent.get(z, z)  # noqa: E731

    import openpyxl
    wb = openpyxl.load_workbook(nrel / files["ref"], read_only=True)
    ba_name, zone_name = {}, {}
    for i, row in enumerate(wb["BAs"].iter_rows(values_only=True)):
        if i and row[0]:
            ba_name[row[0]] = row[1]
    for i, row in enumerate(wb["BA Subregions"].iter_rows(values_only=True)):
        if i and row[2]:
            zone_name[str(row[2])] = row[3]

    # Load basis per county: NREL's 2023 load magnitude; Connecticut's planning regions have none and use
    # their retail-sales estimate, which NREL scales to the same state total.
    basis = {}
    for f, ws in share.items():
        if f in load:
            basis[f] = load[f][-1]
        elif f in ftm and f.startswith("09"):
            basis[f] = ftm[f][-1]
        else:
            sys.exit(f"county {f} has zone shares but no load")
    x = defaultdict(lambda: defaultdict(float))   # ba -> fips -> sum_z in ba of w*L
    for f, ws in share.items():
        for z, w in ws.items():
            x[ba_of(z)][f] += w * basis[f]
    A = {b: sum(v.values()) for b, v in x.items()}

    # 2023 average EIA-930 demand per BA, from NREL's imputed hourly profiles (UTC hours of 2023)
    avg = {}
    for b in A:
        p = nrel / "data" / "baseline_load_profiles" / "processed" / f"{b}.csv"
        files["profile_" + b] = os.path.relpath(p, nrel)
        vals = [float(r["value"]) for r in read_rows(p) if r["timestamp"].startswith("2023-")]
        if len(vals) not in (8760, 8784):
            sys.exit(f"{b}: {len(vals)} hours in 2023")
        avg[b] = sum(vals) / len(vals)

    atlas = {g["id"]: g["properties"]["name"] for g in json.load(open(ATLAS, encoding="utf-8"))["objects"]["counties"]["geometries"]}
    rows, max_dev = [], 0.0
    for b in A:
        dev = abs(sum(v for v in x[b].values()) / A[b] - 1)
        max_dev = max(max_dev, dev)
    unmatched = sorted(f for f in share if f not in atlas)
    if any(not f.startswith("09") for f in unmatched):
        sys.exit(f"NREL counties missing from the county map: {[f for f in unmatched if not f.startswith('09')]}")
    dropped = 0.0   # county load in BA pieces below MIN_PIECE, as a fraction of the national total
    for f in sorted(share):
        if f not in atlas:
            continue
        bas = []
        frac = defaultdict(float)
        for z, w in share[f].items():
            frac[ba_of(z)] += w
        for b, fr in sorted(frac.items(), key=lambda kv: -kv[1]):
            if fr < MIN_PIECE:   # slivers of a tract polygon across a BA border
                dropped += fr * basis[f]
                continue
            bas.append([b, sig(fr, 4), sig(x[b][f] / A[b], 5)])
        main = max(share[f].items(), key=lambda kv: kv[1])[0]
        rows.append([f, [round(v) for v in load[f]], round(pop.get(f, 0)), bas, main])
    conus = [f for f in atlas if f[:2] not in ("02", "15", "60", "66", "69", "72", "78")]
    missing = sorted(set(conus) - {r[0] for r in rows})

    # Independent check: California's Energy Commission publishes measured county consumption. NREL kept
    # its 2023 table in the repository for the same comparison (validation/load_magnitudes.ipynb).
    cec_file = "validation/data/county_load_magnitudes/california/AGG_CONSUMPTION_ELEC_COUNTY_TBL_ada.xlsx"
    files["cec"] = cec_file
    cec = defaultdict(float)
    for i, row in enumerate(openpyxl.load_workbook(nrel / cec_file, read_only=True).worksheets[0].iter_rows(values_only=True)):
        if i and row[0] == 2023 and row[5] is not None:
            cec[str(row[2]).strip().upper()] += float(row[5]) * 1000   # GWh -> MWh
    by_name = {atlas[f].upper(): f for f in atlas if f.startswith("06")}
    pairs = [(load[by_name[n]][-1], v) for n, v in cec.items() if n in by_name and v > 0]
    errs = sorted(abs(a / b - 1) for a, b in pairs)
    tot_nrel, tot_cec = sum(a for a, _ in pairs), sum(b for _, b in pairs)
    california = {"counties": len(pairs), "median_abs_error": round(errs[len(errs) // 2], 3),
                  "within_25pct": sum(1 for e in errs if e <= 0.25), "state_total_ratio": round(tot_nrel / tot_cec, 3),
                  "note": "NREL 2023 county load vs California Energy Commission 2023 county consumption (all sectors)."}

    used_zones = sorted({z for ws in share.values() for z in ws})
    out = {
        "schema": "KKP-GRID-COUNTY-POWER-1.0",
        "source": {
            "title": "Hourly Electricity Demand Profiles for Each County in the Contiguous United States",
            "authors": "Kodi Obika, Wesley Cole and Mark Rivers", "publisher": "National Renewable Energy Laboratory",
            "dataset": "https://data.openei.org/submissions/8562", "year": 2025,
            "repository": "https://github.com/NREL/HistoricalLoadData", "commit": NREL_COMMIT,
            "files": {k: {"path": v, "sha256": sha256(nrel / v)} for k, v in sorted(files.items())},
        },
        "method": ("Annual county load (MWh): each EIA-930 balancing-area zone's load spread over its census tracts by 2020 "
                   "population, summed to counties, then scaled so each state matches EIA-861 retail sales (NREL). "
                   "Share of a BA: a county's 2023 load in that BA's zones over the BA's total. Live estimate: "
                   "sum over the county's BAs of share x the BA's EIA-930 demand this hour."),
        "years": YEARS,
        "fields": ["fips", "mwh", "pop2023", "bas [ba, fraction of the county's load in this BA, county's share of the BA's load]", "main zone"],
        "rows": rows,
        "ba": {b: {"name": ba_name.get(b, b), "mwh2023": round(A[b]), "avg_mw_2023": round(avg[b], 1),
                   "counties": sum(1 for f in x[b] if f in atlas)} for b in sorted(A)},
        "zones": {z: {"name": zone_name.get(z, ba_name.get(z, z)), "ba": ba_of(z)} for z in used_zones},
        "coverage": {"counties": len(rows), "not_on_map": unmatched,
                     "on_map_without_data": missing,
                     "note": "Contiguous United States. Connecticut is published by planning region, which the county map "
                             "does not use; Alaska and Hawaii are outside the dataset."},
        "check": {"max_share_sum_deviation": max_dev, "bas": len(A), "load_2023_twh": round(sum(load[f][-1] for f in load) / 1e6, 2),
                  "dropped_pieces_below": MIN_PIECE, "dropped_share_of_load": sig(dropped / sum(basis.values()), 3),
                  "california_cec_2023": california},
    }

    ref = {
        "schema": "KKP-GRID-DC-REFERENCE-1.0",
        "lbnl": LBNL,
        "epri": {**EPRI, "fields": ["state", "mwh_2023", "share_of_state_pct"], "rows": [list(r) for r in EPRI_A1]},
        "check": {"epri_rows": len(EPRI_A1), "epri_sum_mwh": sum(r[1] for r in EPRI_A1)},
    }
    # Transcription checks: EPRI's 44 rows add to its own national figure; LBNL's units agree.
    if ref["check"]["epri_sum_mwh"] != EPRI["national_check_mwh"]:
        sys.exit(f"EPRI Table A1 sums to {ref['check']['epri_sum_mwh']}, not {EPRI['national_check_mwh']}")
    if len({r[0] for r in EPRI_A1}) != 44 or not set(r[0] for r in EPRI_A1) <= set(STATE_FIPS.values()):
        sys.exit("EPRI states: expected 44 distinct postal codes")
    if max_dev > 1e-9:
        sys.exit(f"BA shares do not sum to 1 (max deviation {max_dev})")

    print(json.dumps({"counties": len(rows), "bas": len(A), "on_map_without_data": missing, "not_on_map": unmatched,
                      "load_2023_twh": out["check"]["load_2023_twh"], "dropped_share_of_load": out["check"]["dropped_share_of_load"],
                      "california_cec_2023": california, "epri_sum_mwh": ref["check"]["epri_sum_mwh"]}, indent=1))
    if check_only:
        return
    (DATA / "county-power.json").write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    (DATA / "datacenter-reference.json").write_text(json.dumps(ref, separators=(",", ":")), encoding="utf-8")
    for n in ("county-power.json", "datacenter-reference.json"):
        print(n, (DATA / n).stat().st_size, "bytes", sha256(DATA / n))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--nrel", required=True, help="checkout of github.com/NREL/HistoricalLoadData")
    ap.add_argument("--check", action="store_true", help="verify only, write nothing")
    a = ap.parse_args()
    build(a.nrel, a.check)
