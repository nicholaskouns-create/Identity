"""End-to-end ideal keyed quantum exchange and monitored molecular syndrome.
Fresh random keys in actual use; deterministic RNG only for this reproduction.
"""
import numpy as np
import json
from pathlib import Path
from protocol import auth

def frame():
    z=np.diag(np.arange(2,-3,-1));p=np.diag(np.sqrt([4,6,6,4]),1);x=(p+p.T)/2;y=(p-p.T)/(2j);I=np.eye(5)
    def total(g):return np.kron(np.kron(g,I),I)+np.kron(np.kron(I,g),I)+np.kron(np.kron(I,I),g)
    C=sum(total(g)@total(g) for g in (x,y,z));c,w=np.linalg.eigh(C);sel=np.isclose(c,6)|np.isclose(c,30);assert sel.sum()==47
    W=w[:,np.r_[np.flatnonzero(sel),np.flatnonzero(~sel)]];P=W[:,:47]@W[:,:47].conj().T;Q=np.eye(125)-P
    assert np.linalg.norm(Q@total(z)@P)<1e-12
    local=float(np.linalg.norm(Q@np.kron(np.kron(z,I),I)@P));assert local>1
    cross=W[:,47:].conj().T@np.kron(np.kron(z,I),I)@W[:,:47]; ie,ip=np.unravel_index(np.argmax(abs(cross)),cross.shape)
    return W,local,(int(ip),47+int(ie),float(abs(cross[ie,ip])))

def sp(u,v):return (((u&31)&(v>>5)).bit_count()+((u>>5)&(v&31)).bit_count())%2

def pauli(u):
    x,z=u&31,u>>5;i=np.arange(32);return np.eye(32,dtype=complex)[:,i^x]*np.array([(-1)**((int(j)&z).bit_count()) for j in i])*(1j**((x&z).bit_count()))

def clifford(rng):
    # Uniform ordered symplectic basis, independent signs; uniform projective Clifford.
    pool=list(range(1024));xs=[];zs=[]
    for _ in range(5):
        u=int(rng.choice(pool[1:]));v=int(rng.choice([v for v in pool if sp(u,v)]));xs.append(pauli(u)*rng.choice([-1,1]));zs.append(pauli(v)*rng.choice([-1,1]));pool=[w for w in pool if not sp(w,u) and not sp(w,v)]
    proj=np.eye(32,dtype=complex)
    for z in zs:proj=(proj+z@proj)/2
    state=proj[:,np.argmax(proj.diagonal().real)];state/=np.linalg.norm(state);cols=[]
    for i in range(32):
        v=state.copy()
        for k,x in enumerate(xs):
            if i>>k&1:v=x@v
        cols.append(v)
    C=np.column_stack(cols);assert np.linalg.norm(C.conj().T@C-np.eye(32))<1e-12
    return C

def main():
    rng=np.random.default_rng(20261212);W,local,pair=frame();logical=np.array([np.sqrt(.3),np.exp(.7j)*np.sqrt(.7)]);idx=np.arange(125);errors=[];syndrome=[]
    for _ in range(24):
        C=clifford(rng);tag=int(rng.integers(16));a,b=map(int,rng.integers(125,size=2));msg=np.zeros(32,complex);msg[2*tag:2*tag+2]=logical;enc=W[:,:32]@(C@msg);phase=np.exp(2j*np.pi*b*idx/125);cipher=np.roll(enc*phase,a);unlocked=np.roll(cipher,-a)*phase.conj();v=W.conj().T@unlocked
        syndrome.append(float(np.sum(abs(v[47:])**2)));dec=C.conj().T@v[:32];errors.append(float(np.linalg.norm(dec-msg)))
    assert max(errors)<1e-12
    # Correlated phase error couples vibration to a detectable E47 complement flag.
    p,e=W[:,pair[0]],W[:,pair[1]];theta=.4;bell=np.eye(2).reshape(2,2)/np.sqrt(2);z=np.diag([1,-1]);joint=np.cos(theta)*np.einsum('ij,k->ijk',bell,p)-1j*np.sin(theta)*np.einsum('ij,k->ijk',z@bell,e)
    clean=np.einsum('ijk,k->ij',joint,p.conj());flag=np.einsum('ijk,k->ij',joint,e.conj());u=bell.reshape(-1);v=clean.reshape(-1);f=flag.reshape(-1);raw=np.outer(v,v.conj())+np.outer(f,f.conj());f=(z@flag).reshape(-1);restored=np.outer(v,v.conj())+np.outer(f,f.conj());target=np.outer(u,u.conj());err=float(np.linalg.norm(restored-target));assert err<1e-12
    out={'schema':'mc.e47.exchange/1','scope':'ideal quantum simulation, deterministic test keys, no live state or secrets','casimir_rank':47,'local_Jz_cross_sector_norm':local,'addressable_pair':pair,'keyed_roundtrips':len(errors),'max_roundtrip_error':max(errors),'max_honest_syndrome_leakage':max(syndrome),'authentication':auth(),'molecular_flag_probability':float(np.linalg.norm(flag)**2),'uncorrected_bell_fidelity':float(np.vdot(u,raw@u).real),'corrected_bell_fidelity':float(np.vdot(u,restored@u).real),'corrected_density_error':err}
    Path('exchange-receipt.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out,indent=2))
if __name__=='__main__':main()
