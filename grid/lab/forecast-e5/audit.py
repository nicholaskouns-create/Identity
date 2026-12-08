"""GRID E5 audit (protocol.json): the whole campaign re-verified from the files in this directory.

For every commitment, in issuance order:
  1. target rule: the directory names the target start; start is the first UTC hour at least 30 minutes
     after as_of; end is start + 5 minutes.
  2. frozen inputs: every cited file is in inputs/ and decompresses to bytes whose SHA-256 is the cited one.
  3. forecast: the pre-registered model run on those bytes reproduces every exact field of the commitment
     (candidate, coefficients, training window, target features, the E4 model, persistence, samples) and
     e47-protected-memory-v1 to 1e-6 MW; the alert summary re-derives from the frozen alert file.
  4. order of events: last sample <= as_of <= issued <= clock tick <= token time <= start - 30 minutes.
  5. E47 clock tick: v2 encoding (printable ASCII, reduced fractions), SHA-256 digest and Ed25519 signature
     under the key in the commitment; action = "grid-e5:" + SHA-256 of the commitment without its clock
     block; previous = the prior commitment's tick digest; coordinate time = the horizon in 5-minute
     intervals. With --time, the clock reading is replayed in the E47 NodeClock and must match exactly.
  6. RFC 3161 token over commitment.json and over the request, verified with openssl.
  7. ledger: RFC 9162 root over every earlier commitment, the previous commitment's SHA-256, runs.jsonl prefix.
  8. score: the actual re-derives from the frozen observation, and the score row from the commitment.
Then the scorecard: counts, metrics, paired differences and their daily block bootstrap intervals.

The Merkle tree, tick verification, token parsing and scoring are written here independently of
campaign.py and e4_ledger.py. The forecast is re-derived by running the pre-registered model itself
(model.py, exact_trig.py), which is the specification the commitment names.

  python3 audit.py [DIR] [--ca BUNDLE] [--time TIME_CHECKOUT]
"""
import argparse
import base64
import gzip
import hashlib
import json
import math
import random
import re
import subprocess
import sys
from datetime import date, datetime, timedelta, timezone
from fractions import Fraction
from functools import lru_cache
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import model  # noqa: E402

UTC = timezone.utc
DEFAULT_CA = "/etc/ssl/certs/ca-certificates.crt"
ZERO = "0" * 64
TEXT = ("schema", "repository", "commit", "run", "action", "nonce", "previous", "clock_id", "observed_at_utc")
EXACT = ("tau", "coordinate_t", "phase_time", "lapse")
FRACTION = re.compile(r"-?(0|[1-9][0-9]*)/[1-9][0-9]*")
PREDICTORS = ("candidate", "temporal_linear", "e47_memory", "persistence")
PAIRS = (("candidate", "temporal_linear"), ("candidate", "persistence"), ("candidate", "e47_memory"),
         ("e47_memory", "persistence"), ("e47_memory", "temporal_linear"), ("temporal_linear", "persistence"))


def H(b):
    return hashlib.sha256(b).digest()


def canonical(x):
    return json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


class Tree:
    """RFC 9162 section 2.1.1, in its recursive form, with every subtree hash memoized."""

    def __init__(self, leaves):
        self.leaves = leaves
        self.mth = lru_cache(maxsize=None)(self._mth)

    def _mth(self, a, b):
        n = b - a
        if n == 0:
            return H(b"")
        if n == 1:
            return H(b"\x00" + self.leaves[a])
        k = 1 << ((n - 1).bit_length() - 1)
        return H(b"\x01" + self.mth(a, a + k) + self.mth(a + k, b))


