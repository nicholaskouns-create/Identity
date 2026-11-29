#!/usr/bin/env python3
"""How the daily relay reads Overpass and ScienceBase (run: python3 tools/grid/test_daily.py).

Every server is simulated: each check says what each server answers, then checks what the relay publishes. The
first check replays what went wrong on the relay's first real run (2026-11-29): the main Overpass server failed
and a second server answered with a months-old, partial copy of OpenStreetMap, which was published as the nation.
"""
import json
import os
import re
import sys
import tempfile
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import daily as D  # noqa: E402

NOW = datetime(2026, 11, 29, 12, 0, tzinfo=timezone.utc)
FRESH, JULY = "2026-11-29T11:50:00Z", "2026-07-15T15:22:01Z"
IDS = [r[0] for r in D.REGIONS]
MAIN, COFFEE, VK = "overpass-api.de", "overpass.private.coffee", "maps.mail.ru"
D.PAUSE = lambda s: None
n = 0


def ok(msg):
    global n
    n += 1
    print("  ok", msg)


def area(st):
    return {"type": "area", "id": 3600000000 + sum(map(ord, st)), "tags": {"ISO3166-2": f"US-{st}", "boundary": "administrative", "name": st}}


def answer(rid, n_features, base=FRESH, remark=None, lose=(), extra=()):
    states = next(s for i, _, s in D.REGIONS if i == rid)
    k0 = 1000 * IDS.index(rid)
    els = [area(s) for s in states if s not in lose]
    els += [{"type": "node", "id": k0 + k, "lat": 40.0, "lon": -100.0 + k / 1000, "tags": {"telecom": "data_center", "name": f"{rid} {k}"}} for k in range(n_features)]
    els += list(extra)
    j = {"version": 0.6, "osm3s": {"timestamp_osm_base": base}, "elements": els}
    if remark:
        j["remark"] = remark
    return j


class Servers:
    """script[(server, region)] is an answer dict, a list of them (one per call), or {"http": ..., "error": ...}."""
    def __init__(self, script=None, default=10, base=FRESH):
        self.script, self.default, self.base, self.calls = dict(script or {}), default, base, []

    def __call__(self, url, query):
        states = re.search(r'\^US-\(([A-Z|]+)\)\$', query).group(1).split("|")
        rid = next(i for i, _, s in D.REGIONS if s == states)
        srv = D.host(url)
        self.calls.append((srv, rid))
        got = self.script.get((srv, rid))
        if isinstance(got, list):
            got = got.pop(0) if len(got) > 1 else got[0]
        if got is None:
            return {"http": 200, "json": answer(rid, self.default, self.base)}
        if "error" in got:
            return got
        return {"http": 200, "json": got}


def tick():
    t = [0.0]

    def clock():
        t[0] += 1.0
        return t[0]
    return clock


def run(servers, prev=None, now=NOW, clock=None, slept=None):
    return D.fetch_datacenters(prev, post=servers, sleep=(slept.append if slept is not None else (lambda s: None)), clock=clock or tick(), now=now)


# 1. The first run's failure, replayed: the main server times out on the Pacific division, Private.coffee answers
#    with OpenStreetMap from July, VK Maps stops early with a runtime-error remark. Nothing is published for Pacific,
#    and the old single-query snapshot (July, western states only) is not carried forward for it.
legacy = {"schema": "KKP-GRID-DC-1.0", "osm_base": JULY, "elements": [{"t": "n", "id": 9, "tags": {}, "p": [-120, 40]}] * 3}
s1 = Servers({(MAIN, "pacific"): {"http": 504, "error": "HTTP 504: Gateway Timeout"},
              (COFFEE, "pacific"): answer("pacific", 321, JULY),
              (VK, "pacific"): answer("pacific", 40, remark='runtime error: Query timed out in "query" at line 1 after 181 seconds.')})
