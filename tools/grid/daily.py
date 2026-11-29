#!/usr/bin/env python3
"""Grid daily relay (KKP-GRID-DAILY-1.0).

Runs once a day on GitHub Actions (.github/workflows/grid-daily.yml) and publishes, to the orphan
branch `grid-daily`:

  datacenters.json   Every OpenStreetMap feature in the United States tagged telecom=data_center or
                     building=data_center, read from the Overpass API, in the compact form that
                     grid/live/datacenters.js (compactOverpass) also produces. One query a day for
                     everyone, instead of one per browser.
  water-use.json     USGS "Estimated Use of Water in the United States County-Level Data for 2015"
                     (Dieter and Linsey 2018, version 2.0; doi:10.5066/F7TB15V5), read from ScienceBase.
                     The file is published only if its counties add up to USGS's national total of
                     322 billion gallons a day (Circular 1441) within 1.5 percent. The dataset is fixed,
                     so once a run has passed, later runs carry that result forward.

A source that fails keeps the last good file, marked stale with the error, and never anything invented.

  python tools/grid/daily.py --previous prev/ --out out/
"""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import sys
import time
from datetime import datetime, timezone

UA = "Grid daily relay (https://github.com/nicholaskouns-create/Identity; grid/live/datacenters.js)"
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
# Identical to DC_QUERY in grid/live/datacenters.js.
DC_QUERY = ('[out:json][timeout:240][maxsize:536870912];area["ISO3166-1"="US"][admin_level=2]->.us;'
            '(nwr["telecom"="data_center"](area.us);nwr["building"="data_center"](area.us););out geom qt;')
KEEP_TAGS = ["name", "alt_name", "operator", "owner", "brand", "telecom", "building", "building:levels", "height", "landuse",
             "start_date", "addr:housenumber", "addr:street", "addr:city", "addr:state", "addr:postcode", "website", "wikidata"]

SCIENCEBASE_ITEM = "5af3311be4b0da30c1b245d8"
USGS = {
    "title": "Estimated Use of Water in the United States County-Level Data for 2015",
    "authors": "Cheryl A. Dieter and Kristin S. Linsey", "publisher": "U.S. Geological Survey", "version": "2.0 (June 2018)",
    "doi": "10.5066/F7TB15V5", "item": f"https://www.sciencebase.gov/catalog/item/{SCIENCEBASE_ITEM}",
    "circular": "USGS Circular 1441, Estimated use of water in the United States in 2015 (Dieter and others, 2018)",
}
REFERENCE_TOTAL_BGAL_D = 322.0   # Circular 1441: about 322 billion gallons per day in 2015, all categories
TOLERANCE = 0.015
# Compact field -> USGS column (Mgal/d unless noted). Order matches WATER_FIELDS in grid/live/datacenters.js.
COLUMNS = [("fips", "FIPS"), ("pop_k", "TP-TotPop"), ("total", "TO-Wtotl"), ("fresh", "TO-WFrTo"), ("saline", "TO-WSaTo"),
           ("ground", "TO-WGWTo"), ("surface", "TO-WSWTo"), ("ps", "PS-Wtotl"), ("do", "DO-WFrTo"), ("in", "IN-Wtotl"),
           ("ir", "IR-WFrTo"), ("li", "LI-WFrTo"), ("aq", "AQ-Wtotl"), ("mi", "MI-Wtotl"), ("pt", "PT-Wtotl"),
           ("ir_cu", "IR-CUsFr"), ("pt_cu", "PT-CUTot")]
REQUIRED = {"FIPS", "TO-Wtotl"}


def now_utc():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def err(e):
    return f"{type(e).__name__}: {e}"[:300]


