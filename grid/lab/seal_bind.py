"""E0–E4 baseline. Synthetic commitment only; no external timestamp or physical forecast.
Dependencies: numpy scipy sympy. Grid: unweighted IEEE14 topology; Hodge: graph 1-complex.
Executed baseline: quantum/grid/Hodge nullities 47/1/7; Bind fails.
Quantum reflection unitarity residual 5.3973e-13. E4 not run.
"""
import numpy as np
import hashlib,json
from scipy.linalg import eigh
from sympy import symbols, expand
x=symbols('x'); K=(x-6)*(x-30)
assert expand(K)==x*x-36*x+180
m={'kind':'synthetic','forecast':25,'tolerance':1,'nonce':'test-vector'}
encode=lambda v:json.dumps(v,sort_keys=True,separators=(',',':')).encode()
h=hashlib.sha256(encode(m)).hexdigest()
assert h==hashlib.sha256(encode(m)).hexdigest()
assert h!=hashlib.sha256(encode(dict(m,forecast=26))).hexdigest()
j=2; z=np.diag(np.arange(-j,j+1)); p=np.zeros((5,5))
for i,k in enumerate(range(-j,j)): p[i+1,i]=np.sqrt(j*(j+1)-k*(k+1))
I=np.eye(5); lift=lambda a,k:np.kron(np.kron(a if k==0 else I,a if k==1 else I),a if k==2 else I)
J=[sum(lift(a,k) for k in range(3)) for a in [(p+p.T)/2,(p-p.T)/(2j),z]]
C=sum(a@a for a in J); B=(C-6*np.eye(125))@(C-30*np.eye(125)); B=B@B
edges=[(0,1),(0,4),(1,2),(1,3),(1,4),(2,3),(3,4),(3,6),(3,8),(4,5),(5,10),(5,11),(5,12),(6,7),(6,8),(8,9),(8,13),(9,10),(11,12),(12,13)]
D=np.zeros((14,len(edges)))
for k,(a,b) in enumerate(edges): D[a,k]=-1; D[b,k]=1
ops={'quantum':B,'grid':D@D.T,'hodge_graph_1':D.T@D}
spaces={}
for name,A in ops.items():
 w,V=eigh(A); mask=abs(w)<1e-7; U=V[:,mask]; spaces[name]=U
 g=w[~mask][0]; L=w[-1]; rho=(L-g)/(L+g); T=np.eye(len(A))-2*A/(L+g); P=U@U.conj().T
 err=np.linalg.norm(np.linalg.matrix_power(T,220)-P,2)
 print(name,'dimension',len(A),'kernel',U.shape[1],'gap',g,'rho',rho,'error220',err)
 assert np.linalg.norm(A@U)<1e-7 and abs(err-rho**220)<1e-8
P=spaces['quantum']@spaces['quantum'].conj().T; Q=np.zeros((128,128),complex); Q[:125,:125]=P
R=2*Q-np.eye(128); residual=np.linalg.norm(R.conj().T@R-np.eye(128),2); assert residual<1e-10
print('7-qubit reflection unitarity residual',residual)
print('Bind dimensions', [u.shape[1] for u in spaces.values()]); print('Bind 47 across domains: FAIL; E4: NOT RUN; SHA256',h)