snap, att = run(s1, legacy)
pac = snap["regions"][IDS.index("pacific")]
assert pac["missing"] and not pac.get("carried") and pac["features"] == 0, pac
assert snap["complete"] is False and snap["stale"] is False
assert "Pacific (missing)" in snap["error"]
assert len(snap["elements"]) == 8 * 10 and all(e["rg"] != "pacific" for e in snap["elements"])
errs = [a["error"] for a in att if a["region"] == "pacific"]
assert errs[0].startswith("HTTP 504") and "137 days behind (2026-07-15)" in errs[1] and errs[2].startswith("Overpass stopped early: runtime error")
assert [c for c in s1.calls if c[1] == "pacific"] == [(MAIN, "pacific"), (COFFEE, "pacific"), (VK, "pacific"), (MAIN, "pacific")], "every server, then the main one again"
assert snap["osm_base"] == FRESH
ok("the first run replayed: a timeout, a July copy and a partial answer are all refused; Pacific is published as missing, not as July")

# 2. Everything fresh: nine divisions, one query each, all from the main server, every feature tagged by division.
s2 = Servers()
day_before = NOW - timedelta(days=1)
good, att2 = run(s2, None, now=day_before)
assert good["complete"] and not good["stale"] and "error" not in good
assert all(r["ok"] for r in good["regions"]) and len(s2.calls) == 9 and {c[0] for c in s2.calls} == {MAIN}
assert len(good["elements"]) == 90 and {e["rg"] for e in good["elements"]} == set(IDS)
assert good["regions"][0]["read_utc"] == "2026-11-28T12:00:00Z" and good["regions"][0]["server"] == MAIN
ok("a good day: nine queries, nine fresh divisions, each feature tagged with its division")

# 3. A division no server answers well keeps its last good copy, dated by when it was read.
s3 = Servers({(srv, "pacific"): {"http": 504, "error": "HTTP 504"} for srv in (MAIN, COFFEE, VK)})
snap3, _ = run(s3, good)
pac3 = snap3["regions"][IDS.index("pacific")]
assert pac3["carried"] and pac3["features"] == 10 and pac3["read_utc"] == "2026-11-28T12:00:00Z" and pac3["osm_base"] == FRESH
assert snap3["complete"] and snap3["stale"] and "Pacific (kept from 2026-11-28)" in snap3["error"]
assert sum(1 for e in snap3["elements"] if e["rg"] == "pacific") == 10
# ...and keeps that date when it is carried again the next day.
snap3b, _ = run(s3, snap3, now=NOW + timedelta(days=1))
assert snap3b["regions"][IDS.index("pacific")]["read_utc"] == "2026-11-28T12:00:00Z"
ok("a division with no good answer keeps its last good copy, dated by the day it was read, not the day it was carried")

# 4. An answer with under half of last good count is refused while that count is recent, and taken once it is not.
big = json.loads(json.dumps(good))
big["regions"][IDS.index("pacific")]["features"] = 100
s4 = Servers({(MAIN, "pacific"): answer("pacific", 30), (COFFEE, "pacific"): answer("pacific", 95)})
snap4, att4 = run(s4, big)
assert snap4["regions"][IDS.index("pacific")]["server"] == COFFEE and snap4["regions"][IDS.index("pacific")]["features"] == 95
assert any("30 features, down from 100 read 2026-11-28" in a.get("error", "") for a in att4)
later = NOW + timedelta(days=40)
s4b = Servers({(MAIN, "pacific"): answer("pacific", 30, D.iso(later - timedelta(minutes=10)))}, base=D.iso(later - timedelta(minutes=10)))
snap4b, _ = run(s4b, big, now=later)
assert snap4b["regions"][IDS.index("pacific")]["ok"] and snap4b["regions"][IDS.index("pacific")]["features"] == 30
ok("a count that halves overnight is refused; after thirty days without a good read it is taken as the map's own change")

