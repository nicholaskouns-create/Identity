from collections import Counter
from fractions import Fraction as F
from itertools import product, combinations_with_replacement
from math import sqrt, fsum, hypot
from random import Random

def spins(seq):
    c = Counter(map(sum, seq))
    return [c[j]-c[j+1] for j in range(7)]
outer = Counter()
for j,(f,s) in enumerate(zip(spins(product(range(-2,3),repeat=3)),spins(combinations_with_replacement(range(-2,3),3)))):
    a=((j*(j+1)-6)*(j*(j+1)-30))**2
    if a:
        for b,m in [(a,s*(2*j+1)),(a+11664,(f-s)*(2*j+1))]:
            if m: outer[(1-F(a,99144))*(1-F(b,99144))]+=m
rho=F(15,17)
assert len(outer)==6 and sum(outer.values())==78 and max(outer)==rho**2 and min(outer)>0
print('Exact outer gains:', sorted(outer.items()))
# Rational geometric telescoping, for every gain and 221 checkpoints.
exact=0
for s in [rho,*outer]:
    for n in range(221):
        assert (1-s**(n+1))-(1-s**n)==(1-s)*s**n
        exact+=1
print('Exact telescoping checks:',exact)
gains=[float(rho),*map(float,outer)]
rng=Random(47)
preps=[[sqrt(42/125),*[sqrt(m/125) for m in outer.values()]]]
preps.extend([[float(i==j) for i in range(7)] for j in range(7)])
preps.extend([[rng.random() for _ in range(7)] for _ in range(20)])
checks=0
for amplitudes in preps:
    for n in range(221):
        z=[a*s**n for a,s in zip(amplitudes,gains)]
        r=z[0]; q=hypot(*z[1:]); d1=fsum(z[1:]); e=hypot(r,q)
        steps=[[a*(1-s)*s**k for a,s in zip(z,gains)] for k in range(240)]
        d2=fsum(hypot(*v[1:]) for v in steps)
        d=fsum(hypot(*v) for v in steps)
        # Bound on omitted l1 tail plus binary64 rounding tolerance.
        err=fsum(a*s**240 for a,s in zip(z,gains))+1e-13*max(e,1e-300)
        assert q<=d2+err and d2<=d1+err and d1<=sqrt(6)*q+err
        assert e<=hypot(r,d2)+err and hypot(r,d2)<=d+err
        assert d<=r+d2+err and r+d1<=sqrt(7)*e+err
        p=.04; c=p/(p+e*e)
        assert p/(p+d*d)<=c+1e-13 and c<=p/(p+d*d/7)+1e-13
        checks+=1
print('Numerical checkpoint groups:',checks)
print('PASS')
