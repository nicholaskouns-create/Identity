#!/usr/bin/env python3
"""Reproduce the Manton-Ruback S^3 validation (SymPy, NumPy, SciPy required).
Collective quantum dynamics is a 4-qubit radius lattice, not full Skyrme QFT.
"""
import json, math
from pathlib import Path
import numpy as np
import sympy as s
from scipy.integrate import quad
from scipy.linalg import expm
from scipy.optimize import minimize_scalar
L,a,u=s.symbols("L a u",positive=True)
e=L/(1+s.cosh(a))+s.cosh(a)/(2*L)
l1,l2,l3=s.symbols("l1 l2 l3")
E=sum(v*v for v in (l1,l2,l3))+l1*l1*l2*l2+l2*l2*l3*l3+l3*l3*l1*l1
R=(l1-l2*l3)**2+(l2-l3*l1)**2+(l3-l1*l2)**2
assert s.expand(E-R-6*l1*l2*l3)==0
assert s.simplify(e.subs(a,0)-(L+1/L)/2)==0
assert s.simplify((6*s.pi**2*(L+1/L)-12*s.pi**2)-6*s.pi**2*(L-1)**2/L)==0
assert s.simplify(s.diff(e,a,2).subs(a,0)-(2-L**2)/(4*L))==0
assert s.simplify(s.diff(e,a,2).subs({a:0,L:s.sqrt(2)}))==0
assert s.simplify(e.subs(s.cosh(a),s.sqrt(2)*L-1)-(s.sqrt(2)-1/(2*L)))==0
cases=[]
for radius in (.6,1.,math.sqrt(2),1.7,2.5,5.):
 for alpha in (0.,.25,.75,1.25):
  f=lambda mu:1/(math.cosh(alpha)-math.sinh(alpha)*math.cos(mu))
  numeric=quad(lambda mu:math.sin(mu)**2*(radius*f(mu)**2+f(mu)**4/radius)/math.pi,0,math.pi,epsabs=1e-12)[0]
  analytic=radius/(1+math.cosh(alpha))+math.cosh(alpha)/(2*radius)
  assert abs(numeric-analytic)<3e-11
  cases.append(abs(numeric-analytic))
for radius in (.8,1.,1.2,math.sqrt(2),1.5,2.,3.,6.):
 func=lambda b:radius/(1+math.cosh(b))+math.cosh(b)/(2*radius)
 opt=minimize_scalar(func,bounds=(0,4),method="bounded")
 minimum=(radius+1/radius)/2 if radius<=math.sqrt(2) else math.sqrt(2)-1/(2*radius)
 assert abs(opt.fun-minimum)<3e-8
# Four-qubit quantum model: u=ln(L), 16 periodic samples.
N=16; extent=2.4; dx=2*extent/N; kappa=.015; T=2.
grid=np.linspace(-extent,extent,N,endpoint=False); V=np.cosh(grid)-1
K=np.zeros((N,N))
for j in range(N):
 K[j,j]+=2*kappa/dx**2
 K[j,(j+1)%N]-=kappa/dx**2
 K[j,(j-1)%N]-=kappa/dx**2
H=K+np.diag(V); spectrum=np.linalg.eigvalsh(H)
assert spectrum[0]>0
state=np.exp(-.5*((grid-.9)/.4)**2+.35j*grid); state/=np.linalg.norm(state)
exact=expm(-1j*H*T)@state
F=np.fft.fft(np.eye(N),norm="ortho")
omega=4*kappa/dx**2*np.sin(np.pi*np.arange(N)/N)**2
assert np.max(abs(F.conj().T@np.diag(omega)@F-K))<1e-12
errors={}
for nsteps in (20,40,80,160,320):
 dt=T/nsteps; half=np.exp(-.5j*V*dt)
 kinetic=F.conj().T@np.diag(np.exp(-1j*omega*dt))@F
 psi=state.copy()
 for _ in range(nsteps):psi=half*(kinetic@(half*psi))
 errors[nsteps]=float(np.linalg.norm(psi-exact))
 assert abs(np.vdot(psi,psi).real-1)<1e-10
assert errors[160]<1e-6
assert 3.5<errors[40]/errors[80]<4.5
out={"quadrature_cases":len(cases),"max_quadrature_error":max(cases),
 "conformal_radius":math.sqrt(2),"quantum_dim":N,
 "trotter_errors":errors,"final_probability_L1":float(np.sum(abs(abs(psi)**2-abs(exact)**2)))}
print(json.dumps(out,indent=2))
