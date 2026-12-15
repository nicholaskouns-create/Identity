import numpy as np, json
from pathlib import Path
from scipy.optimize import brentq
KB=8.617333262e-5

def f(E,T): return np.tanh(E/(2*KB*T))/E if E else 1/(2*KB*T)
def gap(T,Tp,Eg):
    if T>=Tp:return 0.
    rhs=f(0,Tp)+f(Eg,Tp)
    return brentq(lambda d:f(d,T)+f(np.hypot(Eg,d),T)-rhs,0,2,xtol=1e-14)
def D(T,Tp,Eg,a):
    d=gap(T,Tp,Eg)
    return d*d*(f(d,T)-f(np.hypot(Eg,d),T))*a*a/8

def bdg(T,Tp,Eg,a,N,Q):
    k=np.arange(N)*2*np.pi/N-np.pi; x,y=np.meshgrid(k,k,indexing='ij'); d=gap(T,Tp,Eg)
    def h(x,y):
        th=a*(np.cos(x)+np.cos(y)); H=np.zeros((N,N,2,2)); H[...,0,0]=Eg*(1+np.cos(th))/2; H[...,1,1]=Eg*(1-np.cos(th))/2; H[...,0,1]=H[...,1,0]=Eg*np.sin(th)/2; return H
    H=np.zeros((N,N,4,4));H[...,:2,:2]=h(x+Q/2,y);H[...,2:,2:]=-h(x-Q/2,y);H[...,:2,2:]=H[...,2:,:2]=d*np.eye(2)
    eig=np.linalg.eigvalsh(H); return -KB*T*np.mean(np.sum(np.logaddexp(eig/(2*KB*T),-eig/(2*KB*T)),axis=-1))
rows=[]
for Tp in (310,350,400,500,640):
 for a in (0,1,2,3):
  Eg=.949; T=310; d=gap(T,Tp,Eg); stiff=D(T,Tp,Eg,a); tb=brentq(lambda t:D(t,Tp,Eg,a)-2*KB*t/np.pi,1e-4,Tp) if a else 0.
  rows.append(dict(Tpair=Tp,a=a,gap_meV=d*1000,D310_meV=stiff*1000,TBKT_K=tb))
checks=[]
for N in (16,32,64):
 for q in (.01,.003,.001):
  T=310;Tp=400;Eg=.949;a=2; exact=D(T,Tp,Eg,a); num=(bdg(T,Tp,Eg,a,N,q)+bdg(T,Tp,Eg,a,N,-q)-2*bdg(T,Tp,Eg,a,N,0))/q**2
  checks.append(dict(N=N,q=q,analytic=exact,numeric=num,relative=abs(num-exact)/exact))
assert checks[-1]['relative']<1e-5
assert D(310,400,.949,0)==0
a=2.;k=np.arange(64)*2*np.pi/64; x,y=np.meshgrid(k,k); q=.001
th1=a*(np.cos(x+q/2)+np.cos(y));th2=a*(np.cos(x-q/2)+np.cos(y));metric=np.mean((1-np.cos((th1-th2)/2)**2)/q**2);assert abs(metric-a*a/8)<1e-6
req=2*KB*310/np.pi
thresholds=[dict(Tpair=t,a_required=np.sqrt(req/D(310,t,.949,1))) for t in (350,400,500,640)]
r=dict(model='uniform constrained pair-transfer mean field; flat two-orbital bands; fixed mu=0; Eg=.949 eV',required_meV=req*1000,rows=rows,checks=checks,metric_check=metric,thresholds=thresholds)
print(json.dumps(r,indent=2));Path(__file__).with_name('results.json').write_text(json.dumps(r,indent=2)+'\n')
