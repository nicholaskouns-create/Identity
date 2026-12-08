"""Certified rational cosines and sines of 2π·j/288, the 288 five-minute slots of a day.

π is enclosed by Euler's nested brackets Lₙ < π < Uₙ = Lₙ + 4tₙ₊₁ (Time engine/rational-pi.js;
Lean and Coq proofs of the rational half in E47-Kartekeya
website/interfaces/city-edge/brouncker/advantage/QuinaryPi.{lean,v}). Each value is evaluated in
fixed-point interval arithmetic with outward rounding, then rounded to a multiple of 10⁻¹²; the
certified error of every table entry is below 10⁻¹². The table is deterministic, so an auditor
recomputes the same fractions bit for bit.
"""
from fractions import Fraction
from functools import lru_cache

DEPTH = 140                 # Uₙ − Lₙ < 2^(1−n): below 10⁻⁴¹
SCALE = 10 ** 45            # fixed-point scale for the interval evaluation
GRID = 10 ** 12             # features are multiples of 10⁻¹²
SLOTS = 288


@lru_cache(maxsize=None)
def pi_bracket(n=DEPTH):
    t, lower = Fraction(1), Fraction(2)
    for k in range(1, n + 1):
        t *= Fraction(k, 2 * k + 1)
        lower += 2 * t
    return lower, lower + 4 * t * Fraction(n + 1, 2 * n + 3)


def _enclose(x, odd):
    """Integers (lo, hi) with lo ≤ f(x/SCALE)·SCALE ≤ hi, f = sin if odd else cos, 0 ≤ x/SCALE ≤ 0.8.

    Taylor terms alternate and decrease in magnitude on this range; each term is bounded below by
    floor and above by ceil, and the omitted tail is smaller than the last term bound, which the
    loop drives to at most one unit."""
    x2, d0 = x * x, SCALE * SCALE
    t_lo = t_hi = x if odd else SCALE
    lo = hi = t_lo
    k, sign = 0, 1
    while t_hi > 1:
        k += 1
        sign = -sign
        d = d0 * (2 * k - 1 + odd) * (2 * k + odd)
        t_lo = t_lo * x2 // d
        t_hi = -(-t_hi * x2 // d)
        if sign > 0:
            lo, hi = lo + t_lo, hi + t_hi
        else:
            lo, hi = lo - t_hi, hi - t_lo
    return lo - 2, hi + 2


def _floor(fr):
    return fr.numerator // fr.denominator


def _ceil(fr):
    return -(-fr.numerator // fr.denominator)


def _round(lo, hi):
    """Nearest multiple of 10⁻¹² to the midpoint of [lo, hi]/SCALE, as an exact fraction."""
    if hi - lo > SCALE // 10 ** 30:
        raise ArithmeticError("enclosure too wide")
    mid = Fraction(lo + hi, 2 * SCALE)
    return Fraction(round(mid * GRID), GRID)


@lru_cache(maxsize=None)
def cos_sin(j):
    """(cos 2πj/288, sin 2πj/288) as exact fractions within 10⁻¹² of the true values."""
    j %= SLOTS
    quadrant, s = divmod(j, SLOTS // 4)
    swap = s > SLOTS // 8
    if swap:
        s = SLOTS // 4 - s
    lower, upper = pi_bracket()
    a_lo, a_hi = _floor(lower * s * SCALE / (SLOTS // 2)), _ceil(upper * s * SCALE / (SLOTS // 2))
    c_lo, _ = _enclose(a_hi, 0)          # cos decreases on [0, π/4]
    _, c_hi = _enclose(a_lo, 0)
    s_lo, _ = _enclose(a_lo, 1)          # sin increases on [0, π/4]
    _, s_hi = _enclose(a_hi, 1)
    c, s_ = _round(c_lo, c_hi), _round(s_lo, s_hi)
    if swap:
        c, s_ = s_, c
    for _ in range(quadrant):
        c, s_ = -s_, c
    return c, s_


TABLE = tuple(cos_sin(j) for j in range(SLOTS))
