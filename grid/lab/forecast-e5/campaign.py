"""GRID E5 prospective campaign (protocol.json). Runs hourly in Actions beside E4, which stays frozen.

Each run reconciles timestamp tokens, scores every matured target against CAISO's published value,
and, until 2000 targets are committed, freezes new inputs and commits one forecast: the exact
harmonic-weather candidate and its three comparators, a complete-history RFC 9162 ledger block,
a v2 E47 clock tick bound to the commitment, and an RFC 3161 token dated before the target opens.
"""
import gzip
import hashlib
import json
import random
import os
import re
import subprocess
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from fractions import Fraction
from pathlib import Path
from statistics import mean

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P))
sys.path.append(str(P.parent / "forecast"))
import e4_ledger  # noqa: E402
import model  # noqa: E402

UTC = timezone.utc
R = P / "receipts"
R.mkdir(exist_ok=True)
INPUTS = P / "inputs"  # content-addressed raw sources: <SHA-256 of the raw bytes>.<ext>.gz
INPUTS.mkdir(exist_ok=True)
ROOT = P.parents[2]
TIME_DIR = Path(os.environ.get("E5_TIME_DIR", ROOT / ".time"))
UA = "GRID-E5 (https://github.com/nicholaskouns-create/Identity)"
ALERTS = "https://api.weather.gov/alerts/active?area=CA"
now = lambda: datetime.now(UTC)  # noqa: E731
iso = lambda t: t.isoformat()  # noqa: E731
parse = datetime.fromisoformat


def save(p, x):
    p.write_text(json.dumps(x, sort_keys=True, indent=2) + "\n")


def canonical(x):
    return json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


def sha(b):
    return hashlib.sha256(b).hexdigest()


def store(raw, ext, url, pending=None):
    """Freeze raw source bytes once, gzip-compressed, named by the SHA-256 of the uncompressed bytes.
    With `pending`, the write is deferred until the commitment that cites the file is saved."""
    h = sha(raw)
    f = INPUTS / f"{h}.{ext}.gz"
    if pending is not None:
        pending.append((f, raw))
    elif not f.exists():
        f.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    return {"url": url, "sha256": h, "bytes": len(raw), "file": "inputs/" + f.name}


def fetch(url, accept=None):
    headers = {"User-Agent": UA}
    if accept:
        headers["Accept"] = accept
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as f:
            return f.read()
    except Exception as e:
        raise RuntimeError(f"fetch {url}: {e}") from e


def cmd(*args, **kw):
    return subprocess.check_output(args, stderr=subprocess.STDOUT, **kw)


CA = os.environ.get("E5_CA", "/etc/ssl/certs/ca-certificates.crt")
TSA = "http://timestamp.digicert.com"


def verify_token(d):
    cmd("openssl", "ts", "-verify", "-data", str(d / "commitment.json"), "-in", str(d / "timestamp.tsr"), "-CAfile", CA)
    cmd("openssl", "ts", "-verify", "-queryfile", str(d / "request.tsq"), "-in", str(d / "timestamp.tsr"), "-CAfile", CA)
    out = cmd("openssl", "ts", "-reply", "-in", str(d / "timestamp.tsr"), "-text").decode()
    m = re.search(r"^Time stamp: (\w{3})\s+(\d+) (\d\d):(\d\d):(\d\d)(?:\.\d+)? (\d{4}) GMT", out, re.M)
    if not m:
        raise ValueError("token has no readable genTime")
    return datetime.strptime(f"{m[1]} {m[2]} {m[3]}:{m[4]}:{m[5]} {m[6]}", "%b %d %H:%M:%S %Y").replace(tzinfo=UTC)


def in_window(c, stamp):
    return parse(c["issued"]).replace(microsecond=0) <= stamp <= parse(c["start"]) - timedelta(minutes=30)


def caiso_day(day):
    today = now().astimezone(model.PT).date()
    url = model.caiso_url(day, today)
    raw = fetch(url)
    return url, raw, model.caiso_rows(raw, day)


