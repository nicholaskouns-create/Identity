#!/usr/bin/env python3
"""Accordant–HKT–E47 symbolic and finite quantum checks (no quantum-gravity hardware)."""
import json
from collections import Counter
import numpy as np
import sympy as sp
from scipy.linalg import expm

t,x=sp.symbols("t x",real=True)
m,hbar,c,beta,K0=sp.symbols("m hbar c beta Lambda_K",positive=True)
rho=sp.Function("rho",positive=True)(t,x)
s=sp.Function("s")(t,x); S=-m*c**2*t+s
Lkg=(hbar**2*sp.diff(rho,t)**2/(4*rho)+rho*sp.diff(S,t)**2)/(2*m*c**2)-(hbar**2*sp.diff(rho,x)**2/(4*rho)+rho*sp.diff(S,x)**2)/(2*m)-m*c**2*rho/2
Lgal=-rho*sp.diff(s,t)-rho*sp.diff(s,x)**2/(2*m)-hbar**2*sp.diff(rho,x)**2/(8*m*rho)
rem=(rho*sp.diff(s,t)**2+hbar**2*sp.diff(rho,t)**2/(4*rho))/(2*m*c**2)
assert sp.simplify(Lkg-Lgal-rem)==0

r=sp.Function("r",positive=True)(t,x)
phase=sp.Function("S")(t,x);psi=sp.Function("psi")(t,x)
lam=sp.Function("lam")(t,x); f=sp.Function("f")(t,x)
U=sp.Function("U")
L=-r*sp.diff(phase,t)-r*sp.diff(phase,x)**2/2-U(r)-sp.diff(r,x)**2/(8*r)-beta*(K0-psi)**2+lam*(psi-f-sp.diff(r*sp.diff(phase,x),x))
Epsi=sp.euler_equations(L,psi,[t,x])[0].lhs
Elam=sp.euler_equations(L,lam,[t,x])[0].lhs
ES=sp.euler_equations(L,phase,[t,x])[0].lhs
assert sp.simplify(Epsi.subs(lam,-2*beta*(K0-psi)))==0
assert sp.simplify(Elam-(psi-f-sp.diff(r*sp.diff(phase,x),x)))==0
cont=sp.diff(r,t)+sp.diff(r*sp.diff(phase-2*beta*psi,x),x)
assert sp.simplify(ES.subs(lam,-2*beta*(K0-psi)).doit()-cont)==0

a,b,ap,bp,N,M,Np,Mp=sp.symbols("a b ap bp N M Np Mp",real=True)
q=b*b-a*a;e=sp.Matrix([a,b]); n=sp.Matrix([b,a])/sp.sqrt(q)
J=n.jacobian([a,b]);dn=J*sp.Matrix([ap,bp])
dN=J*(Np*n+N*dn);dM=J*(Mp*n+M*dn)
assert sp.simplify(M*dN-N*dM-(M*Np-N*Mp)*e/q)==sp.zeros(2,1)

mult=Counter(j for l in range(5) for j in range(abs(l-2),l+3))
a_values=[((j*(j+1)-6)*(j*(j+1)-30))**2 for j in range(7)]
A=np.repeat(a_values,[mult[j]*(2*j+1) for j in range(7)])
P=A==0
assert A.size==125 and P.sum()==47
assert min(A[~P])==11664 and max(A)==186624
G=1-A/99144; assert abs(max(abs(G[~P]))-15/17)<1e-15
Uphase=np.exp(-.3j*A/max(A))
uerr=float(max(abs(abs(Uphase)**2-1)))
assert uerr<1e-14 and max(abs(Uphase[P]-1))==0
ratios=[sp.sqrt(sp.Rational(v,11664)) for v in a_values]
assert ratios==[sp.Rational(5,3),sp.Rational(28,27),0,1,sp.Rational(35,27),0,4]

sx=np.array([[0,1],[1,0]],complex);sy=np.array([[0,-1j],[1j,0]],complex);sz=np.diag([1.,-1.])
bnum=.37; C0=sx@sy-sy@sx;X=sz@sy-sy@sz;Y=sz@sx-sx@sz
max_error=0.;max_anom=0.
for eigen in np.unique(A)/max(A):
    H1=sx+bnum*eigen*sz;H2=sy+bnum*eigen*sx
    residual=H1@H2-H2@H1-C0
    expected=bnum*eigen*X+(bnum*eigen)**2*Y
    max_error=max(max_error,float(np.linalg.norm(residual-expected,2)))
    max_anom=max(max_anom,float(np.linalg.norm(residual,2)))
assert max_error<1e-14
P2=np.diag([1.,0.]);Pfull=np.kron(np.eye(2),P2)
Vsafe=np.kron(sx,P2)+np.kron(sz,np.eye(2)-P2)
Vmix=np.kron(sx,sx)
assert np.linalg.norm(Vsafe@Pfull-Pfull@Vsafe,2)==0
assert abs(np.linalg.norm(Vmix@Pfull-Pfull@Vmix,2)-1)<1e-14
psi0=np.array([1,0,0,0],complex)
survival=lambda H:float(np.linalg.norm(Pfull@expm(-.7j*H)@psi0)**2)
assert abs(survival(Vsafe)-1)<1e-14
assert abs(survival(Vmix)-.5849835714501204)<1e-13
print(json.dumps({"kg_polar_limit":"PASS","accordant_variational_constraints":"PASS",
"hypersurface_1d_bracket":"PASS","carrier":125,"protected_kernel":47,
"contraction_ratio":"15/17","unitary_residual":uerr,
"finite_anomaly_decomposition_residual":max_error,"complement_anomaly_norm":max_anom,
"safe_survival":survival(Vsafe),"mixed_survival":survival(Vmix),
"mass_ratios_by_casimir_sector":[str(a) for a in ratios],
"evidence_boundary":"Symbolic and finite matrix tests only; interacting quantum-gravity closure unproven"},indent=2))
