"""GRID E5 · the candidate and its pre-registered comparators (protocol.json).

harmonic-weather-exact-v1: exact least squares of CAISO demand on three daily harmonics (certified
rational cosines and sines, exact_trig.py), a weekend indicator, cooling and heating degrees and
precipitation (Open-Meteo, five California cities), over every 5-minute sample of the previous seven
local days and today. Every input and coefficient is an exact fraction, so the audit reproduces the
committed forecast exactly.

Comparators on the same frozen inputs and target:
  temporal-linear-v1      E4's model: affine least squares on the last 12 samples, extrapolated.
  persistence             the last available sample.
  e47-protected-memory-v1 the City EDGE finite predictive oracle (E47-Kartekeya
                          website/interfaces/city-edge/predictive-oracle): a 125-lag companion
                          transition fitted by ridge (α = 1, no intercept, training-normalized),
                          iterated to the target. Its 47/78 protected-memory form equals Fʰ;
                          floating point, re-derived by the audit to 10⁻⁶ MW.
"""
import csv
import io
import json
from datetime import datetime, timedelta, timezone
from fractions import Fraction
from zoneinfo import ZoneInfo

from exact_trig import TABLE

UTC = timezone.utc
PT = ZoneInfo("America/Los_Angeles")
CITIES = (("Los Angeles", "34.0522", "-118.2437"), ("San Francisco", "37.7749", "-122.4194"),
          ("Sacramento", "38.5816", "-121.4944"), ("San Diego", "32.7157", "-117.1611"),
          ("Fresno", "36.7378", "-119.7871"))
FEATURES = ("intercept", "cos1", "sin1", "cos2", "sin2", "cos3", "sin3", "weekend",
            "cooling_degrees", "heating_degrees", "precipitation")
BASE_C = Fraction(18)
FIVE = timedelta(minutes=5)
LAGS = 125


def weather_url():
    lat = ",".join(c[1] for c in CITIES)
    lon = ",".join(c[2] for c in CITIES)
    return ("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
            "&hourly=temperature_2m,precipitation&past_days=8&forecast_days=2&timezone=GMT")


def caiso_url(day, today):
    return "https://www.caiso.com/outlook/" + ("current" if day == today else "history/" + day.strftime("%Y%m%d")) + "/demand.csv"


def caiso_rows(raw, day):
    """CAISO day file → {UTC instant: exact MW}; the same chronology rules as E4's parser."""
    rows, prev, shift = {}, None, 0
    for row in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
        try:
            tm = datetime.strptime(row["Time"], "%H:%M").time()
            m = tm.hour * 60 + tm.minute
            if prev is not None and prev - m > 720:
                shift += 1  # the closing 00:00 row is the next day's midnight
            prev = m
            t = datetime.combine(day + timedelta(days=shift), tm)
            a, b = t.replace(tzinfo=PT, fold=0), t.replace(tzinfo=PT, fold=1)
            if a.utcoffset() != b.utcoffset():
                continue
            v = Fraction(row["Current demand"].replace(",", "").strip())
            if v > 0:
                rows[a.astimezone(UTC)] = v
        except (ValueError, KeyError, AttributeError, ZeroDivisionError, TypeError):
            continue
    return rows


def weather_hours(raw):
    """Open-Meteo multi-city JSON → {UTC hour: {temperature, precipitation}} as exact city means."""
    data = json.loads(raw, parse_float=Fraction)
    if isinstance(data, dict):
        data = [data]
    if len(data) != len(CITIES):
        raise ValueError("weather: expected one series per city")
    per = {}
    for loc in data:
        h = loc["hourly"]
        for ts, temp, rain in zip(h["time"], h["temperature_2m"], h["precipitation"]):
            if temp is None or rain is None:
                continue
            t = datetime.fromisoformat(ts).replace(tzinfo=UTC)
            per.setdefault(t, []).append((Fraction(temp), Fraction(rain)))
    n = len(CITIES)
    return {t: {"temperature": sum(v[0] for v in vals) / n, "precipitation": sum(v[1] for v in vals) / n}
            for t, vals in per.items() if len(vals) == n}


def alert_summary(raw):
    """NWS active alerts for California (Radar's severe-weather feed): recorded, not modelled."""
    data = json.loads(raw)
    feats = data.get("features", [])
    sev = [f.get("properties", {}).get("severity") for f in feats]
    return {"alerts": len(feats), "severe_or_extreme": sum(s in ("Severe", "Extreme") for s in sev)}


def features(t, weather):
    """Feature vector at UTC instant t (a 5-minute boundary), or None without weather for its hour."""
    local = t.astimezone(PT)
    minutes = local.hour * 60 + local.minute
    if minutes % 5 or t.second or t.microsecond:
        raise ValueError("not a 5-minute instant")
    w = weather.get(t.replace(minute=0, second=0, microsecond=0))
    if w is None:
        return None
    slot = minutes // 5
    x = [Fraction(1)]
    for k in (1, 2, 3):
        x += list(TABLE[(k * slot) % 288])
    x.append(Fraction(1 if local.weekday() >= 5 else 0))
    temp = w["temperature"]
    x += [max(temp - BASE_C, Fraction(0)), max(BASE_C - temp, Fraction(0)), w["precipitation"]]
    return x


