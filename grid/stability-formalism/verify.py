from collections import Counter
from fractions import Fraction as F
m=Counter(j for l in range(5) for j in range(abs(l-2),l+3))
rows=[(j,j*(j+1),m[j]*(2*j+1),((j*(j+1)-6)*(j*(j+1)-30))**2) for j in range(7)]
a,b=min(r[3] for r in rows if r[3]),max(r[3] for r in rows)
eps=F(2,a+b)
q=max(abs(1-eps*r[3]) for r in rows if r[3])
assert sum(r[2] for r in rows)==125
assert sum(r[2] for r in rows if not r[3])==47
assert (a,b,eps,q)==(11664,186624,F(1,99144),F(15,17))
print(rows,eps,q,[(n,float(q**n)) for n in (55,110,165,220)])