def last_tick_digest():
    prior = e4_ledger.commitments(R)
    if not prior:
        return "0" * 64
    c = json.loads((R / prior[-1][0] / "commitment.json").read_text())
    return c.get("clock", {}).get("receipt", {}).get("digest", "0" * 64)


def clock_tick(binding, previous, run_id, steps):
    env = dict(os.environ, REPOSITORY=os.environ.get("GITHUB_REPOSITORY", "nicholaskouns-create/Identity"),
               COMMIT=os.environ.get("GITHUB_SHA", "local"), RUN=run_id, ACTION="grid-e5:" + binding,
               PREVIOUS=previous, COORDINATE_DT=str(steps))
    out = json.loads(cmd("node", str(P / "tick.mjs"), str(TIME_DIR), env=env))
    signer = cmd("git", "-C", str(TIME_DIR), "rev-parse", "HEAD").decode().strip()
    return {"receipt": out["receipt"], "public_key": out["public_key"],
            "signer": f"nicholaskouns-create/Time@{signer}:security/e47-signed-tick.mjs",
            "horizon": "coordinate time = 5-minute intervals from the last sample to the target end",
            "binding": "action = grid-e5: + SHA-256 of the canonical commitment without this clock block"}


PREDICTORS = ("candidate", "temporal_linear", "e47_memory", "persistence")
PAIRS = (("candidate", "temporal_linear"), ("candidate", "persistence"), ("candidate", "e47_memory"),
         ("e47_memory", "persistence"), ("e47_memory", "temporal_linear"), ("temporal_linear", "persistence"))


def score_row(c, actual):
    row = {"target": c["end"], "actual": float(actual), "actual_exact": model.frac_text(actual),
           "candidate": float(Fraction(c["candidate"])), "temporal_linear": float(Fraction(c["temporal_linear"])),
           "persistence": float(Fraction(c["persistence"])),
           "e47_memory": float(c["e47_memory"]) if c.get("e47_memory") is not None else None}
    if "summary" in c["inputs"].get("alerts", {}):
        row["alerts"] = c["inputs"]["alerts"]["summary"]
    return row


def metrics(rows, key):
    rs = [x for x in rows if x.get(key) is not None]
    if not rs:
        return None
    e = [x[key] - x["actual"] for x in rs]
    sign = lambda v: (v > 0) - (v < 0)  # noqa: E731
    return {"cases": len(rs), "mae": mean(map(abs, e)), "rmse": mean(v * v for v in e) ** 0.5,
            "tolerance_hit_rate": mean(abs(v) <= 250 for v in e),
            "directional_accuracy": mean(sign(x[key] - x["persistence"]) == sign(x["actual"] - x["persistence"]) for x in rs)}


def paired(rows, a, b):
    """Mean of |a − actual| − |b − actual| over targets both predicted (negative: a is closer), with the
    protocol's daily block bootstrap: UTC target days resampled with replacement, random.Random(47),
    2000 replicates, nearest-rank 2.5th and 97.5th percentiles; reported once 14 days are scored."""
    days = {}
    for x in rows:
        if x.get(a) is not None and x.get(b) is not None:
            days.setdefault(x["target"][:10], []).append(abs(x[a] - x["actual"]) - abs(x[b] - x["actual"]))
    diffs = [v for k in sorted(days) for v in days[k]]
    out = {"a": a, "b": b, "cases": len(diffs), "days": len(days), "mean": mean(diffs) if diffs else None, "ci95": None}
    if len(days) >= 14:
        blocks, rng, reps = [days[k] for k in sorted(days)], random.Random(47), []
        for _ in range(2000):
            pick = rng.choices(blocks, k=len(blocks))
            reps.append(sum(map(sum, pick)) / sum(map(len, pick)))
        reps.sort()
        out["ci95"] = [reps[49], reps[1949]]
    return out


