import numpy as np
from scipy.linalg import eigh,eigvals
from scipy.optimize import brentq
kb=8.617333262e-5; lam=47/78; EF=.40582; mu=.1
def kernel(T,E,W=np.inf,lam=lam,mu=mu,N=256,source=False):
    p=np.pi*kb*T; w=p*(2*np.arange(N)+1)
    km=lam*E**2/(E**2+(w[:,None]-w)**2); kp=lam*E**2/(E**2+(w[:,None]+w)**2)
    Z=np.ones(N)
    for i in range(300):
        h=2/np.pi*np.arctan(W/(w*Z)); new=1+p/w*((km-kp)@h)
        if np.max(abs(new-Z))<1e-12: Z=new;break
        Z=(Z+new)/2
    else: raise ValueError('Z failed')
    h=2/np.pi*np.arctan(W/(w*Z)); cut=(w<10*E).astype(float)
    d=np.sqrt(p*h/(w*Z)); B=d[:,None]*(km+kp)*d[None,:]
    if source:return B-2*mu*d[:,None]*(cut*d)[None,:],B,d,cut
    return B-2*mu*np.outer(d*cut,d*cut),B,d,cut
def rho(T,E,W=np.inf,lam=lam,mu=mu,N=256,source=False,boost=1):
    K,B,d,c=kernel(T,E,W,lam,mu,N,source); K=K+(boost-1)*B
    return (max(eigvals(K).real) if source else eigh(K,subset_by_index=[N-1,N-1],eigvals_only=True)[0])
for N in (128,256,512):
    print('source',N,brentq(lambda T:rho(T,.15,N=N,source=True)-1,30,75),flush=True)
for E in (.15,.3,.6,.949):
    for W in (np.inf,EF):
        K,B,d,c=kernel(310,E,W,N=256)
        rr=rho(310,E,W); amp=brentq(lambda b:rho(310,E,W,boost=b)-1,.1,10)
        tc=brentq(lambda T:rho(T,E,W)-1,5,700)
        print('E W Tc rho boost eta',E,W,tc,rr,amp,lam*E/EF,flush=True)
for N in (128,256,512):
    print('finite conv',N,rho(310,.949,EF,N=N),brentq(lambda b:rho(310,.949,EF,N=N,boost=b)-1,.1,5),flush=True)
for E in (.15,.949):
    for W in (np.inf,EF):
        ll=brentq(lambda l:rho(310,E,W,lam=l)-1,.1,12)
        print('lambda needed',E,W,ll,ll/(1+ll),flush=True)
print('BKT',EF/(8*(1+lam)*kb),310*8*(1+lam)*kb/EF,'forward K',lam/(2+3*lam)*.15/kb,'forward energy',310*kb*(2+3*lam)/lam)