# ---------------------------------------------------------------- data centers
def compact(j):
    """Same structure as compactOverpass() in grid/live/datacenters.js (checked by test_grid_datacenters.mjs)."""
    if not isinstance(j, dict) or not isinstance(j.get("elements"), list):
        raise ValueError("Overpass: unexpected response")

    def keep(t):
        t = t or {}
        return {k: str(t[k]) for k in KEEP_TAGS if t.get(k) is not None and str(t[k]).strip() != ""}

    def ok(p):
        return isinstance(p, dict) and all(isinstance(p.get(k), (int, float)) and not isinstance(p.get(k), bool) for k in ("lon", "lat"))

    out = []
    for e in j["elements"]:
        if not isinstance(e, dict) or not isinstance(e.get("id"), int):
            continue
        tags = keep(e.get("tags"))
        if e.get("type") == "node" and ok(e):
            out.append({"t": "n", "id": e["id"], "tags": tags, "p": [e["lon"], e["lat"]]})
        elif e.get("type") == "way" and isinstance(e.get("geometry"), list):
            g = [[p["lon"], p["lat"]] for p in e["geometry"] if ok(p)]
            if len(g) >= 2:
                out.append({"t": "w", "id": e["id"], "tags": tags, "g": g})
        elif e.get("type") == "relation" and isinstance(e.get("members"), list):
            m = []
            for x in e["members"]:
                if isinstance(x, dict) and x.get("type") == "way" and x.get("role") in ("outer", "") and isinstance(x.get("geometry"), list):
                    g = [[p["lon"], p["lat"]] for p in x["geometry"] if ok(p)]
                    if len(g) >= 2:
                        m.append(g)
            if m:
                out.append({"t": "r", "id": e["id"], "tags": tags, "m": m})
    return {"schema": "KKP-GRID-DC-1.0", "osm_base": (j.get("osm3s") or {}).get("timestamp_osm_base"), "elements": out}


def fetch_datacenters():
    import requests
    last = None
    for url in OVERPASS:
        try:
            r = requests.post(url, data={"data": DC_QUERY}, headers={"User-Agent": UA}, timeout=300)
            r.raise_for_status()
            c = compact(r.json())
            if len(c["elements"]) < 100:   # the U.S. has thousands; a near-empty answer is a failed query
                raise ValueError(f"only {len(c['elements'])} elements")
            c["endpoint"] = url
            return c
        except Exception as e:  # noqa: BLE001
            last = f"{url}: {err(e)}"
            time.sleep(20)
    raise RuntimeError(last)


# ---------------------------------------------------------------- water use
def num(v):
    s = str(v if v is not None else "").strip().replace(",", "")
    if s in ("", "--", "-", "NA", "N/A"):
        return None
    try:
        return float(s)
    except ValueError:
        return None


def parse_usgs_table(rows):
    """rows: list of lists (CSV or spreadsheet). The header is the first row that names FIPS and TO-Wtotl."""
    need = {n.lower() for n in REQUIRED}
    head_i = next((i for i, r in enumerate(rows[:12]) if need <= {str(c).strip().lower() for c in r}), None)
    if head_i is None:
        raise ValueError("no header row with FIPS and TO-Wtotl in the first 12 rows")
    head = [str(c).strip().lower() for c in rows[head_i]]   # USGS spells these with mixed case: match without it
    ix = {name: head.index(name.lower()) for _, name in COLUMNS if name.lower() in head}
    out, total = [], 0.0
    for r in rows[head_i + 1:]:
        if not r or len(r) <= ix["FIPS"]:
            continue
        f = re.sub(r"\D", "", str(r[ix["FIPS"]]).split(".")[0])
        if not f:
            continue
        f = f.zfill(5)
        row = [f]
        for key, name in COLUMNS[1:]:
            row.append(num(r[ix[name]]) if name in ix and ix[name] < len(r) else None)
        out.append(row)
        total += row[2] or 0.0
    return out, total, sorted(name for _, name in COLUMNS if name not in ix)


def fetch_water_use():
    import requests
    item = requests.get(USGS["item"], params={"format": "json"}, headers={"User-Agent": UA}, timeout=60)
    item.raise_for_status()
    files = list((item.json() or {}).get("files") or [])
    for fa in (item.json() or {}).get("facets") or []:
        files += fa.get("files") or []
    pick = sorted((f for f in files if re.search(r"usco2015.*\.(csv|xlsx)$", str(f.get("name", "")), re.I)),
                  key=lambda f: (not str(f["name"]).lower().endswith(".csv"), "v2" not in str(f["name"]).lower()))
    if not pick:
        raise ValueError(f"no usco2015 file in ScienceBase item ({', '.join(str(f.get('name')) for f in files) or 'no files'})")
    f = pick[0]
    r = requests.get(f["url"], headers={"User-Agent": UA}, timeout=180)
    r.raise_for_status()
    blob = r.content
    if f["name"].lower().endswith(".csv"):
        rows = list(csv.reader(io.StringIO(blob.decode("utf-8-sig", errors="replace"))))
    else:
        import openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(blob), read_only=True, data_only=True)
        rows = [list(x) for x in wb.worksheets[0].iter_rows(values_only=True)]
    data, total, absent = parse_usgs_table(rows)
    return data, total, absent, {"file": f["name"], "url": f["url"], "bytes": len(blob), "sha256": hashlib.sha256(blob).hexdigest()}