def token_time(data, tsr, tsq, ca):
    for args in (["-data", str(data)], ["-queryfile", str(tsq)]):
        run = subprocess.run(["openssl", "ts", "-verify", *args, "-in", str(tsr), "-CAfile", ca],
                             capture_output=True, text=True, timeout=60)
        if run.returncode or "Verification: OK" not in run.stdout:
            raise ValueError(((run.stdout + run.stderr).strip().splitlines() or ["openssl ts -verify failed"])[-1])
    text = subprocess.run(["openssl", "ts", "-reply", "-in", str(tsr), "-text"], capture_output=True, text=True, timeout=60).stdout
    m = re.search(r"^Time stamp: (\w{3})\s+(\d+) (\d\d):(\d\d):(\d\d)(?:\.\d+)? (\d{4}) GMT", text, re.M)
    if not m:
        raise ValueError("token has no readable genTime")
    return datetime.strptime(f"{m[1]} {m[2]} {m[3]}:{m[4]}:{m[5]} {m[6]}", "%b %d %H:%M:%S %Y").replace(tzinfo=UTC)


def frozen(base, ref):
    """The raw bytes of a cited input, after checking its name and digest."""
    f = base / ref["file"]
    if f.parent != base / "inputs" or not f.name.startswith(ref["sha256"] + "."):
        raise ValueError(f"{ref['file']}: not a content-addressed input")
    raw = gzip.decompress(f.read_bytes())
    if hashlib.sha256(raw).hexdigest() != ref["sha256"] or len(raw) != ref.get("bytes", len(raw)):
        raise ValueError(f"{ref['file']}: bytes differ from the cited SHA-256")
    return raw


def reduced(s):
    if not isinstance(s, str) or not FRACTION.fullmatch(s):
        return False
    p, q = map(int, s.split("/"))
    return gcd(abs(p), q) == 1


def check_tick(c, previous):
    """Verify the v2 tick; return (receipt, tick time)."""
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

    k = c["clock"]
    r = dict(k["receipt"])
    digest, signature = r.pop("digest"), r.pop("signature")
    if sorted(r) != sorted(TEXT + EXACT):
        raise ValueError("tick fields differ from e47-signed-tick-v2")
    if not all(isinstance(r[f], str) and re.fullmatch(r"[\x20-\x7e]*", r[f]) for f in TEXT):
        raise ValueError("tick text is not printable ASCII")
    if not all(reduced(r[f]) for f in EXACT):
        raise ValueError("tick reading is not reduced exact fractions")
    if r["schema"] != "e47-signed-tick-v2" or r["clock_id"] != "E47-NodeClock":
        raise ValueError("not an E47 NodeClock v2 tick")
    if Fraction(r["tau"]) < 0 or Fraction(r["lapse"]) <= 0:
        raise ValueError("tick reading out of range")
    body = json.dumps(r, sort_keys=True, separators=(",", ":")).encode()
    if hashlib.sha256(body).hexdigest() != digest:
        raise ValueError("tick digest differs from its body")
    key = Ed25519PublicKey.from_public_bytes(base64.b64decode(k["public_key"]))
    key.verify(base64.b64decode(signature), bytes.fromhex(digest))
    bare = {x: v for x, v in c.items() if x != "clock"}
    if r["action"] != "grid-e5:" + hashlib.sha256(canonical(bare)).hexdigest():
        raise ValueError("tick action does not bind this commitment")
    if r["previous"] != previous:
        raise ValueError("tick chain broken: previous differs from the prior commitment's tick")
    if r["repository"] != "nicholaskouns-create/Identity":
        raise ValueError(f"tick issued for {r['repository']}")
    steps = Fraction(int((datetime.fromisoformat(c["end"]) - datetime.fromisoformat(c["samples"][-1][0])).total_seconds()), 300)
    if Fraction(r["coordinate_t"]) != steps:
        raise ValueError(f"coordinate time {r['coordinate_t']} is not the horizon {steps}")
    return {**r, "digest": digest}, datetime.fromisoformat(r["observed_at_utc"].replace("Z", "+00:00"))


