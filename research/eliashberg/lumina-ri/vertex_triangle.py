import numpy as np
from scipy.integrate import quad
kb=8.617333262e-5; lam=47/78; W=.40582; T=310.; p=np.pi*kb*T
def integ(a,b):
    if a==b: return -2*W/(a*a+W*W)
    return 2*(np.arctan(W/b)-np.arctan(W/a))/(b-a)
def vertex(E,n,m,N):
    l=np.arange(-N,N); w=p*(2*l+1); v=w+2*p*(m-n)
    if n==m: J=-2*W/(w*w+W*W)
    else: J=2*(np.arctan(W/v)-np.arctan(W/w))/(v-w)
    return kb*T*np.sum(lam*E**2/(E**2+(p*(2*n+1)-w)**2)*J)
for E in (.15,.3,.6,.949):
    print(E,[(m,vertex(E,0,m,4096)) for m in (0,1,-1,2)])
for n in (256,1024,4096): print('conv',n,vertex(.949,0,0,n),vertex(.949,0,-1,n))
for a,b in [(p,p),(p,3*p),(p,-p)]:
    x=quad(lambda xi: np.real(1/((1j*a-xi)*(1j*b-xi))),-W,W,epsabs=1e-10)[0]; print('quadrature',a,b,x,integ(a,b)); assert abs(x-integ(a,b))<1e-10
