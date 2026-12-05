"""Independent quantum dilation and exact SU(2) representation checks."""
import sys,json
from pathlib import Path
import numpy as np
from collections import Counter
from fractions import Fraction as F
def quantum():
    mult=Counter(j for l in range(5) for j in range(abs(l-2),l+3))
    c=np.array([j*(j+1) for j in range(7) for _ in range((2*j+1)*mult[j])])
    k=(c-6)*(c-30);g=1-k*k/99144;mask=k==0
    assert len(g)==125 and mask.sum()==47
    d=np.pad(g,(0,3));D=np.diag(d);S=np.diag(np.sqrt(1-d*d))
    W=np.block([[D,S],[S,-D]])
    p=np.flatnonzero(mask);q=np.flatnonzero(~mask)[:47]
    def frame(t):
        u=np.eye(128);u[p,p]=np.cos(t);u[q,q]=np.cos(t);u[p,q]=-np.sin(t);u[q,p]=np.sin(t);return u
    rng=np.random.default_rng(47);errs=[];prob=[]
    for n in range(8):
        a,b=frame(n/7),frame((n+1)/7)
        x=rng.normal(size=128)+1j*rng.normal(size=128);x[125:]=0;x/=np.linalg.norm(x)
        y=W@np.r_[a.T@x,np.zeros(128)];z=b@y[:128]
        errs.append(float(np.linalg.norm(z-b@D@a.T@x)))
        w=a[:,p[0]];u=W@np.r_[a.T@w,np.zeros(128)];prob.append(abs(float(np.linalg.norm(u[:128])**2)-1))
    result={"scope":"8-qubit statevector unitary dilation, no hardware","unitarity_error":float(np.linalg.norm(W.T@W-np.eye(256))),"block_error":max(errs),"protected_probability_error":max(prob),"steps":8}
    assert max(result[k] for k in ("unitarity_error","block_error","protected_probability_error"))<1e-10
    return result
def lie():
    # Non-orthonormal polynomial spin-2 basis: integer matrix representation.
    m=list(range(-2,3));z=np.diag(m).astype(np.int64);p=np.zeros((5,5),dtype=np.int64);q=p.copy()
    for i,x in enumerate(m):
        if i<4:p[i+1,i]=2-x
        if i>0:q[i-1,i]=2+x
    I=np.eye(5,dtype=np.int64)
    def lift(a):return np.kron(np.kron(a,I),I)+np.kron(np.kron(I,a),I)+np.kron(np.kron(I,I),a)
    Z,P,M=map(lift,(z,p,q));Id=np.eye(125,dtype=np.int64)
    comm=lambda a,b:a@b-b@a
    assert np.array_equal(comm(Z,P),P) and np.array_equal(comm(Z,M),-M) and np.array_equal(comm(P,M),2*Z)
    numerator=P@M+M@P;assert np.all(numerator%2==0)
    C=Z@Z+numerator//2
    assert all(not np.any(comm(C,a)) for a in (Z,P,M))
    # Bound intermediate integer matrix products by using Python arbitrary precision.
    C=C.astype(object);Id=Id.astype(object);spectrum=[0,2,6,12,20,30,42]
    poly=Id.copy()
    for x in spectrum:poly=poly@(C-x*Id)
    assert not np.any(poly)
    Q=Id.copy()*0;mult={}
    for x in spectrum:
        B=Id.copy();den=1
        for y in spectrum:
            if y!=x:B=B@(C-y*Id);den*=x-y
        t=F(int(np.trace(B)),den);assert t.denominator==1;mult[str(x)]=int(t)
    assert list(mult.values())==[1,9,25,28,27,22,13]
    return {"scope":"exact integer SU(2) commutators, central Casimir, spectral annihilator and trace multiplicities","dimension":125,"multiplicities":mult,"selected_rank":mult["6"]+mult["30"],"commutator_identities":3,"casimir_commutators":3}
if __name__=="__main__":
    stage=sys.argv[1];result={"status":"PASS",**({"quantum":quantum,"lie":lie}[stage]())}
    Path(stage+"-results.json").write_text(json.dumps(result,indent=2)+"\n");print(json.dumps(result,indent=2))