# 5. A state boundary the server cannot find, or a near-empty answer, is refused.
snap5, att5 = run(Servers({(MAIN, "south-atlantic"): answer("south-atlantic", 50, lose=("DC",))}), None)
assert [a["error"] for a in att5 if a.get("error")] == ["state boundaries not found: DC"]
assert snap5["complete"] and snap5["regions"][IDS.index("south-atlantic")]["server"] == COFFEE, "the next server answered"
snap5b, att5b = run(Servers({(MAIN, "new-england"): answer("new-england", 2)}), None)
assert [a["error"] for a in att5b if a.get("error")] == ["only 2 features"] and snap5b["complete"]
assert D.check_answer({"elements": []}, ["CA"], NOW) == "no OpenStreetMap timestamp"
assert D.check_answer([], ["CA"], NOW) == "not an Overpass answer"
ok("a missing state boundary or a near-empty answer is refused and the next server asked")

# 6. A data center on a state line comes back from both divisions and is kept once.
line = {"type": "way", "id": 777, "tags": {"building": "data_center"}, "geometry": [{"lat": 39.7, "lon": -94.6}, {"lat": 39.7, "lon": -94.59}, {"lat": 39.71, "lon": -94.59}, {"lat": 39.7, "lon": -94.6}]}
s6 = Servers({(MAIN, "west-north-central"): answer("west-north-central", 10, extra=[line]), (MAIN, "west-south-central"): answer("west-south-central", 10, extra=[line])})
snap6, _ = run(s6, None)
w = [e for e in snap6["elements"] if e["id"] == 777]
assert len(w) == 1 and w[0]["rg"] == "west-north-central"
ok("a feature on a state line is counted once, with the first division that returned it")

# 7. A server that fails goes to the back of the queue for the rest of the run; a 429 waits as long as it asks.
s7 = Servers({(MAIN, rid): {"http": 429, "error": "HTTP 429: Too Many Requests", "retry": 45} for rid in IDS})
slept = []
snap7, _ = run(s7, None, slept=slept)
assert snap7["complete"] and all(r["server"] == COFFEE for r in snap7["regions"])
assert s7.calls[:3] == [(MAIN, "new-england"), (COFFEE, "new-england"), (COFFEE, "middle-atlantic")]
assert 45 in slept
ok("after a refusal the server that answered goes first; a 429 is waited out for its Retry-After")

# 8. The time budget: divisions not reached are carried or listed as missing, never guessed.
t = [0.0]


def slow():
    t[0] += 200.0
    return t[0]


snap8, att8 = run(Servers(), good, clock=slow)
reached = sum(1 for r in snap8["regions"] if r["ok"])
assert 0 < reached < 9 and all(r.get("carried") for r in snap8["regions"] if not r["ok"])
assert "out of time" in snap8["regions"][-1]["error"]
ok(f"over the time budget: {reached} divisions read, the rest kept from their last good copy")

# 9. ScienceBase: the routes in order, each refusal recorded, a web page refused as data.
head = ["STATE", "STATEFIPS", "COUNTY", "COUNTYFIPS", "FIPS", "YEAR", "TP-TotPop", "PS-Wtotl", "DO-WFrTo", "IN-Wtotl", "IR-WFrTo", "LI-WFrTo", "AQ-Wtotl",
        "MI-Wtotl", "PT-Wtotl", "TO-WGWTo", "TO-WSWTo", "TO-WFrTo", "TO-WSaTo", "TO-Wtotl", "IR-CUsFr"]
csv_rows = [",".join(head)] + [",".join(["AL", "1", f"C{i}", str(i), str(1000 + i), "2015", "10.5", "1", "--", "0", "2.5", "0.1", "", "0", "10", "3", "9", "12", "0", "100", "1.2"]) for i in range(3220)]
CSV = ("﻿" + "\n".join(csv_rows)).encode("utf-8")
DENIED = b"<HTML><HEAD><TITLE>Access Denied</TITLE></HEAD><BODY><H1>Access Denied</H1>You don't have permission to access this server.</BODY></HTML>"


class R:
    def __init__(self, status=200, body=b"", headers=None):
        self.status_code, self.content, self.headers = status, body, headers or {}

    @property
    def text(self):
        return self.content.decode("utf-8", "replace")

    def json(self):
        return json.loads(self.content)


class Web:
    def __init__(self, table):
        self.table, self.calls = table, []

    def __call__(self, url, agent):
        self.calls.append((url, agent))
        for (pat, ag), resp in self.table.items():
            if pat in url and ag == agent:
                return resp
        return R(403, DENIED, {"Server": "AkamaiGHost"})


