"""Numerical companion to formal/etns: the ETNS operators on the actual 125-dimensional carrier.

Builds C, K = (C - 6I)(C - 30I), P_E and H = I - P_E from the spin-2 matrices and checks
the statements of ETNSFinite.lean / ETNSOperators.lean numerically, plus the two facts
the Lean files do not prove: convergence of (I - eps K^2)^n to P_E on the carrier, and
the per-weight bound on recovering E47 from observed coordinates.

Run: python3 formal/etns/etns_numeric_check.py   (needs numpy)
"""
from fractions import Fraction
from itertools import product

import numpy as np

# spin-2 operators on one factor (basis m = 2, 1, 0, -1, -2), totals on V2^(x)3
m = np.arange(2, -3, -1).astype(float)
Jz = np.diag(m)
Jp = np.zeros((5, 5))
for k in range(1, 5):
    Jp[k - 1, k] = np.sqrt(6 - m[k] * (m[k] + 1))
Jm = Jp.T
I5 = np.eye(5)
def total(A):
    return np.kron(np.kron(A, I5), I5) + np.kron(np.kron(I5, A), I5) + np.kron(np.kron(I5, I5), A)
Z, Up, Dn = total(Jz), total(Jp), total(Jm)
C = Z @ Z + 0.5 * (Up @ Dn + Dn @ Up)
I = np.eye(125)
K = (C - 6 * I) @ (C - 30 * I)

w, U = np.linalg.eigh(C)
sel = np.isin(np.round(w), [6, 30])
P = U[:, sel] @ U[:, sel].T
H = I - P

vals, counts = np.unique(np.round(np.linalg.eigvalsh(K)).astype(int), return_counts=True)
assert dict(zip(vals.tolist(), counts.tolist())) == {-140: 27, -108: 28, 0: 47, 112: 9, 180: 1, 432: 13}
assert round(np.trace(P)) == 47 and round(np.trace(H)) == 78
assert np.abs(K @ P).max() < 1e-9 and np.abs(P @ P - P).max() < 1e-12
print("spectrum of K, rank P = 47, rank H = 78, KP = 0: ok")

A = K @ K
lam = np.linalg.eigvalsh(A)
nz = lam[lam > 1e-6]
assert round(nz.min()) == 11664 and round(nz.max()) == 186624
assert Fraction(2, 186624) == Fraction(1, 93312) and Fraction(2, 11664 + 186624) == Fraction(1, 99144)
eps = 1 / 99144
x0 = np.random.default_rng(1).normal(size=125)
x = x0.copy()
for _ in range(400):
    x = x - eps * (A @ x)
assert np.linalg.norm(x - P @ x0) < 1e-10
assert abs(max(abs(1 - eps * v) for v in nz) - 15 / 17) < 1e-12
print("(I - eps* K^2)^n x0 -> P x0, worst ratio 15/17: ok")

rng = np.random.default_rng(7)
X = rng.normal(size=(125, 125)) + 1j * rng.normal(size=(125, 125))
rho = X @ X.conj().T
rho /= np.trace(rho).real
alpha = 0.3
def recover(r):
    return P @ r @ P + (1 - alpha) * H @ r @ H + alpha * np.trace(H @ r) * P / 47
L0 = np.trace(H @ rho).real
r = rho.copy()
for step in range(1, 6):
    r = recover(r)
    assert abs(np.trace(r).real - 1) < 1e-12
    assert np.linalg.eigvalsh(r).min() > -1e-12
    assert abs(np.trace(H @ r).real - (1 - alpha) ** step * L0) < 1e-12
print("recovery channel: trace 1, positive, leakage (1 - alpha)^n: ok")

assert abs(0.5 * nz.min() - 5832) < 1e-6
print("slowest cross-block dephasing rate 5832 (per unit gamma): ok")

# E47 by total weight, computed from P (not from the multiplicity formula)
weights = np.array([2 - a + 2 - b + 2 - c for a, b, c in product(range(5), repeat=3)])
d = {}
for M in range(-6, 7):
    idx = np.where(weights == M)[0]
    d[M] = int(np.linalg.matrix_rank(P[np.ix_(idx, idx)], tol=1e-8))
assert [d[M] for M in range(-6, 7)] == [0, 2, 2, 2, 7, 7, 7, 7, 7, 2, 2, 2, 0]
print("E47 dimension by weight (0,2,2,2,7,7,7,7,7,2,2,2,0): ok")

# Recovering E47 from observed coordinates: rank(Pi P) <= sum_M min(observed_M, d_M)
strict = 0
for trial in range(200):
    keep = int(rng.integers(40, 126))
    idx = rng.choice(125, keep, replace=False)
    Pi = np.zeros((125, 125))
    Pi[idx, idx] = 1
    rank = np.linalg.matrix_rank(Pi @ P, tol=1e-8)
    bound = sum(min(int((weights[idx] == M).sum()), d[M]) for M in range(-6, 7))
    assert rank <= bound
    strict += rank < bound
print(f"rank(Pi P) <= per-weight bound in 200 random masks: ok ({strict} strictly below)")