def rederive(base, c):
    files = [(date.fromisoformat(x["day"]), frozen(base, x)) for x in c["inputs"]["caiso"]]
    weather = frozen(base, c["inputs"]["weather"])
    got = model.forecast(files, weather, datetime.fromisoformat(c["as_of"]), datetime.fromisoformat(c["end"]))
    bad = [k for k, v in got.items() if k != "e47_memory" and c.get(k) != v]
    if (got["e47_memory"] is None) != (c.get("e47_memory") is None) or \
            (got["e47_memory"] is not None and abs(float(got["e47_memory"]) - float(c["e47_memory"])) > 1e-6):
        bad.append("e47_memory")
    alerts = c["inputs"].get("alerts", {})
    if "file" in alerts and "summary" in alerts and model.alert_summary(frozen(base, alerts)) != alerts["summary"]:
        bad.append("alerts.summary")
    return bad, got


def score_row(c, actual):
    row = {"target": c["end"], "actual": float(actual), "actual_exact": f"{actual.numerator}/{actual.denominator}",
           "candidate": float(Fraction(c["candidate"])), "temporal_linear": float(Fraction(c["temporal_linear"])),
           "persistence": float(Fraction(c["persistence"])),
           "e47_memory": None if c.get("e47_memory") is None else float(c["e47_memory"])}
    if "summary" in c["inputs"].get("alerts", {}):
        row["alerts"] = c["inputs"]["alerts"]["summary"]
    return row


def metrics(rows, key):
    rs = [x for x in rows if x.get(key) is not None]
    if not rs:
        return None
    n = len(rs)
    e = [x[key] - x["actual"] for x in rs]
    sign = lambda v: (v > 0) - (v < 0)  # noqa: E731
    return {"cases": n, "mae": sum(map(abs, e)) / n, "rmse": math.sqrt(sum(v * v for v in e) / n),
            "tolerance_hit_rate": sum(abs(v) <= 250 for v in e) / n,
            "directional_accuracy": sum(sign(x[key] - x["persistence"]) == sign(x["actual"] - x["persistence"]) for x in rs) / n}


def paired(rows, a, b):
    days = {}
    for x in rows:
        if x.get(a) is not None and x.get(b) is not None:
            days.setdefault(x["target"][:10], []).append(abs(x[a] - x["actual"]) - abs(x[b] - x["actual"]))
    keys = sorted(days)
    flat = [v for k in keys for v in days[k]]
    ci = None
    if len(keys) >= 14:
        rng, reps = random.Random(47), []
        for _ in range(2000):
            pick = rng.choices([days[k] for k in keys], k=len(keys))
            reps.append(sum(sum(p) for p in pick) / sum(len(p) for p in pick))
        reps.sort()
        ci = [reps[49], reps[1949]]
    return {"a": a, "b": b, "cases": len(flat), "days": len(keys), "mean": sum(flat) / len(flat) if flat else None, "ci95": ci}


def close(x, y):
    if x is None or y is None:
        return x is None and y is None
    if isinstance(x, (list, tuple)):
        return isinstance(y, (list, tuple)) and len(x) == len(y) and all(close(a, b) for a, b in zip(x, y))
    if isinstance(x, dict):
        return isinstance(y, dict) and x.keys() == y.keys() and all(close(x[k], y[k]) for k in x)
    if isinstance(x, float) or isinstance(y, float):
        return math.isclose(x, y, rel_tol=1e-9, abs_tol=1e-9)
    return x == y


def replay(time_dir, horizons):
    out = subprocess.run(["node", str(HERE / "tick.mjs"), str(time_dir), "replay"], input=json.dumps(horizons),
                         capture_output=True, text=True, timeout=120, check=True).stdout
    return json.loads(out)