def least_squares(X, y):
    """Exact normal-equation solution; a column with no pivot gets coefficient 0 and is reported."""
    n = len(X[0])
    A = [[Fraction(0)] * n for _ in range(n)]
    b = [Fraction(0)] * n
    for row, v in zip(X, y):
        for i, ri in enumerate(row):
            if ri:
                b[i] += ri * v
                Ai = A[i]
                for j in range(i, n):
                    if row[j]:
                        Ai[j] += ri * row[j]
    for i in range(n):
        for j in range(i):
            A[i][j] = A[j][i]
    M = [A[i] + [b[i]] for i in range(n)]
    pivots, r = [], 0
    for c in range(n):
        p = next((i for i in range(r, n) if M[i][c] != 0), None)
        if p is None:
            continue
        M[r], M[p] = M[p], M[r]
        pv = M[r][c]
        M[r] = [v / pv for v in M[r]]
        for i in range(n):
            if i != r and M[i][c] != 0:
                f = M[i][c]
                M[i] = [a - f * bb for a, bb in zip(M[i], M[r])]
        pivots.append(c)
        r += 1
    beta = [Fraction(0)] * n
    for i, c in enumerate(pivots):
        beta[c] = M[i][n]
    return beta, [FEATURES[c] for c in range(n) if c not in pivots]


def e4_samples(rows, now):
    """E4's input rule: the last 12 consecutive 5-minute samples, the newest within 15 minutes."""
    samples = sorted((k, v) for k, v in rows.items() if k <= now)[-12:]
    if len(samples) != 12 or now - samples[-1][0] > timedelta(minutes=15) or \
            any(b[0] - a[0] != FIVE for a, b in zip(samples, samples[1:])):
        raise ValueError("missing or stale consecutive samples")
    return samples


def temporal_linear(samples, end):
    ys = [v for _, v in samples]
    mean = sum(ys) / 12
    slope = sum((i - Fraction(11, 2)) * (v - mean) for i, v in enumerate(ys)) / 143
    ahead = Fraction(int((end - samples[-1][0]).total_seconds()), 300)
    return mean + slope * (Fraction(11, 2) + ahead)


def trailing_run(rows, now):
    """The longest run of consecutive 5-minute samples ending at the newest sample at or before now."""
    keys = sorted(k for k in rows if k <= now)
    run = [keys[-1]]
    for k in reversed(keys[:-1]):
        if run[-1] - k != FIVE:
            break
        run.append(k)
    run.reverse()
    return [rows[k] for k in run], run[-1]


def e47_memory(values, steps):
    """125-lag companion, ridge α = 1 without intercept on training-normalized values, iterated steps."""
    import numpy as np
    v = np.array([float(x) for x in values])
    mu, sd = v.mean(), v.std()
    z = (v - mu) / sd
    X = np.array([z[i - LAGS:i][::-1] for i in range(LAGS, len(z))])
    Y = z[LAGS:]
    w = np.linalg.solve(X.T @ X + np.eye(LAGS), X.T @ Y)
    F = np.zeros((LAGS, LAGS))
    F[0] = w
    F[1:, :-1] = np.eye(LAGS - 1)
    x = z[-LAGS:][::-1].copy()
    for _ in range(steps):
        x = F @ x
    return float(x[0] * sd + mu)


def frac_text(f):
    return f"{f.numerator}/{f.denominator}"


def mw(f, places=3):
    """Decimal text of an exact fraction, rounded half-even to `places`."""
    q = round(f * 10 ** places)
    sign = "-" if q < 0 else ""
    q = abs(q)
    return f"{sign}{q // 10 ** places}.{q % 10 ** places:0{places}d}"


def forecast(caiso_files, weather_raw, now, end):
    """Every prediction for target `end` from frozen inputs. caiso_files: [(local day, raw bytes)]."""
    rows = {}
    for day, raw in caiso_files:
        rows.update(caiso_rows(raw, day))
    weather = weather_hours(weather_raw)
    samples = e4_samples(rows, now)
    X, y, used = [], [], []
    for t in sorted(k for k in rows if k <= now):
        x = features(t, weather)
        if x is not None:
            X.append(x)
            y.append(rows[t])
            used.append(t)
    if len(X) < 2 * 288:
        raise ValueError("fewer than two days of samples with weather")
    beta, dropped = least_squares(X, y)
    x_end = features(end, weather)
    if x_end is None:
        raise ValueError("no weather forecast for the target hour")
    candidate = sum(b * x for b, x in zip(beta, x_end))
    out = {
        "training": {"rows": len(X), "first": used[0].isoformat(), "last": used[-1].isoformat(), "dropped": dropped},
        "coefficients": {name: frac_text(b) for name, b in zip(FEATURES, beta)},
        "target_features": {name: frac_text(x) for name, x in zip(FEATURES, x_end)},
        "candidate": frac_text(candidate),
        "temporal_linear": frac_text(temporal_linear(samples, end)),
        "persistence": frac_text(samples[-1][1]),
        "samples": [[t.isoformat(), frac_text(v)] for t, v in samples],
    }
    series, last = trailing_run(rows, now)
    steps = int((end - last).total_seconds()) // 300
    if len(series) >= 4 * LAGS and (end - last) % FIVE == timedelta(0):
        out["e47_memory"] = repr(e47_memory(series[-2016:], steps))
        out["e47_memory_inputs"] = {"samples": min(len(series), 2016), "last": last.isoformat(), "steps": steps}
    else:
        out["e47_memory"] = None
        out["e47_memory_inputs"] = {"samples": len(series), "reason": "fewer than 500 consecutive samples"}
    return out
