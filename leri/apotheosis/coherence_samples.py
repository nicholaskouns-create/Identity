from collections import Counter
from itertools import product, combinations_with_replacement
import numpy as np
from scipy.optimize import minimize_scalar

def spins(states):
    c=Counter(map(sum,states)); return [c[j]-c[j+1] for j in range(7)]
A,B=Counter(),Counter()
for j,(f,s) in enumerate(zip(spins(product(range(-2,3),repeat=3)),spins(combinations_with_replacement(range(-2,3),3)))):
    a=((j*(j+1)-6)*(j*(j+1)-30))**2; d=2*j+1
    A[a]+=d*f; B[a]+=d*s; B[a+11664]+=d*(f-s)
for name,S in [('A',+A),('B',+B)]:
    keys=sorted(k for k in S if k); a=np.array(keys)/11664; m=len(a)
    assert sum(S.values())==125 and keys[0]==11664 and keys[-1]==186624
    def inverse_rows(delta):
        z=np.exp(-2*a*delta)
        return np.array([np.polynomial.polynomial.polyfromroots(np.delete(z,i))/np.prod(z[i]-np.delete(z,i)) for i in range(m)])
    def objective(delta): return np.max(np.sum(abs(inverse_rows(delta)),axis=1))
    grid=np.geomspace(.001,1,400); k=np.argmin([objective(t) for t in grid]); assert 0<k<len(grid)-1
    opt=minimize_scalar(objective,bounds=(grid[k-1],grid[k+1]),method='bounded',options={'xatol':1e-13}); assert opt.success
    delta=opt.x; z=np.exp(-2*a*delta); V=z[None,:]**np.arange(m)[:,None]; R=inverse_rows(delta); bound=objective(delta)
    assert np.max(abs(R@V-np.eye(m)))<1e-6
    b=np.array([S[k]/S[0] for k in keys]); h=V@b; eps=1e-10
    i=np.argmax(np.sum(abs(R),axis=1)); noise=eps*np.sign(R[i]); err=R@(h+noise)-b
    assert np.max(abs(err))<=eps*bound+1e-7
    print(name,'delta',delta,'bound',bound,'inverse residual',np.max(abs(R@V-np.eye(m))),'noise error',np.max(abs(err)),'predicted',eps*bound)
