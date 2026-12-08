from collections import Counter
from itertools import product, combinations_with_replacement, permutations
from fractions import Fraction as F
from math import sqrt, fsum
import numpy as np
def spins(weights):
    c=Counter(map(sum,weights)); return [c[j]-c[j+1] for j in range(7)]
rows=[]
for j,(f,s) in enumerate(zip(spins(product(range(-2,3),repeat=3)),spins(combinations_with_replacement(range(-2,3),3)))):
    a=((j*(j+1)-6)*(j*(j+1)-30))**2
    for b,m in [(a,s*(2*j+1)),(a+11664,(f-s)*(2*j+1))]:
        if m: rows.append((j,a,b,m,(1-F(a,99144))*(1-F(b,99144))))
outer=Counter()
for j,a,b,m,t in rows:
    if a: outer[t]+=m
print('outer gains:', sorted(outer.items())); assert sum(outer.values())==78
assert all(0<t<=F(225,289) for t in outer)
for sector in ['R','Q','all']:
    ss=[(m,float(t)) for j,a,b,m,t in rows if (a==0 and b>0 if sector=='R' else a>0 if sector=='Q' else b>0)]
    r=sqrt(sum(m/125 for m,t in ss))
    L=fsum(sqrt(sum(m/125*(1-t)**2*t**(2*n) for m,t in ss)) for n in range(400))
    print(sector, 'r=',r,'L=',L,'ratio=',L/r)
    assert r-1e-14<=L<=sqrt(len(set(t for m,t in ss)))*r+1e-14
m=np.array([1.,0.,-1.]); Jp=np.diag(np.sqrt(2-m[1:]*(m[1:]+1)),1); Jm=Jp.T
J=[(Jp+Jm)/2,(Jp-Jm)/(2j),np.diag(m)]
D=[np.kron(x,np.eye(3))-np.kron(np.eye(3),x.T) for x in J]
C=sum(x@x for x in D); print('principal adjoint + scalar spectrum',np.linalg.eigvalsh(C).round(10)); assert np.allclose(np.linalg.eigvalsh(C),[0,2,2,2,6,6,6,6,6])
m=np.arange(2,-3,-1); jp=np.diag(np.sqrt(6-m[1:]*(m[1:]+1)),1); jm=jp.T; js=[(jp+jm)/2,(jp-jm)/(2j),np.diag(m)]; I=np.eye(5)
J=[np.kron(np.kron(x,I),I)+np.kron(np.kron(I,x),I)+np.kron(np.kron(I,I),x) for x in js]; C=sum(x@x for x in J).real
triples=list(product(range(5),repeat=3)); ix={v:i for i,v in enumerate(triples)}; Pi=np.zeros((125,125))
for i,v in enumerate(triples):
    for p in permutations(range(3)): Pi[ix[tuple(v[k] for k in p)],i]+=1/6
w,V=np.linalg.eigh(C); P=V[:,np.isin(np.rint(w),[6,30])]@V[:,np.isin(np.rint(w),[6,30])].T; P5=Pi@P; A=(C-6*np.eye(125))@(C-30*np.eye(125)); A=A@A; B=A+11664*(np.eye(125)-Pi); S=(np.eye(125)-A/99144)@(np.eye(125)-B/99144)
print('ranks',round(np.trace(P)),round(np.trace(P5)),'norm R',np.linalg.norm(S@(P-P5),2),'norm Q',np.linalg.norm(S@(np.eye(125)-P),2)); assert np.linalg.norm(S@(P-P5)-float(F(15,17))*(P-P5))<1e-10; assert abs(np.linalg.norm(S@(np.eye(125)-P),2)-float(F(225,289)))<1e-12
print('PASS')
