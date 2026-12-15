import numpy as np
import sympy as S
from scipy.integrate import solve_ivp

# Independent spin-2 tensor construction; no stored data.
I=np.eye(5); Jz=np.diag(np.arange(-2,3)); Jp=np.diag(np.sqrt(6-np.arange(-2,2)*(np.arange(-2,2)+1)),-1)
Jx=(Jp+Jp.T)/2; Jy=(Jp-Jp.T)/(2j)
def total(j): return np.kron(np.kron(j,I),I)+np.kron(np.kron(I,j),I)+np.kron(np.kron(I,I),j)
X,Y,Z=map(total,(Jx,Jy,Jz)); C=X@X+Y@Y+Z@Z
c,W=np.linalg.eigh(C); ci=np.rint(c).astype(int); mask=np.isin(ci,[6,30]); P=W[:,mask]@W[:,mask].conj().T; Q=np.eye(125)-P
k=(ci-6)*(ci-30); l=k*k; t=1-l/99144
assert np.max(abs(c-ci))<1e-10 and mask.sum()==47
assert np.max(abs(X@Y-Y@X-1j*Z))<1e-10
assert np.linalg.norm(P@P-P)<1e-10 and np.linalg.norm(P@Z-Z@P)<1e-10
assert abs(np.trace(P@Z@Z)-270)<1e-9 and abs(np.trace(Z@Z)-750)<1e-9
print('rank, charge moments:',mask.sum(),np.trace(P@Z@Z).real,np.trace(Z@Z).real)
print('projector residual:',np.linalg.norm(P@P-P))
print('220-step operator residual:',np.max(abs(t**220-mask)))
# 8-qubit dilation of a 7-qubit register in the Casimir eigenbasis.
t=np.r_[t,np.zeros(3)]; b=np.sqrt(1-t*t); T=np.diag(t); B=np.diag(b); U=np.block([[T,B],[B,-T]])
rng=np.random.default_rng(47); v=rng.normal(size=125)+1j*rng.normal(size=125); v/=np.linalg.norm(v); x=np.r_[W.conj().T@v,np.zeros(3)]; target=x*np.r_[mask,np.zeros(3)]
for _ in range(220): x=(U@np.r_[x,np.zeros(128)])[:128]
assert np.linalg.norm(U.conj().T@U-np.eye(256))<1e-12 and np.linalg.norm(x-target)<2e-12
print('dilation residual, state residual:',np.linalg.norm(U.conj().T@U-np.eye(256)),np.linalg.norm(x-target))
# Exact scalar variation, gauge normalization and trace identities.
s,Xm,Um,V0,F2,g0,M2,boxs=S.symbols('s X U V0 F2 g0 M2 boxs',real=True); w=S.Rational(47,125); beta=w/(1+4*w); f=S.Rational(9,25)*S.exp(s); A=S.exp(w*s); V=V0*S.exp((1+4*w)*s)
Lm=-A**2*Xm-A**4*Um; trace=-2*A**2*Xm-4*A**4*Um
assert S.simplify(S.diff(Lm,s)-w*trace)==0
assert S.simplify(S.diff(V,s)-(1+4*w)*V)==0
assert S.simplify(S.diff(f,s)-f)==0 and beta==S.Rational(47,313)
assert S.simplify(S.diff(S.log(1/f),s)+1)==0
# Check full field potential variation in two real amplitude representatives.
p,r,m2,zeta,ell,lam,gamma=S.symbols('p r m2 zeta ell lam gamma',real=True)
Up=m2*(p*p+r*r)/2+zeta*ell*r*r/2+lam*(p*p+r*r)**2/4+gamma*p*p*r*r/2
assert S.diff(Up,r).subs(r,0)==0
assert S.simplify(S.diff(Up,r,2).subs(r,0)-(m2+zeta*ell+(lam+gamma)*p*p))==0
# Local U(1) transformation of Dphi, using a spatially varying phase at a point.
v=rng.normal(size=125)+1j*rng.normal(size=125); dv=rng.normal(size=125)+1j*rng.normal(size=125); theta=.37; dtheta=.21; aa=.4; G=np.diag(np.exp(1j*theta*np.diag(Z)))
D=dv-1j*aa*Z@v; Dnew=G@dv+1j*dtheta*Z@G@v-1j*(aa+dtheta)*Z@G@v
assert np.linalg.norm(Dnew-G@D)<1e-11
print('local gauge covariance residual:',np.linalg.norm(Dnew-G@D))
# Nonseparable homogeneous classical truncation (dimensionless units).
# L=1/2 sdot^2 + A^2/2 (pdot^2+rdot^2) + f/2 adot^2 - V - A^4 Up.
# Hamiltonian variables (s,p,r,a, Ps,Pp,Pr,Pa), electric gauge mode, no charged matter in this truncation.
w=float(w); beta=float(beta); mass=.7; gap=2.; la=.3; ga=.4; v0=.1; f0=.36

def terms(y):
    s,p,r,a,ps,pp,pr,pa=y; A=np.exp(w*s); f=f0*np.exp(s); V=v0*np.exp((1+4*w)*s); pot=mass*(p*p+r*r)/2+gap*r*r/2+la*(p*p+r*r)**2/4+ga*p*p*r*r/2
    return A,f,V,pot

def rhs(_,y):
    s,p,r,a,ps,pp,pr,pa=y; A,f,V,pot=terms(y)
    return [ps,pp/A**2,pr/A**2,pa/f,w*(pp*pp+pr*pr)/A**2+pa*pa/(2*f)-(1+4*w)*V-4*w*A**4*pot,-A**4*p*(mass+la*(p*p+r*r)+ga*r*r),-A**4*r*(mass+gap+la*(p*p+r*r)+ga*p*p),0.]

def energy(y):
    s,p,r,a,ps,pp,pr,pa=y; A,f,V,pot=terms(y)
    return ps*ps/2+(pp*pp+pr*pr)/(2*A**2)+pa*pa/(2*f)+V+A**4*pot
for leakage in (0.,.07):
    y0=[.1,.3,leakage,0.,.1,.13,0.,.2]; sol=solve_ivp(rhs,[0,10],y0,rtol=1e-11,atol=1e-13,t_eval=np.linspace(0,10,501)); assert sol.success
    drift=max(abs(energy(y)-energy(y0)) for y in sol.y.T); assert drift<1e-8
    if leakage==0: assert np.max(abs(sol.y[2]))==0
    print('ODE leakage, energy drift, max Q amplitude:',leakage,drift,np.max(abs(sol.y[2])))
print('PASS: exact identities, spin carrier, gauge covariance, dilation, interacting ODE')
