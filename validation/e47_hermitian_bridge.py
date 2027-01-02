"""Exact integer checks and numerical Hermitian replay. Requires numpy.
The deliberately wrong metric is retained as a regression witness.
"""
import numpy as np
from fractions import Fraction as F
I=np.eye(5,dtype=object); Z=np.diag(np.arange(-2,3,dtype=object)); U=np.zeros((5,5),dtype=object)
for j,m in enumerate(range(-2,2)): U[j+1,j]=2-m
D=np.zeros((5,5),dtype=object)
for j,m in enumerate(range(-1,3),1): D[j-1,j]=2+m
W0=np.diag([1,4,6,4,1]).astype(object); W5=np.diag([12,3,2,3,12]).astype(object)
assert not np.array_equal(W0@U,D.T@W0)
assert np.array_equal(W5@U,D.T@W5)
assert np.array_equal(U@D-D@U,2*Z)
assert np.array_equal(2*Z@Z+U@D+D@U,12*I)
kron=lambda a,b,c:np.kron(np.kron(a,b),c)
lift=lambda a:kron(a,I,I)+kron(I,a,I)+kron(I,I,a)
z,u,d=map(lift,(Z,U,D)); W=kron(W5,W5,W5); E=np.eye(125,dtype=object)
assert np.array_equal(u@d-d@u,2*z)
C2=2*z@z+u@d+d@u; assert all(v%2==0 for v in C2.flat); C=C2//2
assert np.array_equal(W@C,C.T@W)
assert all(np.array_equal(C@g,g@C) for g in (z,u,d))
roots=[0,2,6,12,20,30,42]
def poly(rs):
 p=E.copy()
 for r in rs:p=p@(C-r*E)
 return p
assert not np.any(poly(roots))
mult=[F(sum(poly([s for s in roots if s!=r]).diagonal()),int(np.prod([r-s for s in roots if s!=r],dtype=object))) for r in roots]
assert mult==[1,9,25,28,27,22,13]
N=poly([0,2,12,20,31,42]); den=1814400; K=(C-6*E)@(C-30*E); G=99144*E-K@K
assert np.array_equal(N@N,den*N) and not np.any(K@N) and sum(N.diagonal())==47*den
assert np.array_equal(G@N,99144*N)
v=E[:,-1]; assert np.array_equal(G@v,-87480*v) and not np.any(N@v)
S=np.sqrt(np.array(W.diagonal(),float)); g=np.array(G,float)/99144*S[:,None]/S[None,:]; p=np.array(N,float)/den*S[:,None]/S[None,:]
print('wrong metric rejected; corrected metric accepted; multiplicities',mult)
print('Hermitian residual',np.max(abs(g-g.T)),'norm',np.linalg.norm(g-p,2),'72-step',np.linalg.norm(np.linalg.matrix_power(g,72)-p,2),'target',float(F(15,17)**72))
