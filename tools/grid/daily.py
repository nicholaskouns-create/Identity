#!/usr/bin/env python3
"""Grid daily relay (KKP-GRID-DAILY-1.1).

Runs once a day on GitHub Actions (.github/workflows/grid-daily.yml) and publishes, to the orphan
branch `grid-daily`:

  datacenters.json   Every OpenStreetMap feature in the United States tagged telecom=data_center or
                     building=data_center, in the compact form that grid/live/datacenters.js
                     (compactOverpass) also produces. One read a day for everyone, instead of one per
                     browser, made as nine Overpass queries (one per Census division) so each stays small.
                     A division's answer is used only if it is whole and current: no runtime-error remark,
                     the boundary of every state in it found, OpenStreetMap no more than seven days behind
                     on the server that answered, and a believable count. Servers are tried in turn; a
                     division none of them answers well keeps its last good copy, dated, and one with no
                     good copy is listed as missing. Every attempt is logged in daily.json.
  water-use.json     USGS "Estimated Use of Water in the United States County-Level Data for 2015"
                     (Dieter and Linsey 2018, version 2.0; doi:10.5066/F7TB15V5), read from ScienceBase by
                     its direct file link or its item record. The file is published only if its counties
                     add up to USGS's national total of 322 billion gallons a day (Circular 1441) within
                     1.5 percent. The dataset is fixed, so once a run has passed, later runs carry it forward.

A source that fails keeps the last good file, marked with the error, and never anything invented.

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

UA = "Grid daily relay (+https://github.com/nicholaskouns-create/Identity; grid/live/datacenters.js)"
# A browser's User-Agent, used only after a server has refused the relay's own (see fetch_water_use).
BROWSER_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
# Public Overpass instances that carry the whole planet (wiki.openstreetmap.org/wiki/Overpass_API).
OVERPASS = ["https://overpass-api.de/api/interpreter",
            "https://overpass.private.coffee/api/interpreter",
            "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]
# Identical to DC_QUERY in grid/live/datacenters.js: what a browser asks, once, when no relay snapshot is reachable.
DC_QUERY = ('[out:json][timeout:240][maxsize:536870912];area["ISO3166-1"="US"][admin_level=2]->.us;'
            '(nwr["telecom"="data_center"](area.us);nwr["building"="data_center"](area.us););out geom qt;')
# The relay asks per Census division instead, whole states at a time, so the county apportionment inside a
# state never mixes two reads.
REGIONS = [
    ("new-england", "New England", ["CT", "ME", "MA", "NH", "RI", "VT"]),
    ("middle-atlantic", "Middle Atlantic", ["NJ", "NY", "PA"]),
    ("east-north-central", "East North Central", ["IL", "IN", "MI", "OH", "WI"]),
    ("west-north-central", "West North Central", ["IA", "KS", "MN", "MO", "NE", "ND", "SD"]),
    ("south-atlantic", "South Atlantic", ["DE", "DC", "FL", "GA", "MD", "NC", "SC", "VA", "WV"]),
    ("east-south-central", "East South Central", ["AL", "KY", "MS", "TN"]),
    ("west-south-central", "West South Central", ["AR", "LA", "OK", "TX"]),
    ("mountain", "Mountain", ["AZ", "CO", "ID", "MT", "NV", "NM", "UT", "WY"]),
    ("pacific", "Pacific", ["AK", "CA", "HI", "OR", "WA"]),
]
MAX_LAG_DAYS = 7        # OpenStreetMap on the answering server may be this far behind, no further
MIN_FEATURES = 3        # every division has dozens mapped; fewer means the query had nothing to search
DROP_FLOOR = 0.5        # an answer with under half of the last good count for its division is refused,
DROP_FROM = 20          #   when that count was at least this many
DROP_WINDOW_DAYS = 30   #   and was read within this many days (so a real, lasting change is taken in the end)
BUDGET_S = 18 * 60      # time for all nine divisions; the job itself stops at 30 minutes
PAUSE, CLOCK = time.sleep, time.monotonic   # replaced by the tests (tools/grid/test_daily.py)


def region_query(states):
    return ('[out:json][timeout:180][maxsize:268435456];'
            f'area["ISO3166-2"~"^US-({"|".join(states)})$"]["boundary"="administrative"]->.r;.r out tags;'
            '(nwr["telecom"="data_center"](area.r);nwr["building"="data_center"](area.r););out geom qt;')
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


def parse_time(s):
    try:
        return datetime.strptime(str(s), "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    except (TypeError, ValueError):
        return None


def iso(t):
    return t.strftime("%Y-%m-%dT%H:%M:%SZ")


def host(url):
    return re.sub(r"^https?://([^/]+).*$", r"\1", url)


def snippet(text):
    """The readable part of an error page, short enough for a log line."""
    s = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", str(text or "")[:4000])).strip()
    return f": {s[:160]}" if s else ""


def check_answer(j, states, now, last=None):
    """Why an Overpass answer for one division cannot be used, or None. `last` is the division's last good read."""
    if not isinstance(j, dict) or not isinstance(j.get("elements"), list):
        return "not an Overpass answer"
    if j.get("remark"):   # Overpass reports a timeout or memory stop here, with HTTP 200 and the partial result
        return f"Overpass stopped early: {str(j['remark']).strip()[:160]}"
    base = parse_time((j.get("osm3s") or {}).get("timestamp_osm_base"))
    if not base:
        return "no OpenStreetMap timestamp"
    lag = (now - base).total_seconds() / 86400
    if lag > MAX_LAG_DAYS:
        return f"OpenStreetMap on this server is {lag:.0f} days behind ({base:%Y-%m-%d})"
    found = {str((e.get("tags") or {}).get("ISO3166-2", "")).upper() for e in j["elements"] if isinstance(e, dict) and e.get("type") == "area"}
    lost = [s for s in states if f"US-{s}" not in found]
    if lost:
        return "state boundaries not found: " + ", ".join(lost)
    n = len(compact(j)["elements"])
    if n < MIN_FEATURES:
        return f"only {n} features"
    if last and (last.get("features") or 0) >= DROP_FROM and n < DROP_FLOOR * last["features"]:
        read = parse_time(last.get("read_utc"))
        if read and (now - read).total_seconds() / 86400 <= DROP_WINDOW_DAYS:
            return f"{n} features, down from {last['features']} read {read:%Y-%m-%d}"
    return None


