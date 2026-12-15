import itertools, json, math
from fractions import Fraction
import numpy as np
from sympy import Matrix, factorint, legendre_symbol
from sympy.matrices.normalforms import hermite_normal_form
from collections import Counter
from pathlib import Path
q=8380417; n=125
labels=list(itertools.product(range(5), repeat=3)); idx={d:i for i,d in enumerate(labels)}
C=np.zeros((n,n),dtype=np.int64); I=np.eye(n,dtype=np.int64)
for j,a in enumerate(labels):
    m=sum(a)-6; C[j,j]=m*m+m
    for r in range(3):
        if a[r]==4: continue
        b=list(a); c=4-b[r]; b[r]+=1
        for s in range(3):
            if not b[s]: continue
            d=b.copy(); f=d[s]; d[s]-=1; C[idx[tuple(d)],j]+=c*f
N=I.copy()
for r in [0,2,12,20,31,42]: N=N@(C-r*I)
weights=[math.prod(math.comb(4,d) for d in a) for a in labels]
A=np.zeros_like(C); B=np.zeros_like(C)
for i,j in zip(*np.nonzero(N)):
    w=weights[i]*weights[j]; t=math.isqrt(w); b=0
    if t*t!=w: t=math.isqrt(w//6); assert 6*t*t==w; b=1
    v=Fraction(int(N[i,j])*630*t,1814400*weights[i]); assert v.denominator==1
    (B if b else A)[i,j]=v.numerator
assert np.array_equal(A,A.T) and np.array_equal(B,B.T)
assert np.array_equal(A@A+6*(B@B),630*A) and np.array_equal(A@B+B@A,630*B)
assert np.trace(A)==630*47 and np.trace(B)==0
assert math.gcd(630,math.gcd(*map(int,A.flat),*map(int,B.flat)))==1
M=np.block([[A,6*B],[B,A]])
H=hermite_normal_form(Matrix(M.tolist())); assert H.shape==(250,94)
G=2*(H.T*Matrix.diag(*([1]*125+[6]*125))*H); det=int(G.det(method='domain-ge')); assert det>0
J=Matrix(np.block([[0*I,6*I],[I,0*I]]).tolist()); assert hermite_normal_form(H.row_join(J*H))==H
P=(N*pow(1814400,-1,q))%q; Q=(I-P)%q
assert np.array_equal(P@P%q,P) and np.array_equal(P@Q%q,0*I)
def pivots(T):
    T=T.copy()%q; h=0; cols=[]
    for j in range(T.shape[1]):
        rr=next((r for r in range(h,T.shape[0]) if T[r,j]),None)
        if rr is None:continue
        T[[h,rr]]=T[[rr,h]]; T[h]=T[h]*pow(int(T[h,j]),-1,q)%q
        for r in range(h+1,T.shape[0]): T[r]=(T[r]-T[r,j]*T[h])%q
        cols.append(j);h+=1
        if h==T.shape[0]:break
    return cols
V=P[:,pivots(P)]; W=Q[:,pivots(Q)]; assert V.shape==(125,47) and W.shape==(125,78)
assert len(pivots(np.column_stack((V,W))))==125
rng=np.random.default_rng(47)
for _ in range(64):
    m=rng.integers(q,size=47); r=rng.integers(q,size=47); z=rng.integers(q,size=78)
    c=(V@((m+r)%q)+W@z)%q
    assert np.array_equal(P@c%q,V@((m+r)%q)%q)
    assert np.array_equal((P@c-V@r)%q,V@m%q)
for m in itertools.product(range(7),repeat=2):
    ct=Counter(tuple((a+b)%7 for a,b in zip(m,r)) for r in itertools.product(range(7),repeat=2))
    assert len(ct)==49 and set(ct.values())=={1}
for _ in range(128):
    A0=rng.integers(q,size=(128,94)); s=rng.integers(q,size=94); e=rng.integers(-2,3,size=128); b=(A0@s+e)%q
    r=rng.integers(2,size=128); m=int(rng.integers(2)); u=A0.T@r%q; v=(b@r+m*(q//2))%q
    d=int((v-u@s)%q); dist=lambda x,y:min((x-y)%q,(y-x)%q)
    assert int(dist(d,q//2)<dist(d,0))==m
result=dict(projector={'denominator':630,'rank':47,'nonzero_entries':int(np.count_nonzero((A!=0)|(B!=0))), 'coefficient_rank':int(Matrix(np.vstack([A,B]).tolist()).rank())},module={'basis_shape':list(H.shape),'gram_det':str(det),'gram_det_factorization':{str(k):int(v) for k,v in factorint(det).items()},'basis_shortest_column_squared':min(map(int,G.diagonal())), 'q_legendre_6':int(legendre_symbol(6,q))},finite_field={'q':q,'ranks':[47,78],'protected_pad_entropy_bits':47*math.log2(q),'complement_pad_entropy_bits':78*math.log2(q),'full_pad_entropy_bits':125*math.log2(q)},checks={'full_carrier_otp':64,'toy_exact_otp':2401,'toy_lwe_correctness':128})
HH=np.array(H.tolist(),dtype=np.int64)
assert (3579830**2-6)%q==0 and (4800587**2-6)%q==0
result['split_ranks']=[len(pivots(HH)),len(pivots(HH[:125]+3579830*HH[125:])),len(pivots(HH[:125]+4800587*HH[125:]))]
assert result['split_ranks']==[94,47,47]
root=Path(__file__).parent
(root/'results.json').write_text(json.dumps(result,indent=2)+'\n')
(root/'basis.json').write_text(json.dumps({'coefficient_basis':H.tolist(),'gram':G.tolist()},default=int,separators=(',',':'))+'\n')
print(json.dumps(result,indent=2))
