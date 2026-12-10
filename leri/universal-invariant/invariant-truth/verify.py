"""Independent E47 checks; Python 3, NumPy, SciPy, SymPy. No hardware."""
import math, itertools, json
from collections import Counter
from fractions import Fraction as F
import numpy as np
import sympy as s
from scipy.linalg import expm
def main():
    x=s.symbols('x'); nodes=[0,2,6,12,20,30,42]
    p=x*(x-2)*(x-12)*(x-20)*(x-31)*(x-42)/1814400
    K=(x-6)*(x-30); m=s.prod(x-c for c in nodes)
    assert [p.subs(x,c) for c in nodes]==[0,0,1,0,0,1,0]
    assert s.rem(p*p-p,m,x)==s.rem(K*p,m,x)==0
    a={0:1}; ranks=[]
    for n in range(1,9):
        b=Counter()
        for j,v in a.items():
            for l in range(abs(j-2),j+3): b[l]+=v
        a=b
        assert sum((2*j+1)*v for j,v in a.items())==5**n
        if n>=3: ranks.append(5*a[2]+11*a[5])
    assert ranks==[47,190,886,3940,17745,79980]
    eig=[(c-6)**2*(c-30)**2 for c in nodes if c not in (6,30)]
    assert max(abs(1-F(l,99144)) for l in eig)==F(15,17)
    assert all((p and (p or q))==p for p,q in itertools.product([False,True],repeat=2))
    for a in range(101):
        for b in range(1,101): assert math.gcd(a,b)==math.gcd(b,a%b)
    W=np.array([[pow(3,j*k,11) for k in range(5)] for j in range(5)])
    Wi=np.array([[9*pow(3,-j*k,11)%11 for k in range(5)] for j in range(5)])
    assert np.array_equal(W@Wi%11,np.eye(5,dtype=int))
    L=2*np.eye(5)-np.roll(np.eye(5),1,0)-np.roll(np.eye(5),-1,0)
    P=np.ones((5,5))/5; T=np.eye(5)-.25*L
    D=np.exp(2j*np.pi*np.outer(np.arange(5),np.arange(5))/5)/np.sqrt(5)
    d=np.array([[-1,1,0],[0,-1,1],[1,0,-1]])
    H=d@d.T; M=np.array([[.8,.2],[.4,.6]]); Pm=np.tile([2/3,1/3],(2,1))
    P0=np.array([[F(1,2),F(1,2),0,0],[F(1,2),F(1,2),0,0],[0,0,F(1,2),F(1,2)],[0,0,F(1,2),F(1,2)]],dtype=object)
    P1=np.full((4,4),F(1,4),dtype=object)
    assert np.array_equal(P1@P0,P1) and np.array_equal(P0@P1,P1)
    out=dict(ranks=ranks,residual220=float(F(15,17)**220),boolean_cases=4,gcd_cases=10100,ntt_exact=True,conditional_tower_exact=True,graph=float(np.linalg.norm(P@T-P)),graph_limit=float(np.linalg.norm(np.linalg.matrix_power(T,100)-P)),fourier=float(np.linalg.norm(D@L@D.conj().T-np.diag(2-2*np.cos(2*np.pi*np.arange(5)/5)))),hodge=float(np.linalg.norm(H@np.ones(3))),hodge_limit=float(np.linalg.norm(expm(-10*H)-np.ones((3,3))/3)),markov=float(np.linalg.norm(Pm@M-Pm)),markov_limit=float(np.linalg.norm(np.linalg.matrix_power(M,40)-Pm)))
    assert max(out[k] for k in ('graph','graph_limit','fourier','hodge','hodge_limit','markov','markov_limit'))<1e-10
    print(json.dumps(out,indent=2))
if __name__=='__main__': main()