def overpass_post():
    import requests
    s = requests.Session()
    s.headers.update({"User-Agent": UA, "Accept": "application/json"})

    def post(url, query):
        try:
            r = s.post(url, data={"data": query}, timeout=(20, 210))
        except Exception as e:  # noqa: BLE001
            return {"http": None, "error": err(e)}
        if r.status_code != 200:
            ra = r.headers.get("Retry-After", "")
            return {"http": r.status_code, "error": f"HTTP {r.status_code}{snippet(r.text)}", "retry": int(ra) if ra.isdigit() else None}
        try:
            return {"http": 200, "json": r.json()}
        except ValueError:
            return {"http": 200, "error": "not JSON" + snippet(r.text)}
    return post


def fetch_datacenters(prev=None, post=None, sleep=None, clock=None, now=None):
    """Each Census division from the first server whose answer passes check_answer(). Returns (snapshot, attempts).

    `prev` is the last published datacenters.json. Only a snapshot written by this version (one that records its
    divisions) can lend a division its last good copy; an older single-query snapshot cannot be checked that way.
    """
    post, sleep, clock = post or overpass_post(), sleep or PAUSE, clock or CLOCK
    now = now or datetime.now(timezone.utc)
    start = clock()
    last = {r["id"]: r for r in (prev or {}).get("regions") or [] if isinstance(r, dict) and r.get("id")}
    kept = {}
    for e in (prev or {}).get("elements") or []:
        if isinstance(e, dict) and e.get("rg"):
            kept.setdefault(e["rg"], []).append(e)
    score = {u: 0 for u in OVERPASS}   # answers used minus answers refused this run: the server that is working goes first
    attempts, regions, elements, seen = [], [], [], set()
    for rid, name, states in REGIONS:
        q, why, got, items = region_query(states), [], None, []
        good = last.get(rid) if last.get(rid, {}).get("ok") or last.get(rid, {}).get("carried") else None
        order = sorted(OVERPASS, key=lambda u: (-score[u], OVERPASS.index(u)))
        for i, url in enumerate(order + order[:1]):   # every server once, then the best one again after a pause
            if clock() - start > BUDGET_S:
                why.append("out of time")
                break
            if i == len(order):
                sleep(60)
            t0 = clock()
            res = post(url, q)
            problem = res.get("error") or check_answer(res.get("json"), states, now, good)
            a = {"region": rid, "server": host(url), "http": res.get("http"), "seconds": round(clock() - t0, 1)}
            if problem:
                attempts.append({**a, "error": problem})
                why.append(f"{host(url)}: {problem}")
                score[url] -= 1
                if res.get("http") == 429:
                    sleep(min(60, res.get("retry") or 30))
                continue
            c = compact(res["json"])
            attempts.append({**a, "ok": True, "features": len(c["elements"]), "osm_base": c["osm_base"]})
            score[url] += 1
            items = c["elements"]
            got = {"id": rid, "name": name, "states": states, "ok": True, "features": len(items), "osm_base": c["osm_base"],
                   "server": host(url), "read_utc": iso(now)}
            break
        if not got:
            note = "; ".join(why)[:400]
            if good and kept.get(rid):
                items = kept[rid]
                got = {"id": rid, "name": name, "states": states, "ok": False, "carried": True, "features": len(items),
                       "osm_base": good.get("osm_base"), "server": good.get("server"), "read_utc": good.get("read_utc"), "error": note}
            else:
                got = {"id": rid, "name": name, "states": states, "ok": False, "missing": True, "features": 0, "error": note}
        for e in items:   # a feature on a state line comes back from both divisions: keep the first
            k = (e.get("t"), e.get("id"))
            if k not in seen:
                seen.add(k)
                elements.append({**e, "rg": rid})
        regions.append(got)
        sleep(2)
    bases = sorted(r["osm_base"] for r in regions if r.get("osm_base"))
    gaps = [r for r in regions if not r["ok"]]
    snap = {"schema": "KKP-GRID-DC-1.0", "osm_base": bases[0] if bases else None, "osm_base_newest": bases[-1] if bases else None,
            "complete": not any(r.get("missing") for r in regions), "stale": any(r.get("carried") for r in regions),
            "regions": regions, "elements": elements}
    if gaps:
        snap["error"] = "no good Overpass answer for " + ", ".join(
            f"{r['name']} ({'kept from ' + str(r.get('read_utc'))[:10] if r.get('carried') else 'missing'})" for r in gaps)
    return snap, attempts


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


