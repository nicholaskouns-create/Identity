"""E47 protocol: exact circuit decomposition and seeded CPU trajectory witnesses.
Native abstract gate set RY,RZ,CX; no device calibration or hardware claim.
"""
import numpy as np
import json, math
from pathlib import Path
from collections import Counter
D=128; R=47; a=15/17
P=np.arange(D)<R
S1=np.arange(64,111); S2=np.r_[np.arange(47,64),np.arange(111,128)]
def f2(x):
    y=(x&15)|((x&64)>>2)|((x&16)<<1)|((x&32)<<1)
    y^=111
    return y ^ (((y&1)^((y>>4)&1))*17)
T1=S1^64; T2=np.array([f2(int(x)) for x in S2]); assert len(set(T2))==34 and max(T2)<47

def gates(src,stage):
    g=[]
    def add(op,*v):g.append((op,*v))
    def cx(c,t):add('cx',c,t)
    def ry(t,v):
        if abs(v)>1e-14:add('ry',t,v)
    def rz(t,v):add('rz',t,v)
    def h(t):rz(t,math.pi);ry(t,math.pi/2)
    def x(t):ry(t,math.pi);rz(t,math.pi) # X up to global phase
    def mcx(controls,t):
        # H conjugation of phase on all-one pattern; parity expansion, grouped Gray walks.
        h(t); bits=list(controls)+[t]; n=len(bits)
        for k,p in enumerate(bits):
            old=0
            for i in range(1<<k):
                z=i^(i>>1); diff=old^z
                if diff:cx(bits[diff.bit_length()-1],p)
                rz(p,math.pi*((-1)**z.bit_count())/(2**(n-1)));old=z
            if old:cx(bits[old.bit_length()-1],p)
        h(t)
    def swap(c,u,v):cx(u,v);mcx([c,v],u);cx(u,v)
    def trans(x0,x1):
        path=[x0]; y=x0
        for k in range(7):
            if (x0^x1)>>k&1:y^=1<<k;path.append(y)
        def adj(u,v):
            t=(u^v).bit_length()-1; neg=[k for k in range(7) if k!=t and not (u>>k&1)]
            for k in neg:x(k)
            mcx([7]+[k for k in range(7) if k!=t],t)
            for k in neg:x(k)
        for u,v in zip(path,path[1:]):adj(u,v)
        for u,v in reversed(list(zip(path[:-2],path[1:-1]))):adj(u,v)
    # Uniformly controlled RY using cyclic Gray code and Walsh angles.
    angles=np.zeros(128);angles[src]=2*math.acos(math.sqrt(a))
    gray=[i^(i>>1) for i in range(128)]
    for i,z in enumerate(gray):
        ry(7,sum(angles[x]*(-1)**((x&z).bit_count()) for x in range(128))/128)
        cx((z^gray[(i+1)%128]).bit_length()-1,7)
    if stage==1:cx(7,6)
    else:
        swap(7,5,6);swap(7,4,5)
        for k in (0,1,2,3,5,6):cx(7,k)
        swap(7,0,4)
    return g
G=[gates(S1,1),gates(S2,2)]
IDX=np.arange(256); PAIRS=[(IDX[(IDX>>q&1)==0],IDX[(IDX>>q&1)==0]^(1<<q)) for q in range(8)]
def apply(v,g):
    op,q,b=g; i,j=PAIRS[q]
    if op=='cx':v[:]=v[:,IDX^(((IDX>>q)&1)<<int(b))];return
    if op=='rz':v[:,i]*=np.exp(-.5j*b);v[:,j]*=np.exp(.5j*b);return
    c,s=np.cos(b/2),np.sin(b/2);u,w=v[:,i].copy(),v[:,j].copy();v[:,i]=c*u-s*w;v[:,j]=s*u+c*w

def depth(g):
    d=[0]*8
    for op,q,b in g:
        qs=[q,int(b)] if op=='cx' else [q]; t=1+max(d[k] for k in qs)
        for k in qs:d[k]=t
    return max(d)

def circuit_check():
    err=[]
    for src,dst,gs in zip((S1,S2),(T1,T2),G):
        v=np.eye(256,dtype=complex)[:128].copy()
        for g in gs:apply(v,g)
        want=np.eye(256,dtype=complex)[:128].copy();want[src,src]=np.sqrt(a);want[src,dst+128]=np.sqrt(1-a)
        phase=np.vdot(want,v)/128;err.append(float(np.max(np.abs(v-phase/abs(phase)*want))));assert err[-1]<1e-11
    return err

