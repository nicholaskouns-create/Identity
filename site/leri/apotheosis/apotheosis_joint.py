from collections import Counter
from itertools import product, combinations_with_replacement
from fractions import Fraction

# Weight census in the tensor and symmetric tensor carriers.
def spins(weights):
    c = Counter(map(sum, weights))
    return [c[j]-c[j+1] for j in range(7)]
full = spins(product(range(-2,3), repeat=3))
sym = spins(combinations_with_replacement(range(-2,3),3))
A, B = Counter(), Counter()
for j,(f,s) in enumerate(zip(full,sym)):
    d=2*j+1
    a=((j*(j+1)-6)*(j*(j+1)-30))**2
    A[a]+=d*f
    if s: B[a]+=d*s
    if f>s: B[a+11664]+=d*(f-s)
assert sum(A.values())==sum(B.values())==125
assert A[0]==47 and B[0]==5
for name,c in [('A',A),('B',B)]:
    positive=sorted(k for k in c if k>0)
    lo,hi=positive[0],positive[-1]
    assert (lo,hi)==(11664,186624)
    step=Fraction(2,lo+hi)
    rate=max(abs(1-step*k) for k in positive)
    assert rate==Fraction(15,17)
    print(name, sorted(c.items()), 'step',step,'rate',rate,'positive sectors',len(positive))
print('full spin copies',full,'symmetric spin copies',sym)