def scorecard(history):
    rows = [json.loads(p.read_text()) for p in sorted(R.glob("*/score.json"))]
    severe = [x for x in rows if x.get("alerts", {}).get("severe_or_extreme")]
    calm = [x for x in rows if "alerts" in x and not x["alerts"].get("severe_or_extreme")]
    recent = []
    for d in sorted((d for d in R.iterdir() if (d / "commitment.json").exists()), reverse=True)[:48]:
        c = json.loads((d / "commitment.json").read_text())
        s = json.loads((d / "score.json").read_text()) if (d / "score.json").exists() else None
        recent.append({"target": c["end"], "issued": c["issued"], "candidate": model.mw(Fraction(c["candidate"])),
                       "temporal_linear": model.mw(Fraction(c["temporal_linear"])), "persistence": model.mw(Fraction(c["persistence"])),
                       "e47_memory": None if c.get("e47_memory") is None else f"{float(c['e47_memory']):.3f}",
                       "actual": None if s is None else model.mw(Fraction(s["actual_exact"])),
                       "tick": c.get("clock", {}).get("receipt", {}).get("digest"),
                       "status": "scored" if s else "missing" if (d / "missing.json").exists()
                       else "pending" if (d / "verified.json").exists() else "unverified"})
    save(P / "scorecard.json", {
        "schema": "GRID-E5-scorecard-v1", "as_of_utc": iso(now()), "protocol": "protocol.json", "ledger": "runs.jsonl",
        "runs": len(history), "blocked": sum(x.get("status") == "blocked" for x in history),
        "commitments": len(list(R.glob("*/commitment.json"))), "verified": len(list(R.glob("*/verified.json"))),
        "scored": len(rows), "missing": len(list(R.glob("*/missing.json"))), "target": 2000,
        "metrics": {k: metrics(rows, k) for k in PREDICTORS},
        "paired_mae": [paired(rows, a, b) for a, b in PAIRS],
        "secondary_alerts": {"severe_cases": len(severe), "calm_cases": len(calm),
                             "candidate_mae_severe": metrics(severe, "candidate")["mae"] if severe else None,
                             "candidate_mae_calm": metrics(calm, "candidate")["mae"] if calm else None},
        "recent": recent,
    })


