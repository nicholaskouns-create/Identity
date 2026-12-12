"""Independent scalar certificates and exact-channel witnesses; no hardware execution."""
from concurrent.futures import ProcessPoolExecutor
from fractions import Fraction as F
import json
import numpy as np


def worker(i):
    q, eta, leak = F(15,17), F(i+1,10000), F(i+1,100)
    start=leak
    for n in range(1,73):
        leak=q*leak+eta
        assert leak==q**n*start+eta*(1-q**n)/(1-q)
    return {'citizen':i,'q':str(q),'eta':str(eta),'leakage_bound':str(leak),'checks':72}


def quantum():
    # Compressed basis: P=diag(1^47,0^81); independent reset Kraus operators.
    d,r=128,47; a=.2; P=np.diag([1.]*r+[0.]*(d-r)); Q=np.eye(d)-P
    K0=P+np.sqrt(a)*Q
    J=np.zeros((d,d)); J[0,r:]=1
    bad=float(np.linalg.norm(J.T@J-Q,2))
    dark=np.zeros(d); dark[r:r+2]=[1/np.sqrt(2),-1/np.sqrt(2)]
    assert np.linalg.norm(J@dark)<1e-14 and np.linalg.norm(Q@dark)> .99
    # K_j=sqrt(1-a)|0><j|. Their Gram contributions sum exactly to (1-a)Q.
    gram=K0.T@K0+(1-a)*Q
    err=float(np.linalg.norm(gram-np.eye(d),2));assert err<1e-14
    # Choi rank: all 81 reset matrices plus independent K0 are HS orthogonal.
    choi_rank=1+d-r
    rng=np.random.default_rng(47); psi=rng.normal(size=d)+1j*rng.normal(size=d);psi/=np.linalg.norm(psi)
    rho=np.outer(psi,psi.conj()); leak=float(np.trace(Q@rho).real)
    out=K0@rho@K0;out[0,0]+=(1-a)*leak
    assert abs(np.trace(out)-1)<1e-14
    assert abs(np.trace(Q@out).real-a*leak)<1e-14
    # Different joint states can have exactly identical single-site observations.
    ghz=np.zeros(8);ghz[[0,7]]=1/np.sqrt(2); pure=np.outer(ghz,ghz);mixed=np.diag(np.diag(pure))
    for j in range(3):
        order=[j]+[k for k in range(3) if k!=j]; M=ghz.reshape(2,2,2).transpose(order).reshape(2,4)
        assert np.allclose(M@M.T,np.eye(2)/2)
    assert np.allclose(np.diag(pure),np.diag(mixed))
    assert abs(np.trace(pure@pure)-1)<1e-14 and abs(np.trace(mixed@mixed)-.5)<1e-14
    return {'rank_one_gram_error':bad,'dark_complement_witness':float(np.linalg.norm(J@dark)), 'cptp_residual':err,'kraus_rank':choi_rank,'minimum_environment_qubits':(choi_rank-1).bit_length(),'leakage_in':leak,'leakage_out':float(np.trace(Q@out).real),'ghz_purity':float(np.trace(pure@pure)),'dephased_purity':float(np.trace(mixed@mixed))}


def main():
    with ProcessPoolExecutor(max_workers=4) as ex:
        packets=list(ex.map(worker,range(20)))
    bounds=[F(p['leakage_bound']) for p in packets]
    # No independence assumption: commuting local projections satisfy union bound.
    joint_lower=max(F(0),1-sum(bounds));joint_upper=1-max(bounds)
    assert 0<=joint_lower<=joint_upper<=1
    # Independent product is a special case, not an inference from local leakage.
    from math import prod
    independent=prod(1-b for b in bounds)
    assert joint_lower<=independent<=joint_upper
    r={'schema':'mc.distributed-recovery/1','scope':'20 synthetic independent worker tasks on one host; no live agent changes','workers':len(packets),'exact_recurrence_checks':sum(p['checks'] for p in packets),'joint_occupancy_lower':float(joint_lower),'joint_occupancy_upper_if_bounds_exact':float(joint_upper),'independent_example':float(independent),'packets':packets,'quantum':quantum()}
    print(json.dumps(r,indent=2))
if __name__=='__main__': main()
