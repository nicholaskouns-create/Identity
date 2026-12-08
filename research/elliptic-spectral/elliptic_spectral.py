import itertools as it
import numpy as np
from fractions import Fraction
p,a,b=7,1,1
O=None; G=(0,1)
assert (4*a**3+27*b*b)%p != 0
E=[O]+[(x,y) for x in range(p) for y in range(p) if (y*y-x*x*x-a*x-b)%p==0]
def add(P,Q):
    if P is None: return Q
    if Q is None: return P
    x,y=P; X,Y=Q
    if x==X and (y+Y)%p==0: return O
    m=((3*x*x+a)*pow(2*y,-1,p) if P==Q else (Y-y)*pow(X-x,-1,p))%p
    z=(m*m-x-X)%p
    return z,(m*(x-z)-y)%p
H=[O]
for j in range(1,6): H.append(add(H[-1],G))
assert H[-1] is O and len(set(H[:-1]))==5 and set(H[:-1])==set(E)
H=H[:-1]
for i,j in it.product(range(5),repeat=2): assert add(H[i],H[j])==H[(i+j)%5]
for P,Q,R in it.product(E,repeat=3): assert add(add(P,Q),R)==add(P,add(Q,R))
U=np.roll(np.eye(5,dtype=np.int64),1,axis=0); I=np.eye(5,dtype=np.int64); J=np.ones((5,5),dtype=np.int64)
L=2*I-U-U.T; B=5*I-2*L
assert np.array_equal(np.linalg.matrix_power(U,5),I)
assert np.array_equal(J@J,5*J) and not np.any(L@J)
assert not np.any(L@(L@L-5*L+5*I))
assert np.array_equal(B@B,5*I+4*J)
# Integer Casimir on a rescaled spin-2 basis; raising/lowering coefficients integral.
M=np.arange(-2,3); jp=np.zeros((5,5),dtype=np.int64); jm=jp.copy()
for i,m in enumerate(M):
    if i<4: jp[i+1,i]=2-m
    if i>0: jm[i-1,i]=2+m
z=np.diag(M); kron=lambda A,B,C:np.kron(np.kron(A,B),C)
def total(A): return kron(A,I,I)+kron(I,A,I)+kron(I,I,A)
Z=total(z); C=Z@Z+Z+total(jm)@total(jp); I125=np.eye(125,dtype=np.int64)
K=(C-6*I125)@(C-30*I125); T=I125.copy()
for r in [0,2,12,20,31,42]: T=T@(C-r*I125)
d=1814400
assert np.array_equal(T@T,d*T) and not np.any(K@T) and np.trace(T)==47*d
ann=I125.copy()
for r in [0,2,6,12,20,30,42]: ann=ann@(C-r*I125)
assert not np.any(ann)
residues=np.diag(Z)%5
assert not np.any(T*(residues[:,None]!=residues[None,:]))
ranks=[int(np.trace(T[np.ix_(residues==r,residues==r)])//d) for r in range(5)]
assert ranks==[11,9,9,9,9]
# Three qubits, five valid labels; identity on unused labels for unitary shift.
U8=np.eye(8); U8[:5,:5]=U
psi=np.eye(8,dtype=complex)[:,1]; shifted=U8@psi
assert np.argmax(abs(shifted))==2
F=np.exp(-2j*np.pi*np.outer(np.arange(5),np.arange(5))/5)/np.sqrt(5)
lam=4*np.sin(np.pi*np.arange(5)/5)**2
errF=np.linalg.norm(L@F-F@np.diag(lam))
A=B/5; A8=np.zeros((8,8)); A8[:5,:5]=A
w,V=np.linalg.eigh(A8); S=(V*np.sqrt(np.maximum(0,1-w*w)))@V.T
W=np.block([[A8,-S],[S,A8]]); errW=np.linalg.norm(W.T@W-np.eye(16))
P=J/5; x=psi[:5]; x20=np.linalg.matrix_power(A,20)@x
err20=np.linalg.norm(x20-P@x); target=np.linalg.norm(x-P@x)*5.**(-10)
# Repeated ancilla-zero branch simulated unnormalized, exact success probability after each postselection compounded.
v=np.r_[psi,np.zeros(8)]
for _ in range(20):
    v=W@v; v[8:]=0
assert np.linalg.norm(v[:5]-x20)<1e-13
# Seven-qubit packed tensor encoding. Physical spin basis converted to regular group basis by F^⊗3.
jph=np.zeros((5,5));
for i,m in enumerate(M[:-1]): jph[i+1,i]=np.sqrt(6-m*(m+1))
Ch=Z@Z+Z+total(jph.T)@total(jph)
e,vec=np.linalg.eigh(Ch); vv=vec[:,np.isclose(e,6)|np.isclose(e,30)]; Ph=vv@vv.T
# F columns eigenvalues omega^k, align k=m mod 5.
Fspin=F[:,M%5]; F3=kron(Fspin,Fspin,Fspin); Pg=F3@Ph@F3.conj().T
U3=kron(U,U,U); errcomm=np.linalg.norm(U3@Pg-Pg@U3)
P128=np.zeros((128,128),complex); P128[:125,:125]=Pg
x128=np.zeros(128,complex); x128[0]=1; y=P128@x128
print('Curve points in generator order:',H)
print('Exact checks: 25 group sums, 125 associativity triples; shift, kernel, minimal polynomial, contraction identity, Casimir annihilator, rank, idempotence, residue blocks PASS')
print('E47 rank by cyclic character:',ranks)
print('L spectrum:',lam)
print('Fourier residual:',errF)
print('4-qubit dilation unitarity residual:',errW)
print('20-step error:',err20,'theoretical:',target,'success probability:',np.vdot(v,v).real)
print('7-qubit E47 projector idempotence residual:',np.linalg.norm(P128@P128-P128))
print('E47/diagonal curve shift commutator residual:',errcomm)
print('7-qubit projected basis state norm squared:',np.vdot(y,y).real)
assert errF<1e-12 and errW<1e-12 and abs(err20-target)<1e-12 and errcomm<1e-11
# Independent arbitrary-precision integer rerun (no fixed-width overflow).
Co=C.astype(object); Io=I125.astype(object); To=Io.copy(); ao=Io.copy()
for r in [0,2,12,20,31,42]: To=To@(Co-r*Io)
for r in [0,2,6,12,20,30,42]: ao=ao@(Co-r*Io)
assert np.array_equal(To,T.astype(object))
assert np.array_equal(To@To,d*To) and not np.any(ao) and not np.any(((Co-6*Io)@(Co-30*Io))@To)
assert np.trace(To)==47*d
assert [np.trace(To[np.ix_(residues==r,residues==r)])//d for r in range(5)]==[11,9,9,9,9]
print('Arbitrary-precision integer Casimir and projector checks PASS')