def main():
    run = {"id": "actions-" + os.environ.get("GITHUB_RUN_ID", iso(now())) + "-" + os.environ.get("GITHUB_RUN_ATTEMPT", "1"),
           "utc": iso(now()), "status": "blocked", "committed": 0, "scored": 0}
    ledger = P / "runs.jsonl"
    runs_at_start = ledger.read_bytes() if ledger.exists() else b""
    history = [json.loads(x) for x in runs_at_start.decode().splitlines() if x.strip()]
    created = None
    try:
        for d in sorted(R.iterdir()):
            if not d.is_dir() or (d / "verified.json").exists() or not (d / "timestamp.tsr").exists():
                continue
            try:
                c = json.loads((d / "commitment.json").read_text())
                stamp = verify_token(d)
                if not in_window(c, stamp):
                    raise ValueError("timestamp outside commitment window")
                save(d / "verified.json", {"timestamp": iso(stamp), "reconciled": True})
            except Exception as e:
                run.setdefault("reconciliation_errors", []).append({"target": d.name, "reason": str(e)})
        for d in sorted(R.iterdir()):
            if not d.is_dir() or not (d / "verified.json").exists() or (d / "score.json").exists() or (d / "missing.json").exists():
                continue
            c = json.loads((d / "commitment.json").read_text())
            end = parse(c["end"])
            if now() < end:
                continue
            try:
                url, raw, rows = caiso_day(end.astimezone(model.PT).date())
                if end not in rows:
                    if now() > end + timedelta(hours=48):
                        save(d / "missing.json", {"reason": "actual unavailable after 48h"})
                    continue
                save(d / "score.json", {**score_row(c, rows[end]), "observation": store(raw, "csv", url)})
                run["scored"] += 1
            except Exception as e:
                run.setdefault("reveal_errors", []).append(str(e))
        live = [d for d in R.iterdir() if d.is_dir() and (d / "verified.json").exists() and not (d / "missing.json").exists()]
        if len(live) >= 2000:
            run["status"] = "target_reached"
            return
        t = now()
        today = t.astimezone(model.PT).date()
        start = (t + timedelta(minutes=30)).replace(minute=0, second=0, microsecond=0)
        if start < t + timedelta(minutes=30):
            start += timedelta(hours=1)
        end = start + timedelta(minutes=5)
        d = R / start.strftime("%Y%m%dT%H%M%SZ")
        if d.exists():
            run["status"], run["reason"] = "duplicate", "target already sealed by an earlier run"
            return
        caiso = []
        for back in range(7, -1, -1):
            day = today - timedelta(days=back)
            url, raw, _ = caiso_day(day)
            caiso.append((day, url, raw))
        weather_url = model.weather_url()
        weather_raw = fetch(weather_url)
        try:
            alerts_raw, alerts_error = fetch(ALERTS, "application/geo+json"), None
        except Exception as e:
            alerts_raw, alerts_error = None, str(e)
        prediction = model.forecast([(day, raw) for day, _, raw in caiso], weather_raw, t, end)
        prior = e4_ledger.block(R, runs_at_start)
        previous = last_tick_digest()
        blobs = []
        inputs = {"caiso": [{"day": day.isoformat(), **store(raw, "csv", url, blobs)} for day, url, raw in caiso],
                  "weather": store(weather_raw, "json", weather_url, blobs)}
        if alerts_raw is not None:
            inputs["alerts"] = store(alerts_raw, "json", ALERTS, blobs)
            try:
                inputs["alerts"]["summary"] = model.alert_summary(alerts_raw)
            except Exception as e:
                inputs["alerts"]["error"] = f"unreadable: {e}"
        else:
            inputs["alerts"] = {"url": ALERTS, "error": alerts_error}
        c = {"protocol": "GRID-E5-protocol-v1", "model": "harmonic-weather-exact-v1",
             "comparators": ["temporal-linear-v1", "persistence", "e47-protected-memory-v1"],
             "as_of": iso(t), "issued": iso(now()), "start": iso(start), "end": iso(end), "inputs": inputs,
             "trig": {"pi": "Euler brackets, depth 140 (width below 2^-139)", "grid": "10^-12", "table": "exact_trig.py"},
             **prediction, "ledger": prior}
        binding = sha(canonical(c))
        steps = int((end - parse(prediction["samples"][-1][0])).total_seconds()) // 300
        c["clock"] = clock_tick(binding, previous, run["id"], steps)
        for f, raw in blobs:
            if not f.exists():
                f.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
        d.mkdir()
        save(d / "commitment.json", c)
        created = d / "commitment.json"
        cmd("openssl", "ts", "-query", "-data", str(created), "-sha256", "-cert", "-out", str(d / "request.tsq"))
        req = urllib.request.Request(TSA, data=(d / "request.tsq").read_bytes(),
                                     headers={"Content-Type": "application/timestamp-query"})
        try:
            with urllib.request.urlopen(req, timeout=30) as f:
                (d / "timestamp.tsr").write_bytes(f.read())
        except Exception as e:
            raise RuntimeError(f"RFC3161 {req.full_url}: {e}") from e
        stamp = verify_token(d)
        if not in_window(c, stamp) or now() >= start:
            raise ValueError("late or invalid timestamp")
        save(d / "verified.json", {"timestamp": iso(stamp)})
        run["committed"], run["status"] = 1, "pending"
    except Exception as e:
        run["reason"] = str(e)
    finally:
        out = os.environ.get("GITHUB_OUTPUT")
        if out:
            with open(out, "a") as f:
                f.write(f"commitment={created.relative_to(ROOT) if created else ''}\n")
        if not any(x["id"] == run["id"] for x in history):
            with ledger.open("a") as f:
                f.write(json.dumps(run) + "\n")
            history.append(run)
        scorecard(history)


if __name__ == "__main__":
    main()
