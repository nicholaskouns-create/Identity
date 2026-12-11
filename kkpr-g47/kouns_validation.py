"""Kouns field equations: deterministic independent computational checks.
Run: python kouns_validation.py [output_directory]. CPU statevector, not QPU.
Dependencies: numpy scipy sympy matplotlib. No internet required.
"""
import os, sys, json, platform
os.environ['OPENBLAS_NUM_THREADS']='1'; os.environ['OMP_NUM_THREADS']='1'
from pathlib import Path
import numpy as np, scipy, sympy as s
from scipy.linalg import eigh, expm
from scipy.integrate import solve_ivp
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
out=Path(sys.argv[1] if len(sys.argv)>1 else '.'); out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(47125); checks={}; results={}
def test(name,value,tol):
    value=float(value); checks[name]={'residual':value,'tolerance':tol,'pass':bool(value<=tol)}
def norm(x): return np.linalg.norm(x)
# Exact symbolic identities, generic FLRW Bianchi/constraint identity.
x,F,k,V,T,g=s.symbols('x F k V T g', nonzero=True)
p=x*(x-2)*(x-12)*(x-20)*(x-31)*(x-42)/s.Integer(1814400)
nodes=[0,2,6,12,20,30,42]; target=[0,0,1,0,0,1,0]
assert [p.subs(x,i) for i in nodes]==target
assert s.simplify((k*T-k*V*g)/F+(k*V/F)*g-k*T/F)==0
G=s.diag(*s.symbols('G0:4')); TT=s.diag(*s.symbols('T0:4')); metric=s.diag(-1,1,1,1); DD=s.diag(*s.symbols('D0:4')); tr=lambda A:s.trace(metric*A)
R,B=s.symbols('R B'); trres=tr(F*G-k*TT+k*V*metric-DD).subs({G[0,0]:R+G[1,1]+G[2,2]+G[3,3],DD[0,0]:3*B+DD[1,1]+DD[2,2]+DD[3,3]})
assert s.simplify(trres-(-F*R-k*tr(TT)+4*k*V+3*B))==0
h,v,a,b,f,fp,fpp,u,up=s.symbols('h v a b f fp fpp u up') # a=Hdot, b=phiddot
constraint=3*f*h*h-k*(v*v/2+u)+3*h*fp*v
cdot=sum(s.diff(constraint,var)*rate for var,rate in [(f,fp*v),(h,a),(v,b),(u,up*v),(fp,fpp*v)])
ray=2*f*a+k*v*v+fpp*v*v+fp*b-h*fp*v
scalar=k*(b+3*h*v+up)-3*fp*(a+2*h*h)
assert s.expand(cdot-3*h*ray+v*scalar)==0
for name in ['projector polynomial exact','normalization exact','metric trace exact','FLRW constraint propagation exact']:test(name,0,0)
# Actual spin-2 matrices, not a supplied diagonal spectrum.
m=np.arange(-2,3); Jp=np.zeros((5,5));
for i in range(4): Jp[i+1,i]=np.sqrt(6-m[i]*(m[i]+1))
Jm=Jp.T; js=[(Jp+Jm)/2,(Jp-Jm)/(2j),np.diag(m)]; I5=np.eye(5); I=np.eye(125)
J=[np.kron(np.kron(j,I5),I5)+np.kron(np.kron(I5,j),I5)+np.kron(np.kron(I5,I5),j) for j in js]
C=sum(j@j for j in J).real
lam,W=eigh(C); rounded=np.rint(lam).astype(int); test('Casimir integer spectrum',max(abs(lam-rounded)),1e-10)
mult={str(j):int(sum(rounded==j)) for j in nodes}; assert list(mult.values())==[1,9,25,28,27,22,13]
K=(C-6*I)@(C-30*I); core=np.isin(rounded,[6,30]); P=W[:,core]@W[:,core].T; Q=I-P
Ppoly=C@(C-2*I)@(C-12*I)@(C-20*I)@(C-31*I)@(C-42*I)/1814400
K2=K@K; A=I-K2/99144; r=15/17
for name,val,tol in [('projector idempotence',norm(P@P-P),1e-12),('selector annihilation relative',norm(K@P)/norm(K),1e-12),('polynomial projector',norm(P-Ppoly),1e-10),('collective symmetry',max(norm(P@j-j@P) for j in J),1e-11),('contraction spectral radius',abs(np.max(abs(eigh(A-P,eigvals_only=True)))-r),1e-12)]:test(name,val,tol)
k2=(rounded-6)**2*(rounded-30)**2; gap=int(min(k2[k2>0])); top=int(max(k2)); assert (sum(core),gap,top)==(47,11664,186624)
results['spectral']={'multiplicities':mult,'rank':int(sum(core)),'occupancy':47/125,'gap':gap,'max':top,'epsilon':1/99144,'rate':r,'bound_220':r**220,'trace_C':float(np.trace(C)),'trace_C2':float(np.trace(C@C))}
# Encoded 7-system-qubit + 1 ancilla dilation. Unused 3 states identity in A.
# Construct via spectral calculus to avoid roundoff at eigenvalues +/-1.
alpha=1-k2/99144; beta=np.sqrt(np.maximum(0,1-alpha**2)); A7=np.eye(128); B7=np.zeros((128,128)); A7[:125,:125]=(W*alpha)@W.T; B7[:125,:125]=(W*beta)@W.T
U=np.block([[A7,-B7],[B7,A7]]); test('8-qubit dilation unitarity Frobenius',norm(U.T@U-np.eye(256)),1e-11)
psi=rng.normal(size=125)+1j*rng.normal(size=125);psi/=norm(psi); psi7=np.r_[psi,np.zeros(3)]; y=U@np.r_[psi7,np.zeros(128)]
test('ancilla zero branch vs contraction',norm(y[:125]-A@psi),1e-12);test('unused code leakage',norm(y[[125,126,127,253,254,255]]),1e-12)
# Repeated success branch (unnormalized); use spectral coordinates for stable tiny residual.
z=W.T@psi; steps=np.arange(221); weights=np.array([sum(abs(z[~core]*alpha[~core]**n)**2) for n in steps]); final=np.linalg.matrix_power(A,220)@psi
bound=r**220*norm(Q@psi); test('220-step contraction inequality excess',max(0,norm(Q@final)-bound),1e-12)
# CPTP repair channel: preserve all core states; reset lost population to one core eigenstate.
# In eigenbasis M0=diag(alpha), Mj=sqrt(1-alpha_j^2)|core0><j|.
c0=int(np.flatnonzero(core)[0]); rho=np.outer(z,z.conj()); aouter=np.outer(alpha,alpha); completeness=alpha**2+(1-alpha**2)*(~core); test('Kraus completeness',max(abs(completeness-1)),1e-14)
pops=[]; traces=[]
for n in steps:
    pops.append(float(np.trace(rho[np.ix_(core,core)]).real)); traces.append(float(np.trace(rho).real));
    loss=np.dot(1-alpha**2,rho.diagonal().real);rho=aouter*rho;rho[c0,c0]+=loss
