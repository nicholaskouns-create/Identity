"""GRID E5 campaign and audit, end to end and offline.

A throwaway copy of the campaign runs three times against synthetic CAISO day files, Open-Meteo and NWS
responses, and a local RFC 3161 authority made with openssl. The E47 clock tick is the real one (Time's
security/e47-signed-tick.mjs), so the test needs node and a Time checkout: E5_TIME_DIR, or .time at the
repository root, as the workflows provide; without them it is skipped.

  run A  as of two hours ago; the timestamp authority is unreachable: a retained attempt, no token
  run B  as of now; tokened, ledger over A, tick chained to A's tick
  run C  after B's target closes; the weather source is down, so no new commitment; B is scored
Then audit.py must pass, and must fail after each of four kinds of tampering.
"""
import importlib.util
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
UTC = timezone.utc
PT = ZoneInfo("America/Los_Angeles")
TIME_DIR = Path(os.environ.get("E5_TIME_DIR", REPO / ".time"))
HAVE_TIME = (TIME_DIR / "security" / "e47-signed-tick.mjs").exists() and shutil.which("node") and shutil.which("openssl")


def demand(t):
    """A smooth synthetic load in MW: daily cycle plus a weekly ripple."""
    h = t.astimezone(PT)
    x = h.hour + h.minute / 60
    return 24000 + 4000 * __import__("math").sin(2 * 3.141592653589793 * (x - 9) / 24) + 300 * h.weekday()


def caiso_file(day, upto):
    """CAISO day file for local `day`, rows stamped at or before `upto` (the closing 00:00 row included, empty)."""
    lines = ["Time,Day ahead forecast,Hour ahead forecast,Current demand"]
    start = datetime.combine(day, datetime.min.time(), PT)
    for i in range(289):
        t = start + timedelta(minutes=5 * i)
        mw = "" if i == 288 or t.astimezone(UTC) > upto else str(round(demand(t)))
        lines.append(f"{t:%H:%M},{round(demand(t))},{round(demand(t))},{mw}")
    return ("\n".join(lines) + "\n").encode()


def weather(now):
    out = []
    first = (now - timedelta(days=9)).replace(hour=0, minute=0, second=0, microsecond=0)
    for i, city in enumerate(("LA", "SF", "SAC", "SD", "FRE")):
        times, temp, prec = [], [], []
        for h in range(24 * 12):
            t = first + timedelta(hours=h)
            times.append(t.strftime("%Y-%m-%dT%H:%M"))
            temp.append(round(10 + (t.hour % 24) * 0.7 + i, 1))
            prec.append(0.3 if h % 11 == 0 else 0.0)
        out.append({"latitude": 34 + i, "longitude": -118 - i, "generationtime_ms": 0.1,
                    "hourly": {"time": times, "temperature_2m": temp, "precipitation": prec}})
    return json.dumps(out).encode()


ALERTS = json.dumps({"type": "FeatureCollection", "updated": "x", "features": [
    {"properties": {"event": "Wind Advisory", "severity": "Moderate"}},
    {"properties": {"event": "High Wind Warning", "severity": "Severe"}}]}).encode()