def audit(base, ca=DEFAULT_CA, time_dir=None):
    base = Path(base)
    R = base / "receipts"
    runs_raw = (base / "runs.jsonl").read_bytes() if (base / "runs.jsonl").is_file() else b""
    fails, entries, scored = [], [], []
    for p in sorted(R.glob("*/commitment.json")):
        try:
            raw = p.read_bytes()
            c = json.loads(raw)
            entries.append({"name": p.parent.name, "dir": p.parent, "raw": raw, "c": c,
                            "issued": datetime.fromisoformat(c["issued"]), "digest": H(raw)})
        except Exception as exc:
            fails.append(f"{p.parent.name}: commitment.json unreadable ({type(exc).__name__}: {exc})")
    entries.sort(key=lambda e: (e["issued"], e["name"]))
    tree = Tree([e["digest"] for e in entries])
    signer_head = None
    if time_dir:
        signer_head = subprocess.run(["git", "-C", str(time_dir), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    to_replay = []
    print(f"GRID E5 audit · {base} · {len(entries)} commitments")
    previous_tick = ZERO
    for i, e in enumerate(entries):
        c, d, notes = e["c"], e["dir"], []

        def fail(msg, name=e["name"], notes=notes):
            fails.append(f"{name}: {msg}")
            notes.append("FAIL " + msg)

        try:
            as_of, issued = datetime.fromisoformat(c["as_of"]), e["issued"]
            start, end = datetime.fromisoformat(c["start"]), datetime.fromisoformat(c["end"])
            if c.get("protocol") != "GRID-E5-protocol-v1" or c.get("model") != "harmonic-weather-exact-v1":
                fail("protocol or model differs from GRID-E5-protocol-v1")
            first = (as_of + timedelta(minutes=30)).replace(minute=0, second=0, microsecond=0)
            if first < as_of + timedelta(minutes=30):
                first += timedelta(hours=1)
            if start != first or end != start + timedelta(minutes=5) or e["name"] != start.astimezone(UTC).strftime("%Y%m%dT%H%M%SZ"):
                fail("target rule: start, end or directory name")
            bad, got = rederive(base, c)
            if bad:
                fail("forecast does not re-derive: " + ", ".join(bad))
            else:
                notes.append("forecast re-derived exactly")
            last = datetime.fromisoformat(c["samples"][-1][0])
            if not last <= as_of <= issued or as_of - last > timedelta(minutes=15):
                fail("chronology: last sample, as_of, issued")
            stamp = None
            if (d / "timestamp.tsr").exists():
                try:
                    stamp = token_time(d / "commitment.json", d / "timestamp.tsr", d / "request.tsq", ca)
                    if not issued.replace(microsecond=0) <= stamp <= start - timedelta(minutes=30):
                        fail(f"token time {stamp:%Y-%m-%dT%H:%M:%SZ} outside issued..start-30m")
                        stamp = None
                    else:
                        notes.append(f"RFC 3161 {stamp:%m-%d %H:%M:%SZ}")
                except Exception as exc:
                    fail(f"token: {exc}")
            elif (d / "verified.json").exists() or (d / "score.json").exists():
                fail("verified or scored without a token")
            else:
                notes.append("attempt without token (retained)")
            if "clock" in c:
                try:
                    r, ticked = check_tick(c, previous_tick)
                    if not issued <= ticked or (stamp is not None and ticked > stamp + timedelta(seconds=1)):
                        fail("clock tick outside issued..token time")
                    notes.append(f"E47 tick {r['digest'][:12]} t={r['coordinate_t']}")
                    if signer_head and c["clock"].get("signer", "").startswith(f"nicholaskouns-create/Time@{signer_head}:"):
                        to_replay.append((e["name"], r))
                except Exception as exc:
                    fail(f"clock tick: {type(exc).__name__}: {exc}")
            else:
                fail("no E47 clock tick")
            led = c.get("ledger") or {}
            if led.get("scheme") != "RFC9162-SHA256" or led.get("size") != i or led.get("root") != tree.mth(0, i).hex():
                fail("ledger root differs: an earlier commitment was removed, edited or reordered")
            elif led.get("prev_sha256") != (entries[i - 1]["digest"].hex() if i else None):
                fail("ledger prev_sha256 differs from the previous commitment")
            elif not isinstance(led.get("runs_bytes"), int) or led["runs_bytes"] > len(runs_raw) or \
                    hashlib.sha256(runs_raw[:led["runs_bytes"]]).hexdigest() != led.get("runs_sha256"):
                fail("runs.jsonl was rewritten before this commitment")
            else:
                notes.append(f"ledger over #1-#{i}" if i else "ledger: first commitment, empty history")
            if (d / "score.json").exists():
                s = json.loads((d / "score.json").read_text())
                obs = frozen(base, s["observation"])
                actual = model.caiso_rows(obs, end.astimezone(model.PT).date()).get(end)
                if stamp is None:
                    fail("scored without a valid prospective token")
                if (d / "missing.json").exists():
                    fail("both score.json and missing.json present")
                expect = None if actual is None else score_row(c, actual)
                if expect is None or any(s.get(k) != v for k, v in expect.items()):
                    fail("score does not re-derive from the frozen observation")
                else:
                    scored.append(expect)
                    notes.append(f"actual {float(actual):.0f} MW re-derived")
        except Exception as exc:
            fail(f"could not be checked ({type(exc).__name__}: {exc})")
        clock = c.get("clock") if isinstance(c.get("clock"), dict) else {}
        previous_tick = (clock.get("receipt") or {}).get("digest", ZERO)
        print(f"  #{i + 1:03d} {e['name']}  " + " · ".join(notes))

    if to_replay:
        horizons = [int(Fraction(r["coordinate_t"])) for _, r in to_replay]
        try:
            readings = replay(time_dir, horizons)
            wrong = [n for (n, r), w in zip(to_replay, readings) if any(r[k] != w[k] for k in EXACT)]
            for n in wrong:
                fails.append(f"{n}: the E47 NodeClock reading does not replay")
            print(f"clock replay: {len(to_replay) - len(wrong)} of {len(to_replay)} readings reproduced by the NodeClock at Time@{signer_head[:12]}")
        except Exception as exc:
            fails.append(f"clock replay failed ({type(exc).__name__}: {exc})")

    bad = []
    if not entries and not (base / "scorecard.json").exists():
        print("no commitments yet: nothing to audit")
        return 0 if not fails else 1
    try:
        card = json.loads((base / "scorecard.json").read_text())
        counts = {"commitments": len(entries), "verified": len(list(R.glob("*/verified.json"))),
                  "scored": len(list(R.glob("*/score.json"))), "missing": len(list(R.glob("*/missing.json")))}
        bad = [k for k, v in counts.items() if card.get(k) != v]
        if not close({k: metrics(scored, k) for k in PREDICTORS}, card.get("metrics")):
            bad.append("metrics")
        if not close([paired(scored, a, b) for a, b in PAIRS], card.get("paired_mae")):
            bad.append("paired_mae")
    except Exception as exc:
        bad = [f"unreadable ({type(exc).__name__}: {exc})"]
    if bad:
        fails.append("scorecard: " + ", ".join(bad))
    print(f"scorecard: {'re-derived from ' + str(len(scored)) + ' re-derived scores' if not bad else 'MISMATCH ' + ', '.join(bad)}")
    for line in runs_raw.decode().splitlines():
        try:
            json.loads(line)
        except Exception:
            fails.append("runs.jsonl: unreadable line")
            break
    print(f"{'PASS' if not fails else 'FAIL'}: {len(fails)} failure(s)")
    for f in fails:
        print(f"  - {f}")
    return 0 if not fails else 1


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("dir", nargs="?", default=str(HERE))
    ap.add_argument("--ca", default=DEFAULT_CA)
    ap.add_argument("--time", help="Time checkout: replay each clock reading signed by this Time commit")
    a = ap.parse_args()
    sys.exit(audit(a.dir, a.ca, a.time))