# compare channel core population to unnormalized complement norm
# positivity verified final plus representative intermediate state via eigenvalues
rho1=aouter*np.outer(z,z.conj());rho1[c0,c0]+=np.dot(1-alpha**2,abs(z)**2)
test('channel positivity negative part',max(0,-eigh(rho1,eigvals_only=True)[0],-eigh(rho,eigvals_only=True)[0]),1e-12)
test('channel trace drift',max(abs(np.array(traces)-1)),1e-12); test('channel occupation identity',max(abs(np.array(pops)-(1-weights))),1e-12)
results['quantum']={'qubits_system':7,'qubits_dilation':8,'input_core_population':pops[0],'success_probability_one_step':float(norm(y[:128])**2),'residual_220':float(norm(Q@final)),'bound_for_input_220':float(bound),'channel_core_population_220':pops[-1],'complement_weight_220_spectral':float(weights[-1])}
# Moving projector, arbitrary anti-Hermitian generator; verify transport + covariant derivative.
M=rng.normal(size=(125,125)); X=(M-M.T)/norm(M-M.T); t=.7; O=expm(t*X); Pt=O@P@O.T; Pd=X@Pt-Pt@X; B=Pd@Pt-Pt@Pd
for name,val in [('moving idempotence',norm(Pt@Pt-Pt)),('Kato derivative identity',norm(Pd-(B@Pt-Pt@B))),('transport intertwining',norm(Pt@O-O@P)),('protected transport leakage',norm((I-Pt)@O@P))]:test(name,val,1e-11)
# FLRW nonminimal scalar, kappa=1. Integrate independent evolution eqs, monitor Hamiltonian constraint.
def integrate(rtol):
    def rhs(t,y):
        phi,v,h,loga=y; f=1+.2*phi**2; fp=.4*phi; fpp=.4; up=.49*phi
        hd,vd=np.linalg.solve([[2*f,fp],[-3*fp,1]],[-v*v-fpp*v*v+h*fp*v,-3*h*v-up+6*fp*h*h]); return [v,vd,hd,h]
    phi=.4;v=.15; f=1+.2*phi**2; fp=.4*phi; pot=.1+.245*phi**2; h=(-3*fp*v+np.sqrt((3*fp*v)**2+12*f*(.5*v*v+pot)))/(6*f)
    ts=np.linspace(0,10,501); sol=solve_ivp(rhs,(0,10),[phi,v,h,0],t_eval=ts,rtol=rtol,atol=rtol*.01,method='DOP853'); assert sol.success
    ph,v,h,la=sol.y; f=1+.2*ph**2; residual=3*f*h*h-(.5*v*v+.1+.245*ph**2)+3*h*.4*ph*v
    return ts,sol.y,residual
