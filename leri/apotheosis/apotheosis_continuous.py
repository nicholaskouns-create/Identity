from collections import Counter
from itertools import product, combinations_with_replacement
from fractions import Fraction
import numpy as np
from scipy.integrate import quad

def spins(w):
    c=Counter(map(sum,w)); return [c[j]-c[j+1] for j in range(7)]
A,B=Counter(),Counter()
for j,(f,s) in enumerate(zip(spins(product(range(-2,3),repeat=3)),spins(combinations_with_replacement(range(-2,3),3)))):
    a=((j*(j+1)-6)*(j*(j+1)-30))**2; d=2*j+1
    A[a]+=d*f
    if s: B[a]+=d*s
    if f>s: B[a+11664]+=d*(f-s)
assert dict(A)=={0:47,11664:28,12544:9,19600:27,32400:1,186624:13}
assert dict(B)=={0:5,11664:49,19600:9,23328:21,24208:9,31264:18,32400:1,186624:13}
for name,S in [('A',A),('B',B)]:
    assert sum(S.values())==125 and min(k for k in S if k)==11664 and max(S)==186624
    assert max(abs(1-Fraction(k,99144)) for k in S if k)==Fraction(15,17)
    lam=np.array([k for k in sorted(S) for _ in range(S[k])]+[0]*3)/11664
    x=np.zeros(128); x[:125]=1/np.sqrt(125)
    r=np.linalg.norm(x[lam>0]); m=len(S)-1
    D,err=quad(lambda t: np.linalg.norm(lam*np.exp(-t*lam)*x),0,np.inf,epsabs=1e-12)
    assert r<=D<=np.sqrt(m)*r
    worst=0
    for t in [0,.01,.1,1,5,20]:
        g=np.exp(-t*lam); h=np.sqrt(1-g*g)
        U=np.block([[np.diag(g),-np.diag(h)],[np.diag(h),np.diag(g)]])
        y=U@np.r_[x,np.zeros(128)]
        residual=max(np.linalg.norm(U.T@U-np.eye(256)),np.linalg.norm(y[:128]-g*x))
        assert residual<1e-12 and abs(np.linalg.norm(y)-1)<1e-12
        worst=max(worst,residual)
    print(name,sorted(S.items()),r,D,D/r,err,worst)
