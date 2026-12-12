import numpy as np
N=7
OMEGA=47/125
def ry(s,q,a):
    t=np.moveaxis(s.reshape((2,)*N),q,0).copy()
    x,y=t[0].copy(),t[1].copy()
    c,h=np.cos(a/2),np.sin(a/2)
    t[0]=c*x-h*y;t[1]=h*x+c*y
    return np.moveaxis(t,0,q).reshape(-1)
def crz(s,i,j,a):
    t=s.reshape((2,)*N).copy();idx=[slice(None)]*N;idx[i]=1;idx[j]=0
    t[tuple(idx)]*=np.exp(-.5j*a);idx[j]=1;t[tuple(idx)]*=np.exp(.5j*a)
    return t.reshape(-1)
def circuit(x,theta):
    # Lag graph; edges connect adjacent temporal observations, not assumed power lines.
    s=np.zeros(1<<N,complex);s[0]=1
    for i in range(N):s=ry(s,i,float(x[i])+theta[0])
    for i in range(N-1):s=crz(s,i,i+1,theta[1])
    for i in range(N):s=ry(s,i,theta[2])
    prob=np.abs(s.reshape((2,)*N))**2
    z=np.array([prob.take(0,axis=i).sum()-prob.take(1,axis=i).sum() for i in range(N)])
    return z,float(abs(np.vdot(s,s)-1))
def pred(x,theta):
    z,norm=circuit(x,theta)
    return float(np.dot(z,np.linspace(-1,1,N))/N+theta[3]),norm
def coherence(a,b):return float(1-np.linalg.norm(a-b)/(np.linalg.norm(b)+1e-12))
def step(x,y,t):
    # Online gradient on squared CAISO demand residual, after reveal only.
    def loss(p):return (pred(x,p)[0]-y)**2
    h=1e-4;g=np.array([(loss(t+np.eye(4)[i]*h)-loss(t-np.eye(4)[i]*h))/(2*h) for i in range(4)])
    candidate=np.clip(t-.025*g,-2.5,2.5)
    c=coherence(candidate,t)
    return (candidate if c>=OMEGA else t),c,c>=OMEGA

