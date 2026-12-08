"""Recompute E47 occupancy exactly, then independently simulate ququint preparation and phase amplification.
Requires sympy and numpy. Run python validate.py.
"""
import json
from itertools import product
import sympy as s
import numpy as np

I=s.eye(5); E=s.zeros(5); M=s.diag(-2,-1,0,1,2)
for a in range(4): E[a+1,a]=4-a
D=s.diag(24,6,4,6,24); F=D.inv()*E.T*D
J=lambda a:s.kronecker_product(a,I,I)+s.kronecker_product(I,a,I)+s.kronecker_product(I,I,a)
e,f,m=map(J,[E,F,M]); C=m*m+m+f*e
I125=s.eye(125); P=C
for k in (2,12,20,31,42): P=P*(C-k*I125)
P=P/1814400; W=s.kronecker_product(D,D,D)
assert P*P==P and s.trace(P)==47 and W*P==P.T*W
assert (C-6*I125)*(C-30*I125)*P==s.zeros(125)
S=[(x,y,(x+y)%5) for x,y in product(range(5),repeat=2)]
idx=lambda a:25*a[0]+5*a[1]+a[2]
blocks={}
for k in sorted(set(map(sum,S))):
    ids=[idx(a) for a in S if sum(a)==k]
    b=s.simplify(sum(P[i,j]*s.sqrt(W[i,i]/W[j,j]) for i in ids for j in ids))
    blocks[k]=(len(ids),b)
p=s.simplify(sum(b for _,b in blocks.values())/25)
assert p==(s.Rational(953,2625)+2*s.sqrt(6)/125)
# Independent orthonormal representation and actual circuit gate sequence.
I=np.eye(5); E=np.diag(np.sqrt([4,6,6,4]),-1); M=np.diag(np.arange(5)-2)
J=lambda a:np.kron(np.kron(a,I),I)+np.kron(np.kron(I,a),I)+np.kron(np.kron(I,I),a)
e,m=J(E),J(M); C=m@m+m+e.T@e
v,V=np.linalg.eigh(C); V=V[:,np.isclose(v,6)|np.isclose(v,30)]; P=V@V.T
F5=np.exp(2j*np.pi*np.outer(np.arange(5),np.arange(5))/5)/np.sqrt(5)
initial=np.zeros(125,complex); initial[0]=1
state=np.kron(np.kron(F5,F5),I)@initial
for control in (0,1):
    out=np.zeros_like(state)
    for a in product(range(5),repeat=3):
        b=list(a); b[2]=(b[2]+b[control])%5
        out[idx(b)]=state[idx(a)]
    state=out
pn=float(np.vdot(state,P@state).real); phi=2*np.arcsin(1/(2*np.sqrt(pn))); z=np.exp(1j*phi)
w=state+(z-1)*(P@state); w=w+(z-1)*state*np.vdot(state,w)
res=float(np.linalg.norm(w-P@w)); final=float(np.linalg.norm(P@w)**2)
assert abs(pn-float(p))<1e-12 and res<1e-12 and abs(final-1)<1e-12
print(json.dumps({"exact":str(p),"blocks":{k:[n,str(b)] for k,(n,b) in blocks.items()},"rank":int(V.shape[1]),"p":pn,"phi":float(phi),"complement_norm":res,"final_occupancy":final},indent=2))
