"""Density-matrix simulation of specified leakage, not hardware."""
import numpy as np, json
def main():
    z=np.diag(np.arange(-2,3)); plus=np.zeros((5,5))
    for i,m in enumerate(range(-2,2)): plus[i+1,i]=np.sqrt(6-m*(m+1))
    J=[(plus+plus.T)/2,(plus-plus.T)/(2j),z]; I=np.eye(5)
    ops=[np.kron(np.kron(A,I),I)+np.kron(np.kron(I,A),I)+np.kron(np.kron(I,I),A) for A in J]
    C=sum(A@A for A in ops); e,V=np.linalg.eigh(C)
    sel=np.isclose(e,6)|np.isclose(e,30); v=V[:,sel]; w=V[:,~sel][:,:47]
    assert v.shape==(125,47)
    P=v@v.conj().T; U=w@v.conj().T
    K=(C-6*np.eye(125))@(C-30*np.eye(125))
    rng=np.random.default_rng(47); X=rng.normal(size=(47,47))+1j*rng.normal(size=(47,47))
    r=X@X.conj().T; r/=np.trace(r); r=v@r@v.conj().T
    N=.37*r+.63*U@r@U.conj().T; R=P@N@P+U.conj().T@N@U
    mixed=float(np.linalg.norm(R-r))
    rng=np.random.default_rng(47); z=rng.normal(size=(47,3))+1j*rng.normal(size=(47,3)); z/=np.linalg.norm(z)
    r=np.outer(z.ravel(),z.ravel().conj()); E0=np.zeros((128,47)); E0[:47]=np.eye(47); U0=np.zeros((128,47)); U0[47:94]=np.eye(47)
    E=np.kron(E0,np.eye(3)); W=np.kron(U0,np.eye(3)); N=.37*(E@r@E.T)+.63*(W@r@W.T)
    ref=float(np.linalg.norm(E.T@N@E+W.T@N@W-r))
    out=dict(rank=47,projector=float(np.linalg.norm(P@P-P,2)),annihilation=float(np.linalg.norm(K@P,2)),isometry=float(np.linalg.norm(U.conj().T@U-P,2)),mixed_recovery=mixed,reference_recovery=ref,rank_one_failure=float(np.linalg.norm(np.outer(v[:,0],v[:,0].conj())-P,2)))
    assert max(out[k] for k in ('projector','annihilation','isometry','mixed_recovery','reference_recovery'))<1e-10
    assert abs(out['rank_one_failure']-1)<1e-10
    print(json.dumps(out,indent=2))
if __name__=='__main__': main()