def water_document(data, total, absent, meta):
    got = total / 1000.0
    ok = abs(got / REFERENCE_TOTAL_BGAL_D - 1) <= TOLERANCE and len(data) >= 3200
    nat = {}
    for i, (key, _) in enumerate(COLUMNS[2:], start=2):
        vals = [r[i] for r in data if r[i] is not None]
        nat[key] = round(sum(vals) / 1000.0, 3) if vals else None
    doc = {"schema": "KKP-GRID-WATER-USE-1.0", "generated_utc": now_utc(), "source": {**USGS, **meta},
           "units": {"water": "million gallons per day (Mgal/d)", "pop_k": "thousands of people"},
           "fields": [k for k, _ in COLUMNS], "national_bgal_d": nat,
           "check": {"reference": USGS["circular"], "reference_total_bgal_d": REFERENCE_TOTAL_BGAL_D, "computed_total_bgal_d": round(got, 3),
                     "tolerance": TOLERANCE, "counties": len(data), "columns_absent": absent, "ok": ok}}
    if ok:
        doc["rows"] = data
    else:
        doc["error"] = (f"refused: the counties add up to {got:.1f} billion gallons a day across {len(data)} rows; "
                        f"USGS published {REFERENCE_TOTAL_BGAL_D:.0f} for 2015")
    return doc


# ---------------------------------------------------------------- main
def load_prev(path):
    try:
        return json.load(open(path, encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--previous", default="")
    ap.add_argument("--out", default="out")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    status = {"generated_utc": now_utc()}

    prev_dc = load_prev(os.path.join(a.previous, "datacenters.json")) if a.previous else None
    try:
        dc = fetch_datacenters()
        dc["generated_utc"] = now_utc()
        status["datacenters"] = {"ok": True, "elements": len(dc["elements"]), "osm_base": dc.get("osm_base")}
    except Exception as e:  # noqa: BLE001
        status["datacenters"] = {"ok": False, "error": err(e)}
        dc = dict(prev_dc, stale=True, error=err(e)) if prev_dc and prev_dc.get("elements") else \
            {"schema": "KKP-GRID-DC-1.0", "generated_utc": now_utc(), "elements": [], "error": err(e)}
    dc["query"] = DC_QUERY
    json.dump(dc, open(os.path.join(a.out, "datacenters.json"), "w", encoding="utf-8"), separators=(",", ":"))

    prev_w = load_prev(os.path.join(a.previous, "water-use.json")) if a.previous else None
    if prev_w and (prev_w.get("check") or {}).get("ok") and prev_w.get("rows"):
        wdoc = prev_w   # fixed dataset already verified; carried forward unchanged
        status["water"] = {"ok": True, "carried_forward_from": prev_w.get("generated_utc")}
    else:
        try:
            wdoc = water_document(*fetch_water_use())
            status["water"] = {"ok": wdoc["check"]["ok"], **({"error": wdoc["error"]} if "error" in wdoc else {})}
        except Exception as e:  # noqa: BLE001
            status["water"] = {"ok": False, "error": err(e)}
            wdoc = {"schema": "KKP-GRID-WATER-USE-1.0", "generated_utc": now_utc(), "source": USGS, "error": err(e),
                    "check": {"ok": False, "reference_total_bgal_d": REFERENCE_TOTAL_BGAL_D}}
    json.dump(wdoc, open(os.path.join(a.out, "water-use.json"), "w", encoding="utf-8"), separators=(",", ":"))
    json.dump(status, open(os.path.join(a.out, "daily.json"), "w", encoding="utf-8"), separators=(",", ":"))
    with open(os.path.join(a.out, "README.md"), "w", encoding="utf-8") as fh:
        fh.write("# grid-daily\n\nMachine-written snapshot branch for Grid (identity/grid): data centers from OpenStreetMap "
                 "and USGS county water use for 2015. Rewritten once a day by `.github/workflows/grid-daily.yml`; "
                 "history is not kept here.\n")
    print(json.dumps(status, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
