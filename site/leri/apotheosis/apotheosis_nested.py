from collections import Counter
from itertools import product, combinations_with_replacement
from fractions import Fraction as F

def spins(weights):
    c = Counter(map(sum, weights))
    return [c[j]-c[j+1] for j in range(7)]

joint = Counter()
for j,(f,s) in enumerate(zip(spins(product(range(-2,3),repeat=3)),
                             spins(combinations_with_replacement(range(-2,3),3)))):
    a=((j*(j+1)-6)*(j*(j+1)-30))**2
    if s: joint[a,a]+=(2*j+1)*s
    if f>s: joint[a,a+11664]+=(2*j+1)*(f-s)
A,B=Counter(),Counter()
for (a,b),m in joint.items():
    A[a]+=m; B[b]+=m
assert sorted(A.items())==[(0,47),(11664,28),(12544,9),(19600,27),(32400,1),(186624,13)]
assert sorted(B.items())==[(0,5),(11664,49),(19600,9),(23328,21),(24208,9),(31264,18),(32400,1),(186624,13)]
rho=F(15,17)
for name,S in [('A',A),('B',B)]:
    pos=[k for k in S if k]
    assert (min(pos),max(pos))==(11664,186624)
    assert max(abs(1-F(k,99144)) for k in pos)==rho
sectors=[[(a,b,m) for (a,b),m in joint.items() if b==0],
         [(a,b,m) for (a,b),m in joint.items() if a==0 and b>0],
         [(a,b,m) for (a,b),m in joint.items() if a>0]]
for sector,dim,rate in zip(sectors,[5,42,78],[F(1),rho,rho*rho]):
    assert sum(m for a,b,m in sector)==dim
    vals=[(1-F(a,99144))*(1-F(b,99144)) for a,b,m in sector]
    assert max(map(abs,vals))==rate
    print('dimension',dim,'sharp rate',rate)
    for n in range(221):
        assert sum(m*v**(2*n) for (_,_,m),v in zip(sector,vals))<=dim*rate**(2*n)
print('663 exact sector checkpoints passed')