def trajectories(p,seed=47,n=256):
    rng=np.random.default_rng(seed);v=np.zeros((n,256),complex);v[:,0]=v[:,1]=1/np.sqrt(2)
    def pauli(q,idx):
        if len(idx)==0:return
        mask=rng.integers(1,4,len(idx));sel=idx[(mask&1)!=0];v[sel]=v[sel][:,IDX^(1<<q)];sel=idx[(mask&2)!=0];v[sel]*=(1-2*((IDX>>q)&1))
    for gs in G:
        for g in gs:
            apply(v,g);op,q,b=g
            if op=='cx':
                ids=np.flatnonzero(rng.random(n)<p);code=rng.integers(1,16,len(ids))
                for k,codes in [(q,code&3),(int(b),code>>2)]:
                    sel=ids[(codes&1)!=0];v[sel]=v[sel][:,IDX^(1<<k)];sel=ids[(codes&2)!=0];v[sel]*=(1-2*((IDX>>k)&1))
            else:pauli(q,np.flatnonzero(rng.random(n)<p/10))
        prob=np.sum(abs(v[:,128:])**2,axis=1);hit=rng.random(n)<prob
        v[:,:128]=np.where(hit[:,None],v[:,128:],v[:,:128]);v[:,128:]=0;v/=np.linalg.norm(v,axis=1)[:,None]
    occ=np.sum(abs(v[:,:47])**2,axis=1);fid=abs((v[:,0]+v[:,1])/np.sqrt(2))**2
    return {'cx_error':p,'single_error':p/10,'shots':n,'occupancy':float(occ.mean()),'logical_fidelity':float(fid.mean()),'fidelity_se':float(fid.std(ddof=1)/np.sqrt(n))}

def auth():
    # Weyl twirl via phase cancellation then cyclic shifts; finite Clifford Pauli orbit count.
    rng=np.random.default_rng(47);psi=rng.normal(size=125)+1j*rng.normal(size=125);psi/=np.linalg.norm(psi)
    rho=np.outer(psi,psi.conj());z=np.exp(2j*np.pi*np.arange(125)/125);tw=sum(rho*z[:,None]**b*z.conj()[None,:]**b for b in range(125))/125
    tw=sum(np.roll(tw,(k,k),axis=(0,1)) for k in range(125))/125
    err=float(np.linalg.norm(tw-np.eye(125)/125));assert err<1e-12
    # 5-qubit Pauli labels: x,z bitmasks, logical bit 0, 4 tag bits.
    counts=Counter()
    for x in range(32):
        for z in range(32):
            if x==z==0:continue
            counts['reject' if x&30 else 'bad_accept' if (x|z)&1 else 'harmless_accept']+=1
    assert counts=={'reject':960,'bad_accept':48,'harmless_accept':15}
    return {'weyl_residual':err,'nonidentity_paulis':1023,'counts':dict(counts),'bad_accept_bound':48/1023,'any_nonidentity_accept_bound':63/1023}

def molecular():
    # Two vibrational levels and carrier p/e resonant exchange; analytic 4D sector.
    theta=.4;u=np.eye(4,dtype=complex);u[1,1]=u[2,2]=np.cos(theta);u[1,2]=u[2,1]=-1j*np.sin(theta)
    H=np.diag([0,1,1,2]);assert np.linalg.norm(u@H-H@u)<1e-14
    psi=np.array([np.sqrt(.3),np.exp(.7j)*np.sqrt(.7)]);rho=np.outer(psi,psi.conj());j=u@np.kron(rho,np.diag([1,0]))@u.conj().T
    red=np.trace(j.reshape(2,2,2,2),axis1=1,axis2=3);K=np.diag([1,np.cos(theta)]);L=np.array([[0,-1j*np.sin(theta)],[0,0]])
    err=float(np.linalg.norm(red-K@rho@K.T-L@rho@L.conj().T));assert err<1e-14
    # Encoded molecular qubit with two carrier qubits: phase repetition code, correct Z on any one.
    plus=np.array([1,1])/np.sqrt(2);minus=np.array([1,-1])/np.sqrt(2);V=np.column_stack([np.kron(np.kron(v,v),v) for v in (plus,minus)])
    errors=[np.eye(8)]+[np.diag(1-2*((np.arange(8)>>k)&1)) for k in range(3)]
    W=np.column_stack([E@V for E in errors]);assert np.linalg.norm(W.T@W-np.eye(8))<1e-14
    # Syndrome decoder W† maps E_j V to |j>⊗logical; carrier can store j=1,2,3 in orthogonal complement flags.
    bell=np.eye(2).reshape(-1)/np.sqrt(2);tests=[]
    for E in errors:
        encoded=(E@V).reshape(8,2)/np.sqrt(2);decoded=(W.T@encoded).reshape(4,4);recovered=decoded.T@decoded
        tests.append(float(np.linalg.norm(recovered-np.outer(bell,bell))))
    assert max(tests)<1e-14
    return {'exchange_angle':theta,'initial_excited':.7,'final_excited':float(red[1,1].real),'energy_commutator':float(np.linalg.norm(u@H-H@u)),'channel_residual':err,'phase_code_bell_errors':tests}

def main():
    errors=circuit_check();out={'schema':'mc.e47.protocol/1','scope':'CPU statevector; ideal reset; abstract RY RZ CX; no hardware','a':a,'gates':[dict(Counter(g[0] for g in gs)) for gs in G],'depths':[depth(gs) for gs in G],'basis_max_errors':errors,'noise':[trajectories(p) for p in (0.,.0001,.001,.002)],'auth':auth(),'molecular':molecular()};print(json.dumps(out,indent=2));Path('receipt.json').write_text(json.dumps(out,indent=2)+'\n')
    qasm=['OPENQASM 3.0;','include "stdgates.inc";','qubit[8] q;']
    for gs in G:
        for op,q,b in gs:qasm.append(f'cx q[{q}], q[{b}];' if op=='cx' else f'{op}({b:.17g}) q[{q}];')
        qasm.append('reset q[7];')
    Path('recovery.qasm').write_text('\n'.join(qasm)+'\n')
if __name__=='__main__':main()
