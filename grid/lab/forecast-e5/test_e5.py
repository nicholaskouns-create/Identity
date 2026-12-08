"""GRID E5 unit tests: certified trig table, exact parser and least squares, E4 parity, end to end."""
import json
import math
import sys
import unittest
from datetime import datetime, timedelta, timezone
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import exact_trig  # noqa: E402
import model  # noqa: E402

E4 = HERE.parent / "forecast" / "receipts"
UTC = timezone.utc


def synthetic_weather(start, hours, rain=False):
    out = []
    for i, (_, lat, lon) in enumerate(model.CITIES):
        times, temp, prec = [], [], []
        for h in range(hours):
            t = start + timedelta(hours=h)
            times.append(t.strftime("%Y-%m-%dT%H:%M"))
            temp.append(round(12 + 6 * math.sin(2 * math.pi * (t.hour - 15) / 24) + i, 1))
            prec.append(0.2 if rain and h % 7 == 0 else 0.0)
        out.append({"latitude": float(lat), "longitude": float(lon), "hourly": {"time": times, "temperature_2m": temp, "precipitation": prec}})
    return json.dumps(out).encode()


def real_days():
    """Latest frozen CAISO snapshot of each local day in E4's receipts."""
    best = {}
    for d in sorted(E4.iterdir()):
        for name in ("input.csv", "observation.csv"):
            f = d / name
            if not f.exists():
                continue
            c = json.loads((d / "commitment.json").read_text())
            stamp = c["issued"] if name == "input.csv" else c["end"]
            day = datetime.fromisoformat(stamp).astimezone(model.PT).date()
            rows = model.caiso_rows(f.read_bytes(), day)
            if len(rows) > len(best.get(day, (None, {}))[1]):
                best[day] = (f.read_bytes(), rows)
    return best


class TrigTable(unittest.TestCase):
    def test_certified_values(self):
        for j, (c, s) in enumerate(exact_trig.TABLE):
            a = 2 * math.pi * j / 288
            self.assertLess(abs(float(c) - math.cos(a)), 1e-12)
            self.assertLess(abs(float(s) - math.sin(a)), 1e-12)
            self.assertEqual(c.denominator * 0, 0)
            self.assertEqual(10 ** 12 % c.denominator, 0)
        self.assertEqual(exact_trig.TABLE[0], (1, 0))
        self.assertEqual(exact_trig.TABLE[72], (0, 1))
        self.assertEqual(exact_trig.TABLE[144], (-1, 0))
        self.assertEqual(exact_trig.TABLE[24][1], Fraction(1, 2))
        lo, hi = exact_trig.pi_bracket()
        self.assertLess(lo, Fraction(314159265358979323846264338327950288419716939937511, 10 ** 50))
        self.assertGreater(hi, Fraction(314159265358979323846264338327950288419716939937510, 10 ** 50))


class ExactPieces(unittest.TestCase):
    def test_least_squares_recovers_exact_coefficients(self):
        beta = [Fraction(3), Fraction(-2, 7), Fraction(5, 11), Fraction(0)]
        X = [[Fraction(1), Fraction(i, 3), Fraction(i * i % 7, 5), Fraction(0)] for i in range(40)]
        y = [sum(b * x for b, x in zip(beta, row)) for row in X]
        model.FEATURES, saved = ("a", "b", "c", "d"), model.FEATURES
        try:
            got, dropped = model.least_squares(X, y)
        finally:
            model.FEATURES = saved
        self.assertEqual(got, beta)
        self.assertEqual(dropped, ["d"])

    def test_caiso_parser_and_e4_parity(self):
        checked = 0
        for d in sorted(E4.iterdir()):
            c = json.loads((d / "commitment.json").read_text())
            day = datetime.fromisoformat(c["issued"]).astimezone(model.PT).date()
            rows = model.caiso_rows((d / "input.csv").read_bytes(), day)
            self.assertTrue(all(v.denominator == 1 for v in rows.values()))
            samples = [(datetime.fromisoformat(t), Fraction(v).limit_denominator(1)) for t, v in c["samples"]]
            for t, v in samples:
                self.assertEqual(rows[t], v)
            got = model.temporal_linear(samples, datetime.fromisoformat(c["end"]))
            self.assertLess(abs(float(got) - c["candidate"]), 1e-6)
            checked += 1
        self.assertGreater(checked, 5)


class EndToEnd(unittest.TestCase):
    def test_real_caiso_synthetic_weather(self):
        days = real_days()
        ordered = sorted(days)
        self.assertGreaterEqual(len(ordered), 4)
        last_day = ordered[-1]
        rows_last = days[last_day][1]
        now = max(rows_last) + timedelta(minutes=3)
        start = (now + timedelta(minutes=30)).replace(minute=0, second=0, microsecond=0)
        if start < now + timedelta(minutes=30):
            start += timedelta(hours=1)
        end = start + timedelta(minutes=5)
        w = synthetic_weather(datetime.combine(ordered[0], datetime.min.time(), UTC) - timedelta(days=1), 24 * (len(ordered) + 3))
        files = [(day, days[day][0]) for day in ordered]
        a = model.forecast(files, w, now, end)
        b = model.forecast(files, w, now, end)
        self.assertEqual(a, b, "deterministic")
        self.assertIn("precipitation", a["training"]["dropped"])
        last = Fraction(a["persistence"])
        for key in ("candidate", "temporal_linear"):
            self.assertLess(abs(Fraction(a[key]) / last - 1), Fraction(1, 2))
        if a["e47_memory"] is not None:
            self.assertLess(abs(float(a["e47_memory"]) / float(last) - 1), 0.5)
        print(json.dumps({k: a[k] for k in ("training", "e47_memory_inputs")}, indent=1),
              "candidate", model.mw(Fraction(a["candidate"])), "E4 model", model.mw(Fraction(a["temporal_linear"])),
              "persistence", model.mw(last), "e47", a["e47_memory"])


if __name__ == "__main__":
    unittest.main()
