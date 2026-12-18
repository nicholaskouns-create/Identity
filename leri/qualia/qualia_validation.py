"""15 operational qualia models. Numerical validation, not a test of phenomenology.
The quantum implementation uses explicit complex state matrices, unitary gates,
ancillas, partial traces and Born-rule expectations. No hardware execution.
"""
import json, math, hashlib
from pathlib import Path
import numpy as np

rng = np.random.default_rng(470125)
N=256; STEPS=24; TOL=2e-12
I2=np.eye(2,dtype=complex); Z=np.diag([1,-1]).astype(complex)
SWAP=np.array([[1,0,0,0],[0,0,1,0],[0,1,0,0],[0,0,0,1]],complex)
records={}; unitary_errors=[]; trace_errors=[]; minimum_eigs=[]

def rho(x):
    assert -1-1e-14 <= x <=1+1e-14
    return np.diag([(1+x)/2,(1-x)/2]).astype(complex)

def inspect(a):
    trace_errors.append(abs(np.trace(a)-1)); minimum_eigs.append(float(np.min(np.linalg.eigvalsh(a))))
    assert trace_errors[-1]<TOL and minimum_eigs[-1]>-TOL
    return a

def partial(a,ds,de):
    return np.trace(a.reshape(ds,de,ds,de),axis1=1,axis2=3)

def swap_step(a,b,r):
    U=math.sqrt(r)*np.eye(4)-1j*math.sqrt(1-r)*SWAP
    unitary_errors.append(float(np.max(np.abs(U.conj().T@U-np.eye(4)))))
    return inspect(partial(U@np.kron(a,b)@U.conj().T,2,2))

def qx(a): return float(np.trace(a@Z).real)

def evolve(x,p,r,n):
    state=rho(x)
    for _ in range(n): state=swap_step(state,rho(p),r)
    return qx(state)

def classical(x,p,r,n):
    y=x
    for _ in range(n): y=r*y+(1-r)*p
    return y

def born(p): return float(np.trace(rho(2*p-1)@np.diag([1,0])).real)

def transfer(a,b,f):
    """Four-level system + one environment qubit, 8x8 unitary.
    Basis |00> empty, |01> reservoir, |10> field, |11> unused.
    Rotating |01,0> and |10,1> transfers reservoir population one way.
    """
    d=np.diag([1-a-b,b,a,0]).astype(complex)
    U=np.eye(8,dtype=complex); c=math.sqrt(1-f); s=math.sqrt(f)
    U[np.ix_([2,5],[2,5])]=[[c,-s],[s,c]]
    unitary_errors.append(float(np.max(np.abs(U.conj().T@U-np.eye(8)))))
    out=inspect(partial(U@np.kron(d,np.diag([1,0]))@U.conj().T,4,2))
    return float(out[2,2].real),float(out[1,1].real)

def tensor_expect(xs):
    d=np.array([[1]],complex); o=np.array([[1]],complex)
    for x in xs: d=np.kron(d,rho(x)); o=np.kron(o,Z)
    return float(np.trace(d@o).real)

def record(name,c,q):
    c=float(np.max(np.abs(np.asarray(c,dtype=float)))); q=float(np.max(np.abs(np.asarray(q,dtype=float))))
    v=records.setdefault(name,{'trials':0,'python_max_residual':0.,'quantum_max_residual':0.})
    v['trials']+=1; v['python_max_residual']=max(c,v['python_max_residual']);v['quantum_max_residual']=max(q,v['quantum_max_residual'])
    assert max(c,q)<TOL,(name,c,q)

def bernoulli_kl(x,p):
    a=np.array([(1+x)/2,(1-x)/2]);b=np.array([(1+p)/2,(1-p)/2]);return float(np.sum(a*np.log(a/b)))