ITEM = json.dumps({"files": [{"name": "usco2015v2.0.csv", "url": "https://www.sciencebase.gov/catalog/file/get/5af3311be4b0da30c1b245d8?f=__disk__aa"}]}).encode()
web = Web({("name=usco2015v2.0.csv", "browser"): R(200, CSV)})
data, total, absent, meta = D.fetch_water_use(web)
assert len(data) == 3220 and abs(total / 1000 - 322) < 1e-9
assert meta["route"] == "ScienceBase file link" and meta["agent"] == "browser" and meta["file"] == "usco2015v2.0.csv"
assert [(r["route"], r["agent"]) for r in meta["refused"]] == [("ScienceBase file link", "relay"), ("ScienceBase item record", "relay")]
assert meta["refused"][0]["error"].startswith("ValueError: HTTP 403 from AkamaiGHost: Access Denied")
assert web.calls[0] == (D.SB_FILE + "usco2015v2.0.csv", "relay"), "the direct link first, as the relay"
web2 = Web({("item/5af3311be4b0da30c1b245d8?format=json", "relay"): R(200, ITEM), ("f=__disk__aa", "relay"): R(200, CSV)})
_, _, _, meta2 = D.fetch_water_use(web2)
assert meta2["route"] == "ScienceBase item record" and meta2["agent"] == "relay" and len(meta2["refused"]) == 1
web3 = Web({("name=usco2015v2.0.csv", "relay"): R(200, b"<!DOCTYPE html><html><body>Please enable JavaScript</body></html>"), ("name=usco2015v2.0.csv", "browser"): R(200, CSV)})
_, _, _, meta3 = D.fetch_water_use(web3)
assert "a web page came back instead of the data file: Please enable JavaScript" in meta3["refused"][0]["error"]
try:
    D.fetch_water_use(Web({}))
    raise AssertionError("expected a refusal")
except D.WaterUnavailable as e:
    assert len(e.tried) == len(D.WATER_ROUTES) and str(e).startswith("ScienceBase refused every route: ScienceBase file link (relay): ValueError: HTTP 403")
ok("ScienceBase: direct file link, then item record, the relay's own User-Agent before a browser's; each refusal recorded")

# 10. The whole run, as the workflow calls it: files written, nothing published as data that was refused, a summary.
base_now = (datetime.now(timezone.utc) - timedelta(minutes=10)).strftime("%Y-%m-%dT%H:%M:%SZ")
D.overpass_post = lambda: Servers({(srv, "mountain"): {"http": 504, "error": "HTTP 504"} for srv in (MAIN, COFFEE, VK)}, base=base_now)
D.http_get = lambda: Web({})
out = tempfile.mkdtemp(prefix="daily-")
sys.argv = ["daily.py", "--out", out]
import contextlib  # noqa: E402
import io  # noqa: E402
with contextlib.redirect_stdout(io.StringIO()):
    D.main()
st = json.load(open(os.path.join(out, "daily.json")))
dc = json.load(open(os.path.join(out, "datacenters.json")))
wu = json.load(open(os.path.join(out, "water-use.json")))
assert st["datacenters"]["complete"] is False and st["datacenters"]["regions"]["mountain"]["missing"]
assert len(st["datacenters"]["attempts"]) == 8 + 4 and dc["complete"] is False and len(dc["regions"]) == 9
assert "rows" not in wu and wu["check"]["ok"] is False and len(st["water"]["refused"]) == len(D.WATER_ROUTES)
md = D.summary_markdown(st)
assert "| Mountain | **missing** | 0 |" in md and "8 of 9 Census divisions read fresh" in md and "Mountain · overpass-api.de · HTTP 504" in md
assert "**Water use (USGS 2015):** not published" in md and "refused: ScienceBase file link (relay, usco2015v2.0.csv): ValueError: HTTP 403" in md
ok("a whole run: daily.json logs every attempt, the gaps are named in the files, and the Actions summary shows both")

print(json.dumps({"checks": n}))