SB_FILE = f"https://www.sciencebase.gov/catalog/file/get/{SCIENCEBASE_ITEM}?name="
# ScienceBase answered the relay's first run (2026-11-29) with 403 Forbidden for the item record. The direct file
# link needs one request instead of two; a browser's User-Agent is tried only after the relay's own is refused.
# (USGS retired the NWISWeb water-use pages in its 2025-26 decommissioning, so ScienceBase is the source.)
WATER_ROUTES = [("file link", "relay", "usco2015v2.0.csv"), ("item record", "relay", None),
                ("file link", "browser", "usco2015v2.0.csv"), ("file link", "browser", "usco2015v2.0.xlsx"),
                ("item record", "browser", None)]


def http_get():
    import requests
    s = requests.Session()
    agents = {"relay": {"User-Agent": UA, "Accept": "*/*"},
              "browser": {"User-Agent": BROWSER_UA, "Accept": "text/csv,application/json,application/octet-stream,*/*;q=0.8",
                          "Accept-Language": "en-US,en;q=0.9"}}
    return lambda url, agent: s.get(url, headers=agents[agent], timeout=(20, 180))


def need_ok(r):
    if r.status_code != 200:
        server = r.headers.get("Server") or r.headers.get("server")
        raise ValueError(f"HTTP {r.status_code}{' from ' + server if server else ''}{snippet(r.text)}")
    return r


def read_rows(blob, name):
    if blob[:512].lstrip()[:1] == b"<":
        raise ValueError(f"a web page came back instead of the data file{snippet(blob[:2000].decode('utf-8', 'replace'))}")
    if name.lower().endswith(".csv"):
        return list(csv.reader(io.StringIO(blob.decode("utf-8-sig", errors="replace"))))
    import openpyxl
    wb = openpyxl.load_workbook(io.BytesIO(blob), read_only=True, data_only=True)
    return [list(x) for x in wb.worksheets[0].iter_rows(values_only=True)]


def fetch_water_use(get=None):
    """The county file from ScienceBase by the first route that works; every refusal is recorded in the result."""
    get = get or http_get()
    tried = []
    for route, agent, name in WATER_ROUTES:
        try:
            if route == "item record":
                info = need_ok(get(f"{USGS['item']}?format=json", agent)).json() or {}
                files = list(info.get("files") or [])
                for fa in info.get("facets") or []:
                    files += fa.get("files") or []
                pick = sorted((f for f in files if re.search(r"usco2015.*\.(csv|xlsx)$", str(f.get("name", "")), re.I)),
                              key=lambda f: (not str(f["name"]).lower().endswith(".csv"), "v2" not in str(f["name"]).lower()))
                if not pick:
                    raise ValueError(f"no usco2015 file in the item ({', '.join(str(f.get('name')) for f in files) or 'no files'})")
                name, url = pick[0]["name"], pick[0]["url"]
            else:
                url = SB_FILE + name
            blob = need_ok(get(url, agent)).content
            data, total, absent = parse_usgs_table(read_rows(blob, name))
            return data, total, absent, {"file": name, "url": url, "bytes": len(blob), "sha256": hashlib.sha256(blob).hexdigest(),
                                         "route": f"ScienceBase {route}", "agent": agent, "refused": tried}
        except Exception as e:  # noqa: BLE001
            tried.append({"route": f"ScienceBase {route}", "agent": agent, **({"file": name} if name else {}), "error": err(e)})
    raise WaterUnavailable(tried)


