import numpy as np
from scipy.sparse.linalg import cg
from scipy.linalg import eigh
import hashlib,json
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.exceptions import InvalidSignature
# IEEE 14 bus standard branch reactances and taps; DC approximation, no phase shifts.
edges=[(1,2,.05917,1),(1,5,.22304,1),(2,3,.19797,1),(2,4,.17632,1),(2,5,.17388,1),(3,4,.17103,1),(4,5,.04211,1),(4,7,.20912,.978),(4,9,.55618,.969),(5,6,.25202,.932),(6,11,.19890,1),(6,12,.25581,1),(6,13,.13027,1),(7,8,.17615,1),(7,9,.11001,1),(9,10,.08450,1),(9,14,.27038,1),(10,11,.19207,1),(12,13,.19988,1),(13,14,.34802,1)]
A=np.zeros((20,14)); B2=np.zeros((14,14)); w=[]
for k,(i,j,x,t) in enumerate(edges):
 i-=1;j-=1;v=1/(x*t);w.append(v);A[k,i]=1;A[k,j]=-1
 B2[i,i]+=v;B2[j,j]+=v;B2[i,j]-=v;B2[j,i]-=v
w=np.array(w);B=A.T@(w[:,None]*A);P=np.array([219,18.3,-94.2,-47.8,-7.6,-11.2,0,0,-29.5,-9,-3.5,-6.1,-13.5,-14.9])/100
assert abs(P.sum())<1e-12
x=np.r_[0,np.linalg.solve(B[1:,1:],P[1:])]; count=[0]
def cb(_):count[0]+=1
y,info=cg(B2[1:,1:],P[1:],rtol=1e-13,atol=0,callback=cb);y=np.r_[0,y];assert info==0
l,V=eigh(B);Q=np.ones((14,14))/14;eps=2/(l[1]+l[-1]);rho=(l[-1]-l[1])/(l[-1]+l[1]);T=np.eye(14)-eps*B
assert np.linalg.matrix_rank(B)==13
out={'assembly':float(np.max(abs(B-B2))),'angle_gap':float(np.max(abs(x-y))),'flow_gap_MW':float(100*np.max(abs(w*(A@(x-y))))),'residual_MW':float(100*np.max(abs(B@x-P))),'cg_iterations':count[0],'gap':l[1],'max_eigenvalue':l[-1],'epsilon':eps,'rho':rho,'contraction':{k:float(np.linalg.norm(np.linalg.matrix_power(T,k)-Q,2)) for k in [1,10,50,100,200]}}
S=np.zeros((16,16));S[:14,:14]=T
s,R=eigh(S);D=(R*np.sqrt(np.maximum(0,1-s*s)))@R.T;U=np.block([[S,D],[D,-S]])
rng=np.random.default_rng(47);z=rng.normal(size=14)+1j*rng.normal(size=14);z/=np.linalg.norm(z);z=np.r_[z,0,0];a=z.copy();err=0
for k in range(200):
 a=(U@np.r_[a,np.zeros(16)])[:16]
 err=max(err,np.linalg.norm(a-np.linalg.matrix_power(S,k+1)@z))
out.update(unitarity=float(np.linalg.norm(U.T@U-np.eye(32),2)),quantum_error=float(err),p200=float(np.vdot(a,a).real),p_infinity=float(np.linalg.norm(Q@z[:14])**2))
assert out['unitarity']<1e-7 and err<1e-12
for k,v in out['contraction'].items():assert abs(v-rho**k)<1e-12
receipt=json.dumps(out,sort_keys=True,separators=(',',':')).encode();key=ec.generate_private_key(ec.SECP256R1());sig=key.sign(receipt,ec.ECDSA(hashes.SHA256()));key.public_key().verify(sig,receipt,ec.ECDSA(hashes.SHA256()))
try:key.public_key().verify(sig,receipt+b'!',ec.ECDSA(hashes.SHA256()));raise AssertionError('tamper accepted')
except InvalidSignature:pass
print(json.dumps(out,indent=2));print('SHA256',hashlib.sha256(receipt).hexdigest());print('signature and tamper checks passed')
