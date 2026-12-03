import json, numpy as np
from fractions import Fraction as F
from pathlib import Path
rho=F(15,17); delta=F(1,100)
# exact two-mode witness in the rational rotating basis
I=((F(1),F(0)),(F(0),F(1))); U=((F(3,5),F(-4,5)),(F(4,5),F(3,5))); P=((F(1),F(0)),(F(0),F(0))); G=((F(1),F(0)),(F(0),rho))
def mul(a,b): return tuple(tuple(sum(a[i][k]*b[k][j] for k in range(2)) for j in range(2)) for i in range(2))
def tr(a): return tuple(zip(*a))
def pow2(a,n):
    b=I
    for _ in range(n): b=mul(a,b)
    return b
assert mul(tr(U),U)==I
for n in range(1,41):
    a=pow2(U,n-1); b=pow2(U,n); t=mul(mul(b,G),tr(a)); pn=mul(mul(a,P),tr(a)); pn1=mul(mul(b,P),tr(b)); assert mul(t,pn)==mul(pn1,t)
    assert mul(pn,pn)==pn
# exact geometric envelope
b=F(0)
for n in range(1,221):
    b=rho*b+delta
    assert b==delta*(1-rho**n)/(1-rho)
# concrete spin-2 carrier
m=np.arange(-2,3,dtype=float); plus=np.diag(np.sqrt(6-m[:-1]*(m[:-1]+1)),-1); jx=(plus+plus.T)/2; jy=(plus-plus.T)/(2j); jz=np.diag(m); i5=np.eye(5)
def total(j): return np.kron(np.kron(j,i5),i5)+np.kron(np.kron(i5,j),i5)+np.kron(np.kron(i5,i5),j)
C=sum(total(j)@total(j) for j in (jx,jy,jz)); lam,V=np.linalg.eigh(C); c=np.rint(lam).astype(int); k=(c-6)*(c-30); mask=k==0; assert mask.sum()==47
D=1-k*k/99144; G=np.diag(D); P=np.diag(mask.astype(float)); p=np.flatnonzero(mask); q=np.flatnonzero(~mask)[:47]
# independent time-dependent frames in Casimir eigenbasis
rng=np.random.default_rng(47); theta=rng.uniform(-1,1,221); theta[0]=0
def frame(t):
    u=np.eye(125); u[p,p]=np.cos(t); u[q,q]=np.cos(t); u[p,q]=-np.sin(t); u[q,p]=np.sin(t); return u
U0=frame(theta[0]); A=np.eye(125); max_inter=0.; max_transport=0.; max_norm=0.; max_leak=0.; x=np.zeros(125); x[p[0]]=1; x0=x.copy();
for n in range(220):
    a=frame(theta[n]); b=frame(theta[n+1]); t=b@G@a.T; pn=a@P@a.T; pn1=b@P@b.T; A=t@A; x=t@x
    max_inter=max(max_inter,np.linalg.norm(t@pn-pn1@t,ord='fro')); max_transport=max(max_transport,np.linalg.norm(A-b@np.diag(D**(n+1))@U0.T,ord='fro')); max_norm=max(max_norm,abs(np.linalg.norm(x)-1)); max_leak=max(max_leak,np.linalg.norm((np.eye(125)-pn1)@x))
assert max(max_inter,max_transport,max_norm,max_leak)<1e-10
# 8-qubit unitary dilation, 3 padding states fixed at zero gain
D128=np.pad(D,(0,3)); d=np.diag(D128); s=np.diag(np.sqrt(np.maximum(0,1-D128**2))); W=np.block([[d,s],[s,-d]]); unitary=np.linalg.norm(W.T@W-np.eye(256),ord='fro'); state=np.pad(x0,(0,3)); quantum_error=0.; prob_error=0.;
for n in range(8):
    a=np.eye(128); a[:125,:125]=frame(theta[n]); b=np.eye(128); b[:125,:125]=frame(theta[n+1]); before=a.T@state; out=W@np.r_[before,np.zeros(128)]; post=b@out[:128]; prob=float(post@post); expected=b@d@a.T@state; quantum_error=max(quantum_error,np.linalg.norm(post-expected)); prob_error=max(prob_error,abs(prob-1)); state=post/np.sqrt(prob)
assert max(unitary,quantum_error,prob_error)<1e-10
# fixed-projector leakage under changing contractive disturbances
x=x0.copy(); leakage=0.; violation=0.; eps=float(delta); angle=2*np.arcsin(eps/2)
for n in range(220):
    t=frame(angle*np.sin(n+1))@G; x=t@x; e=np.linalg.norm((np.eye(125)-P)@x); bound=float(delta*(1-rho**(n+1))/(1-rho)); leakage=max(leakage,e); violation=max(violation,e-bound)
assert violation<1e-12
out={'schema':'E47-DYNAMIC-CONTINUITY-1','carrier':125,'rank':47,'rho':'15/17','radius':'1/17','exact_rational_steps':220,'exact_intertwining_steps':40,'dynamic_steps':220,'max_intertwining_frobenius':max_inter,'max_product_frobenius':max_transport,'max_norm_error':max_norm,'max_moving_leakage':max_leak,'quantum_qubits':8,'quantum_steps':8,'unitarity_frobenius':unitary,'postselection_block_error':quantum_error,'protected_success_probability_error':prob_error,'fixed_leakage_max':leakage,'fixed_bound':float(delta/(1-rho)),'max_bound_violation':violation,'status':'PASS'}
Path(__file__).with_name('results.json').write_text(json.dumps(out,indent=2)+'\n'); print(json.dumps(out,indent=2))