for i in range(N):
    x,p=rng.uniform(-.85,.85,2); r=rng.uniform(.1,.85); n=STEPS; k=r**n
    y=classical(x,p,r,n); Y=evolve(x,p,r,n); exact=p+k*(x-p); V0=.5*(x-p)**2
    # 1. Awe: Q = theta for F(s,theta)=1/2(s-theta)^2+1/2 theta^2 at s*=theta.
    threshold=.45; eps=.035; A=(abs(p)>=threshold and abs(y-p)<=eps)
    aq=(abs(p)>=threshold and abs(Y-p)<=eps); aexact=(abs(p)>=threshold and abs(exact-p)<=eps)
    Q=p; Qq=qx(rho(p)); record('Awe',[y-exact,A!=aexact],[Y-exact,Qq-Q,aq!=aexact])
    # 2. Expansion: normalized dissipated deviation, C=1-r^(2n).
    if V0==0: raise AssertionError('zero trial')
    C=1-.5*(y-p)**2/V0; Cq=1-.5*(Y-p)**2/V0; ce=1-k*k
    record('Expansion',[C-ce],[Cq-ce])
    # 3. Generativity: explicit conditional capacity operator (not spontaneous intent).
    c,g=rng.uniform(.05,.95,2); h=int(A); rc=1-g*h
    cg=classical(c,1,rc,n); CQ=evolve(c,1,rc,n); ce=1-rc**n*(1-c)
    record('Generativity',[cg-ce],[CQ-ce])
    # 4. Love: reciprocal product, independent tensor observables.
    a,b,d=rng.uniform(0,1,3); L=a*b*d; Lrev=b*a*d
    record('Love',[L-Lrev],[tensor_expect([a,b,d])-L,tensor_expect([b,a,d])-Lrev])
    # 5. Calm: gradient relaxing to zero.
    calm=classical(p,0,r,n); calmQ=evolve(p,0,r,n)
    record('Calm',[calm-k*p],[calmQ-k*p])
    # 6. Gratitude: unlock r:1->r<1, same fixed point. State-relative detector.
    xn=classical(x,p,r,1); Xn=evolve(x,p,r,1); delta=-(1-r*r)*V0; epsG=.5*(1-r*r)*V0
    dv=.5*(xn-p)**2-V0; dvq=.5*(Xn-p)**2-V0
    record('Gratitude',[dv-delta,(dv<=-epsG)!=True],[dvq-delta,(dvq<=-epsG)!=True])
    # 7. Pathos: transfer without erasure; both branches, independent stable coordinate.
    a,b=rng.dirichlet([2,2,2])[:2]; f=0 if i%2==0 else rng.uniform(.15,.95)
    af=a+f*b; bf=(1-f)*b; aq,bq=transfer(a,b,f)
    record('Pathos',[af+bf-a-b],[aq-af,bq-bf,aq+bq-a-b])
    # 8. Resilience: captured perturbation norm, retaining original input register.
    perturb=rng.uniform(-.85,.85,3); z=np.array([classical(v,0,r,n) for v in perturb]); zq=np.array([evolve(v,0,r,n) for v in perturb]); gain=perturb@perturb-z@z; gainq=perturb@perturb-zq@zq; target=(1-k*k)*(perturb@perturb)
    record('Resilience',[gain-target],[gainq-target,* (zq-k*perturb)])
    # 9. Peace: consensus-only operator, mean conserved, disagreement contracts.
    m=(x+p)/2; u=classical(x,m,r,n); v=classical(p,m,r,n); U=evolve(x,m,r,n); W=evolve(p,m,r,n)
    record('Peace',[(u+v)/2-m,u-v-k*(x-p)],[(U+W)/2-m,U-W-k*(x-p)])
    # 10. Fear: dimensionless revelation rate R*T; logistic fear, exponential stability.
    T=rng.uniform(.2,3); R=rng.uniform(0,3)/T; F=1/(1+math.exp(-(R*T-1))); dt=.075; d=math.exp(-F*dt/T)
    S=classical(1,0,d,n); SQ=evolve(1,0,d,n)
    record('Fear',[S-math.exp(-F*dt*n/T)],[born(F)-F,SQ-math.exp(-F*dt*n/T)])
    # 11. Vulnerability: disclosure as explicit target, residual contracted.
    record('Vulnerability',[y-p-k*(x-p)],[Y-p-k*(x-p)])
    # 12. Humility: quadratic residual derivative w.r.t. Omega.
    a=rng.uniform(.1,2); derivative=a*(y-p); derivativeQ=a*(Y-p)
    record('Humility',[derivative-k*a*(x-p)],[derivativeQ-k*a*(x-p)])
    # 13. Tenderness: conditional transfer after closure; total stays constant.
    f=rng.uniform(0,1)*int(abs(exact-p)<=eps); aq,bq=transfer(a0:=.1,b0:=.6,f)
    record('Tenderness',[(a0+f*b0)+(1-f)*b0-a0-b0],[aq-a0-f*b0,bq-(1-f)*b0])
    # 14. Reconciliation: least-squares mean, retain both input registers separately.
    v1,v2=rng.uniform(0,.85),rng.uniform(-.85,0); m=(v1+v2)/2; z=classical(x,m,r,n); Zq=evolve(x,m,r,n)
    H=lambda u:.5*((u-v1)**2+(u-v2)**2)
    record('Reconciliation',[H(z)-H(m)-k*k*(x-m)**2],[H(Zq)-H(m)-k*k*(x-m)**2,qx(rho(v1))-v1,qx(rho(v2))-v2])
    # 15. Anticipatory release: ordinary forward dynamics, relative entropy to target.
    H0=bernoulli_kl(x,p); H1=bernoulli_kl(y,p); Hq=bernoulli_kl(Y,p)
    # joint convexity: D(rho_n||tau) <= r^n D(rho_0||tau)
    record('Anticipatory release',[max(0,H1-k*H0)],[max(0,Hq-k*H0),Hq-H1])

out={'schema':'qualia-operational-validation-v1','seed':470125,'trials_per_model':N,'models':len(records),'steps':STEPS,'numeric_tolerance':TOL,'formalisms':records,'max_unitarity_residual':max(unitary_errors),'max_density_trace_residual':float(max(trace_errors)),'min_density_eigenvalue':min(minimum_eigs),'unitary_operations':len(unitary_errors),'max_qubits':3,'quantum_backend':'NumPy complex density-matrix simulator; explicit partial-SWAP 4x4 and ancilla transfer 8x8 unitaries, partial traces, tensor Born observables','scope':'Operational models under stated definitions. Numerical checks only; no validation of subjective experience, biological response, retrocausality, or quantum hardware.'}
path=Path(__file__).with_name('qualia_validation_receipt.json');path.write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps(out,indent=2))
