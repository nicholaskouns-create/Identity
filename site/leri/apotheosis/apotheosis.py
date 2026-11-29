import numpy as np
from itertools import permutations
j=2;m=np.arange(-2,3);z=np.diag(m);p=np.diag(np.sqrt(6-m[:-1]*(m[:-1]+1)),-1);I=np.eye(5);eye=np.eye(125)
def total(a):return np.kron(np.kron(a,I),I)+np.kron(np.kron(I,a),I)+np.kron(np.kron(I,I),a)
Z=total(z);J=total(p);C=Z@Z+(J@J.T+J.T@J)/2
K=(C-6*eye)@(C-30*eye);A=K@K
S=sum(eye.reshape(5,5,5,125).transpose(*s,3).reshape(125,125) for s in permutations(range(3)))/6
w,v=np.linalg.eigh(C);P=v[:,np.isclose(w,6)|np.isclose(w,30)];P=P@P.T;P5=S@P
B=A+11664*(eye-S)
rng=np.random.default_rng(47);x=rng.normal(size=125);x/=np.linalg.norm(x)
for name,H,Q,rank in [('E47',A,P,47),('E5',B,P5,5)]:
 w,v=np.linalg.eigh(H);nz=w[w>1];lo,hi=nz.min(),nz.max();eps=2/(lo+hi);r=(hi-lo)/(hi+lo);T=eye-eps*H
 d,V=np.linalg.eigh(eye-T@T);D=(V*np.sqrt(np.maximum(d,0)))@V.T;U=np.block([[T,D],[D,-T]])
 y=np.linalg.matrix_power(T,220)@x
 checks={'rank':abs(np.trace(Q)-rank)<1e-8,'projector':np.linalg.norm(Q@Q-Q)<1e-8,'kernel':np.linalg.norm(H@Q)<1e-7,'unitary':np.linalg.norm(U.T@U-np.eye(250))<1e-8,'convergence':np.linalg.norm(y-Q@x)<1e-10,'born_probability':abs(y@y-x@Q@x)<1e-10}
 print(name,'gap',lo,'max',hi,'epsilon',eps,'rate',r,'residual',np.linalg.norm(y-Q@x),'unitary error',np.linalg.norm(U.T@U-np.eye(250)),checks);assert all(checks.values())