Tt,ys,res=integrate(1e-11); _,yc,rc=integrate(1e-7); test('FLRW constraint max absolute',max(abs(res)),1e-9)
results['FLRW']={'parameters':{'kappa':1,'xi':.2,'mass':.7,'V0':.1},'constraint_max_fine':float(max(abs(res))),'constraint_max_coarse':float(max(abs(rc))),'final_state_difference':float(norm(ys[:,-1]-yc[:,-1]))}
# Dirac quantum Hamiltonian in standard representation, 2 qubits.
sx=np.array([[0,1],[1,0]]); sy=np.array([[0,-1j],[1j,0]]); sz=np.diag([1,-1]); Id=np.eye(2); al=[np.kron(sx,j) for j in [sx,sy,sz]]; bet=np.kron(sz,Id); I4=np.eye(4)
ps=np.array([.13,-.07,.11]); mass=1.2+.35*.4; HD=sum(p*j for p,j in zip(ps,al))+mass*bet; E=np.sqrt(ps@ps+mass**2)
test('Dirac dispersion matrix',norm(HD@HD-E**2*I4),1e-12); UD=expm(-1j*HD*1.7); test('Dirac unitary',norm(UD.conj().T@UD-I4),1e-12)
ratios=[];errs=[]
for ratio in [0.2,.1,.05,.025]:
    pp=mass*ratio; exact=np.sqrt(mass**2+pp**2)-mass; nr=pp**2/(2*mass);ratios.append(ratio);errs.append(abs(exact-nr))
