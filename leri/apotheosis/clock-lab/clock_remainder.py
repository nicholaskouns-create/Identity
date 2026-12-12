"""Exact joint census and certified intrinsic-clock remainder regression.
Run: python clock_remainder.py (NumPy required).
The geometric tail bound is analytic; computed sums use binary64.
"""
from collections import Counter
from fractions import Fraction as F
from itertools import product, combinations_with_replacement
import numpy as np

RHO = F(15, 17)

def spins(seq):
    c = Counter(map(sum, seq))
    return [c[j] - c[j+1] for j in range(7)]

def census():
    A, B, Q = Counter(), Counter(), Counter()
    for j, (f, s) in enumerate(zip(spins(product(range(-2, 3), repeat=3)),
                                    spins(combinations_with_replacement(range(-2, 3), 3)))):
        a = ((j*(j+1)-6)*(j*(j+1)-30))**2
        for b, m in [(a, s*(2*j+1)), (a+11664, (f-s)*(2*j+1))]:
            if m:
                A[a] += m
                B[b] += m
                if a:
                    Q[(1-F(a, 99144))*(1-F(b, 99144))] += m
    return A, B, Q

def remainder_interval(mu, amplitude, n, terms=400):
    """Return finite-sum lower bound, geometric upper bound, and step.
    Bounds are exact in real arithmetic; binary64 evaluation is not directed rounding.
    """
    mu, amplitude = np.asarray(mu, float), np.asarray(amplitude, float)
    z = amplitude * mu**n
    ell = np.linalg.norm((1-mu)*z)
    k = np.arange(terms)[:, None]
    finite = float(np.linalg.norm((1-mu)*z*mu**k, axis=1).sum())
    omitted = float(np.sum(z*mu**terms))
    lower = max(finite, float(np.linalg.norm(z)), ell/(1-min(mu)))
    upper = min(finite+omitted, float(z.sum()), ell/(1-max(mu)))
    return lower, upper, ell, omitted

def main():
    A, B, Q = census()
    assert sorted(A.items()) == [(0,47),(11664,28),(12544,9),(19600,27),(32400,1),(186624,13)]
    assert sorted(B.items()) == [(0,5),(11664,49),(19600,9),(23328,21),(24208,9),(31264,18),(32400,1),(186624,13)]
    for H in (A, B):
        pos = [a for a in H if a]
        assert min(pos)==11664 and max(pos)==186624
        assert max(abs(1-F(a,99144)) for a in pos)==RHO
    assert len(Q)==6 and sum(Q.values())==78 and 0<min(Q)<max(Q)==RHO**2
    print('A:', sorted(A.items()), '\nB:', sorted(B.items()))
    print('Q gains:', [(str(g), Q[g]) for g in sorted(Q)])
    mu = np.array([float(g) for g in sorted(Q)])
    rng = np.random.default_rng(47)
    uniform = np.sqrt([Q[g]/78 for g in sorted(Q)])
    preps = [uniform, np.zeros(6), *np.eye(6)]
    preps += [v/np.linalg.norm(v) for v in rng.random((20,6))]
    count = 0
    for w in preps:
        for n in range(221):
            lo, hi, ell, rem = remainder_interval(mu, w, n)
            z = w*mu**n
            q = np.linalg.norm(z)
            tol = 2e-13*max(q, 1e-300)
            # Independent longer series, and analytic one-step envelope.
            reference = float(np.linalg.norm((1-mu)*z*mu**np.arange(800)[:,None], axis=1).sum())
            assert lo <= reference+tol and reference <= hi+tol
            assert q <= reference+tol and reference <= np.sqrt(6)*q+tol
            assert ell/(1-min(mu)) <= reference+tol
            assert reference <= ell/(1-max(mu))+tol
            assert hi-lo <= rem+2*tol
            if np.count_nonzero(w)==1:
                assert abs(reference-q)<=tol
            for delta in (1e-3,1e-6,1e-9,1e-12):
                if ell <= (1-max(mu))*delta:
                    assert reference <= delta+tol
            count += 1
    # Exact scalar-clock recurrence, built from the six rational squared gains.
    roots = [g*g for g in sorted(Q)]
    poly = [F(1)]
    for root in roots:
        nxt = [F(0)]*(len(poly)+1)
        for i,c in enumerate(poly):
            nxt[i] -= root*c
            nxt[i+1] += c
        poly = nxt
    y = [sum(F(Q[g],78)*(1-g)**2*g**(2*n) for g in sorted(Q)) for n in range(227)]
    for n in range(221):
        assert sum(poly[k]*y[n+k] for k in range(7))==0
    print('Exact recurrence checks: 221')
    print('Numerical remainder checkpoint groups:', count)
    for n in (0,10,50,100,220):
        lo,hi,ell,rem = remainder_interval(mu,uniform,n)
        print(f'n={n:3d} D~{lo:.16g} upper={hi:.16g} step={ell:.8g} omitted<={rem:.3g}')
    print('PASS')

if __name__ == '__main__':
    main()
