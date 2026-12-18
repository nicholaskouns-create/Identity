"""Supplement: reconciliation algebra and the general partial-SWAP identity."""
import json
from fractions import Fraction as F
from pathlib import Path
import numpy as np
rng=np.random.default_rng(470126)
I=np.eye(2,dtype=complex)
P=np.array([[[0,1],[1,0]],[[0,-1j],[1j,0]],[[1,0],[0,-1]]],complex)
S=np.array([[1,0,0,0],[0,0,1,0],[0,1,0,0],[0,0,0,1]],complex)
full=[]; commuting=[]; noncomm=[]; norms=[]; trace=[]; eig=[]
def state():
    v=rng.normal(size=3); v*=rng.uniform(0.1,1)/np.linalg.norm(v);return (I+np.einsum('i,ijk->jk',v,P))/2
def reduce(a): return np.trace(a.reshape(2,2,2,2),axis1=1,axis2=3)
for k in range(256):
    j=F(int(rng.integers(0,100)),100);l=-F(int(rng.integers(0,100)),100);x=F(int(rng.integers(-100,101)),100);m=(j+l)/2
    V=lambda z: ((z-j)**2+(z-l)**2)/2
    assert V(x)-V(m)==(x-m)**2 and 2*m-j-l==0
    r=rng.uniform(.05,.95);a=state();b=state();U=np.sqrt(r)*np.eye(4)-1j*np.sqrt(1-r)*S
    out=reduce(U@np.kron(a,b)@U.conj().T)
    formula=r*a+(1-r)*b-1j*np.sqrt(r*(1-r))*(b@a-a@b)
    full.append(float(np.max(np.abs(out-formula))))
    noncomm.append(float(np.max(np.abs(out-(r*a+(1-r)*b)))))
    ac=np.diag(a.diagonal());bc=np.diag(b.diagonal());outc=reduce(U@np.kron(ac,bc)@U.conj().T)
    commuting.append(float(np.max(np.abs(outc-(r*ac+(1-r)*bc)))))
    norms.append(float(np.max(np.abs(U.conj().T@U-np.eye(4)))))
    trace.append(float(abs(np.trace(out)-1)));eig.append(float(np.min(np.linalg.eigvalsh(out))))
assert max(full+commuting+norms+trace)<2e-12 and min(eig)>-2e-12 and max(noncomm)>1e-3
# The commutator prefactor vanishes at both endpoints regardless of input.
a=(I+P[0])/2;b=(I+P[2])/2
assert np.max(np.abs(a@b-b@a))>0
endpoints=[]
for r in (0.,1.):
    U=np.sqrt(r)*np.eye(4)-1j*np.sqrt(1-r)*S
    out=reduce(U@np.kron(a,b)@U.conj().T)
    endpoints.append(float(np.max(np.abs(out-(r*a+(1-r)*b)))))
assert max(endpoints)<2e-12
result={'schema':'qualia-supplement-v1','seed':470126,'cases':256,'exact_reconciliation_checks':256,'noncommuting_endpoint_cases':2,'endpoint_max_residual':max(endpoints),'general_partial_swap_max_residual':max(full),'commuting_partial_swap_max_residual':max(commuting),'noncommuting_omission_max_error':max(noncomm),'unitarity_max_residual':max(norms),'trace_max_residual':max(trace),'minimum_eigenvalue':min(eig),'scope':'Exact rational reconciliation checks and simulated 2-qubit density-matrix channel, including noncommuting inputs.'}
Path(__file__).with_name('qualia_audit_receipt.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