class WaterUnavailable(RuntimeError):
    def __init__(self, tried):
        self.tried = tried
        super().__init__("ScienceBase refused every route: " + " | ".join(f"{t['route']} ({t['agent']}): {t['error']}" for t in tried))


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


def summary_markdown(status):
    """daily.json as a short page for the Actions run summary."""
    d, w = status.get("datacenters") or {}, status.get("water") or {}
    regs = d.get("regions") or {}
    fresh = sum(1 for r in regs.values() if r.get("ok"))
    out = ["### Grid daily relay", "", f"Run {status.get('generated_utc', '')}", "",
           f"**Data centers:** {d.get('features', 0):,} OpenStreetMap features · {fresh} of {len(REGIONS)} Census divisions read fresh"
           + (f" · OpenStreetMap as of {str(d.get('osm_base'))[:16].replace('T', ' ')} UTC (oldest division)" if d.get("osm_base") else ""), ""]
    if regs:
        out += ["| Division | Result | Features | OpenStreetMap as of | Server |", "|---|---|--:|---|---|"]
        for rid, name, _ in REGIONS:
            r = regs.get(rid) or {}
            res = "fresh" if r.get("ok") else f"kept from {str(r.get('read_utc'))[:10]}" if r.get("carried") else "**missing**"
            out.append(f"| {name} | {res} | {r.get('features', 0):,} | {str(r.get('osm_base') or '—')[:16].replace('T', ' ')} | {r.get('server') or '—'} |")
        out.append("")
    refused = [a for a in d.get("attempts") or [] if a.get("error")]
    if refused:
        out += ["<details><summary>Answers refused</summary>", ""]
        names = {rid: name for rid, name, _ in REGIONS}
        out += [f"- {names.get(a['region'], a['region'])} · {a['server']} · {a['error']}" for a in refused]
        out += ["", "</details>", ""]
    if d.get("error") and not regs:
        out += [f"Error: {d['error']}", ""]
    if w.get("ok"):
        how = f"{w.get('route')} ({w.get('agent')} User-Agent)" if w.get("route") else f"carried forward from {w.get('carried_forward_from')}"
        out.append(f"**Water use (USGS 2015):** published · {how}")
    else:
        out.append(f"**Water use (USGS 2015):** not published · {w.get('error', 'no result')}")
    out += [f"- refused: {t['route']} ({t['agent']}{', ' + t['file'] if t.get('file') else ''}): {t['error']}" for t in w.get("refused") or []]
    return "\n".join(out) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--previous", default="")
    ap.add_argument("--out", default="out")
    ap.add_argument("--summary", default="", help="print daily.json as markdown and stop")
    a = ap.parse_args()
    if a.summary:
        st = load_prev(a.summary)
        sys.stdout.write(summary_markdown(st) if st else "### Grid daily relay\n\nNo daily.json: the relay step did not finish.\n")
        return 0
    os.makedirs(a.out, exist_ok=True)
    status = {"generated_utc": now_utc()}

    prev_dc = load_prev(os.path.join(a.previous, "datacenters.json")) if a.previous else None
    try:
        dc, attempts = fetch_datacenters(prev_dc)
        status["datacenters"] = {"ok": all(r["ok"] for r in dc["regions"]), "complete": dc["complete"], "features": len(dc["elements"]),
                                 "osm_base": dc["osm_base"], **({"error": dc["error"]} if dc.get("error") else {}),
                                 "regions": {r["id"]: {k: r[k] for k in ("ok", "carried", "missing", "features", "osm_base", "server", "read_utc", "error") if k in r}
                                             for r in dc["regions"]},
                                 "attempts": attempts}
    except Exception as e:  # noqa: BLE001
        status["datacenters"] = {"ok": False, "error": err(e)}
        dc = {"schema": "KKP-GRID-DC-1.0", "elements": [], "error": err(e)}
    dc["generated_utc"] = now_utc()
    dc["query"] = region_query(["<states of the division>"])
    json.dump(dc, open(os.path.join(a.out, "datacenters.json"), "w", encoding="utf-8"), separators=(",", ":"))

    prev_w = load_prev(os.path.join(a.previous, "water-use.json")) if a.previous else None
    if prev_w and (prev_w.get("check") or {}).get("ok") and prev_w.get("rows"):
        wdoc = prev_w   # fixed dataset already verified; carried forward unchanged
        status["water"] = {"ok": True, "carried_forward_from": prev_w.get("generated_utc")}
    else:
        try:
            wdoc = water_document(*fetch_water_use())
            src = wdoc["source"]
            status["water"] = {"ok": wdoc["check"]["ok"], "route": src.get("route"), "agent": src.get("agent"), "refused": src.get("refused") or [],
                               **({"error": wdoc["error"]} if "error" in wdoc else {})}
        except Exception as e:  # noqa: BLE001
            status["water"] = {"ok": False, "error": err(e), "refused": getattr(e, "tried", [])}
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
