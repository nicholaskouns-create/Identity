#!/usr/bin/env python3
"""Independently validate the published 4-qubit OpenQASM phase/QFT circuit."""
import math,re
from pathlib import Path
import numpy as np
from scipy.linalg import expm
N=16
txt=Path(__file__).with_name("manton_ruback_4qubit.qasm").read_text()
def one(q):
 M=np.zeros((N,N),complex);h=np.array([[1,1],[1,-1]])/math.sqrt(2)
 for z in range(N):
  for b in (0,1):M[(z&~(1<<q))|(b<<q),z]=h[b,(z>>q)&1]
 return M
def controlled(q,r,angle):
 M=np.eye(N,dtype=complex)
 for z in range(N):
  if z&(1<<q) and z&(1<<r):M[z,z]=np.exp(1j*angle)
 return M
def swap(q,r):
 M=np.zeros((N,N),complex)
 for z in range(N):
  dest=z^((1<<q)|(1<<r)) if ((z>>q)&1)!=((z>>r)&1) else z
  M[dest,z]=1
 return M
def lines(name):
 m=re.search(r"gate "+name+r"\b[^\{]*\{([^\}]*)\}",txt)
 assert m,name
 return [s.strip().split("//")[0].strip() for s in m.group(1).splitlines() if s.strip()]
def qft(name):
 A=np.eye(N,dtype=complex)
 for line in lines(name):
  if m:=re.fullmatch(r"h q(\d+);",line): U=one(int(m[1]))
  elif m:=re.fullmatch(r"cp\(([^)]+)\) q(\d+), q(\d+);",line):U=controlled(int(m[2]),int(m[3]),float(m[1]))
  elif m:=re.fullmatch(r"swap q(\d+), q(\d+);",line):U=swap(int(m[1]),int(m[2]))
  else:raise AssertionError(line)
  A=U@A
 return A
def phase(name):
 mask=0;v=np.zeros(N);hits=0
 for line in lines(name):
  if m:=re.fullmatch(r"x q(\d+);",line):mask^=1<<int(m[1])
  elif m:=re.fullmatch(r"ctrl\(3\) @ p\(([^)]+)\) q0, q1, q2, q3;",line):
   hits+=1;v[15^mask]+=float(m[1])
  else:raise AssertionError(line)
 assert mask==0 and hits==16,(name,mask,hits)
 return np.diag(np.exp(1j*v))
Q=qft("qft4");IQ=qft("iqft4");j=np.arange(N)
F=np.exp(2j*math.pi*np.outer(j,j)/N)/math.sqrt(N)
err_q=float(np.max(abs(Q-F)));err_i=float(np.max(abs(IQ-F.conj().T)))
assert err_q<4e-15 and err_i<4e-15,(err_q,err_i)
dt=2/160;dx=.3;kappa=.015;u=-2.4+dx*j
V=np.cosh(u)-1;omega=4*kappa/dx**2*np.sin(math.pi*j/N)**2
Dv=phase("half_potential");Dk=phase("full_kinetic")
assert np.max(abs(Dv-np.diag(np.exp(-.5j*V*dt))))<1e-14
assert np.max(abs(Dk-np.diag(np.exp(-1j*omega*dt))))<1e-14
U=Dv@IQ@Dk@Q@Dv
assert np.max(abs(U.conj().T@U-np.eye(N)))<1e-13
K=np.zeros((N,N))
for j in range(N):
 K[j,j]+=2*kappa/dx**2
 K[j,(j+1)%N]-=kappa/dx**2
 K[j,(j-1)%N]-=kappa/dx**2
H=K+np.diag(V)
psi=np.exp(-.5*((u-.9)/.4)**2+.35j*u);psi/=np.linalg.norm(psi)
exact=expm(-2j*H)@psi;state=psi.copy()
for _ in range(160):state=U@state
err=float(np.linalg.norm(state-exact));assert err<1e-6,err
print("PASS QASM gate matrix; QFT",err_q,"inverse",err_i,"state",err)