results['Dirac']={'mass_eff':mass,'eigenvalues':eigh(HD,eigvals_only=True).tolist(),'NR_error_ratios':(np.array(errs[:-1])/errs[1:]).tolist()}; test('Dirac NR fourth order ratio deviation',max(abs(np.array(errs[:-1])/errs[1:]-16)),.5)
# Periodic 1-D Schrödinger-Poisson analog, neutralized zero mode. Not isolated 3D SN.
N=256; L=20.; dx=L/N; xx=np.arange(N)*dx-L/2; kk=2*np.pi*np.fft.fftfreq(N,dx); ksq=kk**2; wave=np.exp(-xx**2/2).astype(complex);wave/=np.sqrt(dx*np.sum(abs(wave)**2))
def potential(w):
    den=np.fft.fft(abs(w)**2); ph=np.zeros(N,complex);ph[1:]=-den[1:]/ksq[1:];return np.fft.ifft(ph).real
def energy(w):return float(dx*np.sum(abs(np.fft.ifft(1j*kk*np.fft.fft(w)))**2)/2+dx*np.sum(potential(w)*abs(w)**2)/2)
def sn(dt):
    w=wave.copy(); e0=energy(w); maxnorm=0; maxe=0; kinetic=np.exp(-.5j*ksq*dt)
    for j in range(round(1/dt)):
        w*=np.exp(-.5j*dt*potential(w));w=np.fft.ifft(kinetic*np.fft.fft(w));w*=np.exp(-.5j*dt*potential(w));maxnorm=max(maxnorm,abs(dx*np.sum(abs(w)**2)-1));maxe=max(maxe,abs(energy(w)-e0))
    ph=potential(w); rr=np.fft.ifft(-ksq*np.fft.fft(ph)).real-(abs(w)**2-np.mean(abs(w)**2));return w,maxnorm,maxe,max(abs(rr))
w1,n1,e1,p1=sn(.01);w2,n2,e2,p2=sn(.005);w3,n3,e3,p3=sn(.0025)
test('Schrodinger-Poisson norm drift',n3,1e-11);test('Poisson residual',p3,1e-10);test('split-step refinement ratio deviation',abs(norm(w1-w2)/norm(w2-w3)-4),.1)
results['Schrodinger_Poisson']={'norm_drift':n3,'energy_drift':e3,'energy_drift_coarse':e1,'poisson_residual':p3,'refinement_ratio':float(norm(w1-w2)/norm(w2-w3))}
# plots
plt.rcParams.update({'font.size':10,'axes.spines.top':False,'axes.spines.right':False,'figure.dpi':160})
fig,ax=plt.subplots(figsize=(7,3.1)); ax.semilogy(steps,np.sqrt(weights),label='Complement amplitude (spectral)');ax.semilogy(steps,r**steps*norm(Q@psi),'--',label='Exact upper bound');ax.set(xlabel='Recursion step',ylabel='Amplitude',title='E47 contraction on a seeded quantum state');ax.grid(alpha=.2);ax.legend();fig.tight_layout();fig.savefig(out/'contraction.pdf');plt.close(fig)
fig,ax=plt.subplots(figsize=(7,3.1));ax.plot(Tt,ys[0],label='Scalar field');ax.plot(Tt,ys[2],label='Hubble rate');ax.set(xlabel='Dimensionless time',title='Nonminimal FLRW solution');ax.grid(alpha=.2);ax.legend();fig.tight_layout();fig.savefig(out/'flrw.pdf');plt.close(fig)
fig,ax=plt.subplots(figsize=(7,3.1));ax.plot(xx,abs(wave)**2,label='Initial density');ax.plot(xx,abs(w3)**2,label='Final density');ax.set(xlabel='Periodic coordinate',ylabel='Density',title='Schrodinger–Poisson analog');ax.legend();fig.tight_layout();fig.savefig(out/'sp.pdf');plt.close(fig)
results['checks']=checks; results['summary']={'passed':sum(x['pass'] for x in checks.values()),'total':len(checks),'seed':47125,'python':platform.python_version(),'numpy':np.__version__,'scipy':scipy.__version__,'sympy':s.__version__}; (out/'validation.json').write_text(json.dumps(results,indent=2)); print(json.dumps(results,indent=2)); assert all(x['pass'] for x in checks.values())