def make_tsa(d):
    def ssl(*a):
        subprocess.run(["openssl", *a], cwd=d, check=True, capture_output=True)
    ssl("req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", "ca.key", "-out", "ca.crt",
        "-subj", "/CN=E5 test root", "-days", "2", "-addext", "basicConstraints=critical,CA:TRUE", "-addext", "keyUsage=critical,keyCertSign")
    ssl("req", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", "tsa.key", "-out", "tsa.csr", "-subj", "/CN=E5 test TSA")
    (d / "ext.cnf").write_text("extendedKeyUsage=critical,timeStamping\nkeyUsage=critical,digitalSignature\n")
    ssl("x509", "-req", "-in", "tsa.csr", "-CA", "ca.crt", "-CAkey", "ca.key", "-CAcreateserial", "-out", "tsa.crt", "-days", "2", "-extfile", "ext.cnf")
    (d / "serial").write_text("01\n")
    (d / "tsa.cnf").write_text(f"""[ tsa ]
default_tsa = t
[ t ]
dir = {d}
serial = $dir/serial
crypto_device = builtin
signer_cert = $dir/tsa.crt
certs = $dir/ca.crt
signer_key = $dir/tsa.key
signer_digest = sha256
default_policy = 1.2.3.4.1
digests = sha256
accuracy = secs:1
ordering = yes
tsa_name = yes
ess_cert_id_chain = no
ess_cert_id_alg = sha256
""")

    def reply(query):
        (d / "q.tsq").write_bytes(query)
        ssl("ts", "-reply", "-config", "tsa.cnf", "-queryfile", "q.tsq", "-out", "r.tsr")
        return (d / "r.tsr").read_bytes()
    return reply


@unittest.skipUnless(HAVE_TIME, "needs node, openssl and a Time checkout (E5_TIME_DIR or .time)")
class CampaignEndToEnd(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp(prefix="e5-"))
        e5 = cls.tmp / "grid" / "lab" / "forecast-e5"
        e4 = cls.tmp / "grid" / "lab" / "forecast"
        e5.mkdir(parents=True)
        e4.mkdir(parents=True)
        for f in ("campaign.py", "model.py", "exact_trig.py", "tick.mjs", "audit.py"):
            shutil.copy(HERE / f, e5 / f)
        shutil.copy(HERE.parent / "forecast" / "e4_ledger.py", e4 / "e4_ledger.py")
        tsa = cls.tmp / "tsa"
        tsa.mkdir()
        cls.reply = staticmethod(make_tsa(tsa))
        cls.ca = str(tsa / "ca.crt")
        cls.e5 = e5
        env = {"E5_CA": cls.ca, "E5_TIME_DIR": str(TIME_DIR), "GITHUB_REPOSITORY": "nicholaskouns-create/Identity", "GITHUB_SHA": "f" * 40}
        with mock.patch.dict(os.environ, env):
            spec = importlib.util.spec_from_file_location("e5_campaign_under_test", e5 / "campaign.py")
            cls.campaign = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(cls.campaign)
        cls.real = datetime.now(UTC)
        cls._run("A", cls.real - timedelta(hours=2), tsa_up=False)
        cls._run("B", cls.real, tsa_up=True)
        cls.b = max((json.loads(p.read_text()) for p in cls.e5.glob("receipts/*/commitment.json")), key=lambda c: c["issued"])
        cls._run("C", datetime.fromisoformat(cls.b["end"]) + timedelta(minutes=10), tsa_up=True, weather_up=False)

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp, ignore_errors=True)

    @classmethod
    def _run(cls, name, at, tsa_up, weather_up=True):
        c = cls.campaign

        def fetch(url, accept=None):
            if "open-meteo" in url:
                if not weather_up:
                    raise RuntimeError("fetch weather: outage")
                return weather(at)
            if "weather.gov" in url:
                return ALERTS
            day = datetime.strptime(url.split("/")[-2], "%Y%m%d").date() if "/history/" in url else at.astimezone(PT).date()
            return caiso_file(day, at)

        def urlopen(req, timeout=None):
            if not tsa_up:
                raise OSError("TSA unreachable")
            return io.BytesIO(cls.reply(req.data))

        env = {"GITHUB_RUN_ID": "run-" + name, "GITHUB_RUN_ATTEMPT": "1", "GITHUB_SHA": "f" * 40,
               "GITHUB_REPOSITORY": "nicholaskouns-create/Identity"}
        with mock.patch.dict(os.environ, env), mock.patch.object(c, "fetch", fetch), \
                mock.patch.object(c, "now", lambda: at), mock.patch.object(urllib.request, "urlopen", urlopen):
            os.environ.pop("GITHUB_OUTPUT", None)
            c.main()

    def audit(self, base):
        return subprocess.run([sys.executable, str(base / "audit.py"), str(base), "--ca", self.ca, "--time", str(TIME_DIR)],
                              capture_output=True, text=True)

    def test_runs_and_audit(self):
        runs = [json.loads(x) for x in (self.e5 / "runs.jsonl").read_text().splitlines()]
        self.assertEqual([r["status"] for r in runs], ["blocked", "pending", "blocked"])
        self.assertIn("TSA unreachable", runs[0]["reason"])
        self.assertEqual(runs[2]["scored"], 1)
        self.assertIn("weather", runs[2]["reason"])
        dirs = sorted(d for d in (self.e5 / "receipts").iterdir())
        self.assertEqual(len(dirs), 2)
        a, b = (json.loads((d / "commitment.json").read_text()) for d in dirs)
        self.assertFalse((dirs[0] / "timestamp.tsr").exists())
        self.assertTrue((dirs[1] / "verified.json").exists() and (dirs[1] / "score.json").exists())
        self.assertEqual(b["clock"]["receipt"]["previous"], a["clock"]["receipt"]["digest"])
        self.assertEqual(b["ledger"]["size"], 1)
        card = json.loads((self.e5 / "scorecard.json").read_text())
        self.assertEqual((card["commitments"], card["verified"], card["scored"]), (2, 1, 1))
        self.assertEqual(card["recent"][0]["status"], "scored")
        out = self.audit(self.e5)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)
        self.assertIn("clock replay: 2 of 2", out.stdout)
        print(out.stdout)

    def tampered(self, edit):
        dst = self.tmp / ("t" + str(abs(hash(edit))))
        shutil.copytree(self.e5, dst)
        edit(dst)
        return self.audit(dst)

    def test_tampering_is_detected(self):
        def first_dir(base):
            return sorted((base / "receipts").iterdir())[0]

        def edit_forecast(base):
            p = first_dir(base) / "commitment.json"
            c = json.loads(p.read_text())
            c["candidate"] = "1/1"
            p.write_text(json.dumps(c, sort_keys=True, indent=2) + "\n")

        def rewrite_runs(base):
            p = base / "runs.jsonl"
            lines = p.read_text().splitlines()
            lines[0] = lines[0].replace('"blocked"', '"pending"')
            p.write_text("\n".join(lines) + "\n")

        def drop_first(base):
            shutil.rmtree(first_dir(base))

        def forge_tick(base):
            p = sorted((base / "receipts").iterdir())[1] / "commitment.json"
            c = json.loads(p.read_text())
            c["clock"]["receipt"]["tau"] = "17/1"
            p.write_text(json.dumps(c, sort_keys=True, indent=2) + "\n")

        for edit, expect in ((edit_forecast, "ledger root differs"), (rewrite_runs, "runs.jsonl was rewritten"),
                             (drop_first, "ledger root differs"), (forge_tick, "token")):
            out = self.tampered(edit)
            self.assertEqual(out.returncode, 1, edit.__name__)
            self.assertIn(expect, out.stdout, edit.__name__)


if __name__ == "__main__":
    unittest.main()
