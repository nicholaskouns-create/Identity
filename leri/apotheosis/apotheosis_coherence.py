from collections import Counter
from itertools import product, combinations_with_replacement
from fractions import Fraction as F

def spins(weights):
    c = Counter(map(sum, weights))
    return [c[j]-c[j+1] for j in range(7)]

A, B = Counter(), Counter()
for j,(f,s) in enumerate(zip(spins(product(range(-2,3), repeat=3)), spins(combinations_with_replacement(range(-2,3),3)))):
    d=2*j+1
    a=((j*(j+1)-6)*(j*(j+1)-30))**2
    A[a]+=d*f
    if s: B[a]+=d*s
    if f>s: B[a+11664]+=d*(f-s)
assert sorted(B.items()) == [(0,5),(11664,49),(19600,9),(23328,21),(24208,9),(31264,18),(32400,1),(186624,13)]
for name,c in [('A',A),('B',B)]:
    positive=sorted(k for k in c if k>0)
    assert sum(c.values())==125 and (positive[0],positive[-1])==(11664,186624)
    assert c[0]==(47 if name=='A' else 5)
    rho=F(15,17)
    assert max(abs(1-F(k,99144)) for k in positive)==rho
    # Equal squared amplitude per carrier eigenvector; exact Born weights.
    p=F(c[0],125)
    previous=p
    for n in range(221):
        q=sum(F(c[k],125)*(1-F(k,99144))**(2*n) for k in positive)
        coherence=p/(p+q)
        assert previous<=coherence<=1
        assert coherence>=1/(1+(1-p)/p*rho**(2*n))
        previous=coherence
        if n in (0,10,50,220):
            print(name,n,'coherence',format(float(coherence),'.12g'),'incoherence',format(float(1-coherence),'.8e'))
    print(name,'PASS: 221 exact monotonicity and envelope checks')
