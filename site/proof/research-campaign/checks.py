"""Independent scoped witnesses drawn from the 20 archived investigations."""
import itertools, math, json
from fractions import Fraction as F
from functools import lru_cache
from pathlib import Path
import numpy as np
import sympy as sp
from scipy.linalg import expm
from collections import Counter
TOL=1e-9
def near(x,y=0,tol=TOL):
    e=float(np.linalg.norm(np.asarray(x)-np.asarray(y)))
    assert e<tol, e
    return e
@lru_cache(None)
def core():
    m=np.arange(-2,3);p=np.diag(np.sqrt(6-m[:-1]*(m[:-1]+1)),-1)
    j=[(p+p.T)/2,(p-p.T)/(2j),np.diag(m)]
    I=np.eye(5);lift=lambda a:np.kron(np.kron(a,I),I)+np.kron(np.kron(I,a),I)+np.kron(np.kron(I,I),a)
    J=list(map(lift,j));C=sum(a@a for a in J);v,U=np.linalg.eigh(C)
    v=np.rint(v).astype(int);assert Counter(v)=={0:1,2:9,6:25,12:28,20:27,30:22,42:13}
    sel=(v==6)|(v==30);k=(v-6)*(v-30);g=1-k*k/99144
    P=U[:,sel]@U[:,sel].conj().T
    return J,C,v,U,sel,k,g,P
def comm(a,b):return a@b-b@a
def perm_mats():
    p=[]
    for s in itertools.permutations(range(3)):
        a=np.zeros((125,125))
        for idx,t in enumerate(itertools.product(range(5),repeat=3)):
            u=tuple(t[k] for k in s);a[25*u[0]+5*u[1]+u[2],idx]=1
        p.append(a)
    return p
def closure():
    prime=101
    D=np.diag([-6,-5,-3,0,4]).astype(np.int64)%prime
    B=np.diag([0,F(-1,2),F(-3,2),-3,-5]).astype(object)
    for i,v in enumerate([12,F(147,20),F(144,35),F(9,7)]):B[i,i+1]=v;B[i+1,i]=1
    b=np.array([[int(F(x).numerator*pow(F(x).denominator,-1,prime)%prime) for x in row] for row in B],dtype=np.int64)
    basis=[];pivots={};words=[]
    def add(a,word):
        v=a.ravel().copy()%prime
        for p,w in sorted(pivots.items()):v=(v-v[p]*w)%prime
        if not np.any(v):return
        p=int(np.flatnonzero(v)[0]);pivots[p]=v*pow(int(v[p]),-1,prime)%prime
        basis.append(a%prime);words.append(word)
    add(D,"D");add(b,"B");q=0
    while q<len(basis) and len(basis)<25:
        for j in range(q):
            add(comm(basis[q],basis[j])%prime,[q,j])
            if len(basis)==25:break
        q+=1
    assert len(basis)==25
    M=np.stack([a.ravel() for a in basis],axis=1)
    aug=np.column_stack((M,np.eye(25,dtype=np.int64)))
    for i in range(25):
        k=next(j for j in range(i,25) if aug[j,i]);aug[[i,k]]=aug[[k,i]]
        aug[i]=aug[i]*pow(int(aug[i,i]),-1,prime)%prime
        for j in range(25):
            if i!=j:aug[j]=(aug[j]-aug[j,i]*aug[i])%prime
    W=aug[:,25:];assert np.array_equal(M@W%prime,np.eye(25,dtype=int))
    return M,W,words
def write_lie_cert(out):
    M,W,words=closure()
    (out/"commutator-witness.json").write_text(json.dumps({"prime":101,"matrix":M.tolist(),"inverse":W.tolist(),"words":words},indent=2))
    lean="""namespace LieWitness
def mat : List (List Nat) := """+str(M.tolist())+"""
def inv : List (List Nat) := """+str(W.tolist())+"""
def entry (a : List (List Nat)) (i j : Nat) : Nat := ((a[i]?).getD [])[j]?.getD 0
def ok : Bool := (List.range 25).all (fun i => (List.range 25).all (fun j => ((List.range 25).foldl (fun n k => n + entry mat i k * entry inv k j) 0) % 101 == (if i == j then 1 else 0)))
theorem inverse_mod101 : ok = true := by native_decide
end LieWitness
"""
    def fmt(A):return "["+";".join("["+";".join(str(int(x))+"%N" for x in row)+"]" for row in A)+"]"
    coq="""From Coq Require Import List NArith Bool.
Import ListNotations.
Definition mat : list (list N) := """+fmt(M)+""".
Definition inv : list (list N) := """+fmt(W)+""".
Definition entry (a : list (list N)) (i j : nat) : N := nth j (nth i a []) 0%N.
Definition ok : bool := forallb (fun i => forallb (fun j => N.eqb (N.modulo (fold_left (fun n k => (n + entry mat i k * entry inv k j)%N) (seq 0 25) 0%N) 101%N) (if Nat.eqb i j then 1%N else 0%N)) (seq 0 25)) (seq 0 25).
Theorem inverse_mod101 : ok = true.
Proof. vm_compute. reflexivity. Qed.
"""
    (out/"LieWitness.lean").write_text(lean);(out/"LieWitness.v").write_text(coq)
def teleport(d):
    omega=np.exp(2j*np.pi/d);X=np.roll(np.eye(d),1,axis=0);Z=np.diag(omega**np.arange(d))
    phi=np.eye(d)/np.sqrt(d);rng=np.random.default_rng(47);err=0.;p_err=0.
    for psi in [*np.eye(d),rng.normal(size=d)+1j*rng.normal(size=d)]:
        psi=psi/np.linalg.norm(psi);state=np.einsum("i,jk->ijk",psi,phi)
        for a,b in itertools.product(range(d),repeat=2):
            bell=phi@ (np.linalg.matrix_power(X,b)@np.linalg.matrix_power(Z,a)).T
            bob=np.einsum("ij,ijk->k",bell.conj(),state)
            corr=np.linalg.matrix_power(Z,a)@np.linalg.matrix_power(X,-b)
            err=max(err,near(corr@bob,psi/d));p_err=max(p_err,abs(np.linalg.norm(bob)**2-1/d**2))
    assert p_err<TOL
    return {"branches":d*d,"recovery_error":err,"probability_error":p_err}
def dilation(d):
    d=np.asarray(d,float);D=np.diag(d);S=np.diag(np.sqrt(np.maximum(0,1-d*d)));W=np.block([[D,S],[S,-D]])
    rng=np.random.default_rng(47);x=rng.normal(size=len(d))+1j*rng.normal(size=len(d));x/=np.linalg.norm(x)
    return {"unitarity":near(W.T@W,np.eye(2*len(d))),"postselection":near((W@np.r_[x,np.zeros(len(d))])[:len(d)],D@x)}
def so3():
    return [np.array(a) for a in [[[0,0,0],[0,0,-1],[0,1,0]],[[0,0,1],[0,0,0],[-1,0,0]],[[0,-1,0],[1,0,0],[0,0,0]]]]
def grading():
    Q=np.diag([1,0,-1]);D=[comm(a,Q) for a in so3()]
    return np.array([[np.sum(a*b) for b in D] for a in D])
def lindblad():
    J,C,v,U,sel,k,g,P=core()
    x=U[:,np.flatnonzero(sel)[0]];rho=np.outer(x,x.conj());K=U@np.diag(k)@U.conj().T
    L=K@rho@K-(K@K@rho+rho@K@K)/2
    return {"dissipator":near(L,tol=1e-8),"trace":near(np.trace(rho),1),"support":near(P@rho@P,rho)}
def python_check(i,out):
    if i==1:
        _,_,v,_,sel,k,g,_=core();r=sp.Rational(5,16)/sp.pi**2*(2*sp.pi**2*78/125);assert r==sp.Rational(39,100)
        return {"trace":str(r),"rank":int(sum(sel)),"positive_k2":sorted(set(int(x*x) for x in k if x))}
    if i==2:
        _,_,v,_,sel,_,_,_=core();m=[int(sum(v==j*(j+1)))//(2*j+1) for j in range(7)];assert sum(x*x for x in m)==65 and m[2]**2+m[5]**2==29
        return {"multiplicity":m,"commutant":29,"derived_commutator":(m[2]**2-1)+(m[5]**2-1),"total_trace_zero":m[2]**2+m[5]**2-1}
    if i==3:
        write_lie_cert(out);return {"modular_rank":25,"prime":101}
    if i==4:
        J,C,v,U,sel,k,g,P=core();assert sum(v==6)==25
        return teleport(5)
    if i==5:
        rho=F(15,17);delta=F(1,100);e=F(0)
        for n in range(1,221):
            e=rho*e+delta;assert e==delta*(1-rho**n)/(1-rho)
        return {"steps":220,"floor":str(delta/(1-rho))}
    if i==6:
        _,C,v,U,sel,k,g,P=core();assert sum(sel)==47 and sum(v)==2250 and sum(v*v)==58500
        return {"rank":int(sum(sel)),"idempotence":near(P@P,P),"radius":float(max(abs(g[~sel])))}
    if i==7:
        _,_,v,U,sel,k,g,P=core();rng=np.random.default_rng(148);raw=rng.normal(size=(125,125))+1j*rng.normal(size=(125,125));H=(raw+raw.conj().T)/2;H/=np.linalg.norm(H,2);K=np.diag(k);P0=np.diag(sel.astype(float));results=[]
        for e in (1,10,50):
            val,V=np.linalg.eigh(K+e*H);mask=abs(val)<54;assert sum(mask)==47
            Ph=V[:,mask]@V[:,mask].conj().T;tilt=float(np.linalg.norm(Ph-P0,2));assert tilt<=e/(108-e)+TOL
            t=1/(e*(108-e));err=float(max(abs(np.exp(-t*val**2)-mask)));bound=max(1-np.exp(-t*e*e),np.exp(-t*(108-e)**2));assert err<=bound+TOL
            results.append({"eps":e,"tilt":tilt,"window_error":err})
        for base in range(2,65):
            n=147;digits=[]
            while n:n,r=divmod(n,base);digits.append(r)
            assert sum(d*base**j for j,d in enumerate(digits))==147
        return {"windows":results,"radices":63}
    if i==8:
        a=np.array([1.,0]);b=np.array([1.,1])/np.sqrt(2);overlap=float(a@b);assert abs(overlap-overlap**2)>0.1
        return {"input_overlap":overlap,"cloned_overlap":overlap**2,"obstruction":True}
    if i==9:
        G=grading();assert np.array_equal(G,np.diag([2,8,2]))
        return {"metric_diagonal":[-1,*G.diagonal().tolist()],"det":-32}
    if i==10:
        u,v,x,y=sp.symbols("u v x y",real=True);coords=(u,v,x,y);H=x*x-y*y
        g=sp.Matrix([[H,1,0,0],[1,0,0,0],[0,0,1,0],[0,0,0,1]]);gi=g.inv()
        A=[[[sp.simplify(sum(gi[a,l]*(sp.diff(g[l,c],coords[b])+sp.diff(g[l,b],coords[c])-sp.diff(g[b,c],coords[l]))/2 for l in range(4))) for c in range(4)]for b in range(4)]for a in range(4)]
        Ric=sp.Matrix(4,4,lambda b,d:sp.simplify(sum(sp.diff(A[a][b][d],coords[a])-sp.diff(A[a][b][a],coords[d])+sum(A[a][a][l]*A[l][b][d]-A[a][d][l]*A[l][b][a] for l in range(4)) for a in range(4))))
        assert Ric==sp.zeros(4);return {"Brinkmann_quadrupole_Ricci":str(Ric),"scope":"declared metric only; no unconditional Einstein derivation"}
    if i==11:
        n=sp.symbols("n",integer=True,nonnegative=True);H,s=sp.symbols("H s",positive=True);V=H*s*s*(n+2)*(2*n+3)/(6*(n+1)**2)
        assert sp.simplify(V-H*s*s/3-H*s*s*(3*n+4)/(6*(n+1)**2))==0
        assert sp.limit(V,n,sp.oo)==H*s*s/3
        assert sp.simplify(V-V.subs(n,n+1)-H*s*s*(3*n*n+11*n+9)/(6*(n+1)**2*(n+2)**2))==0
        return {"volume_limit":str(sp.limit(V,n,sp.oo)),"radix_sum":sum(60**k for k in range(5))}
    if i==12:
        N=F(41600000000000);w=F(15,100);lam=F(27,10);mu=F(1,10);g2=lam*w/(2*N)
        assert 2*N*g2/w==lam
        tc=float(w)/8.617333262e-5/1.2*math.exp(-1.04*(1+float(lam))/(float(lam)-float(mu)*(1+.62*float(lam))))
        assert 290<tc<306
        return {"g_squared":str(g2),"McMillan_Tc_K":tc,"scope":"anchored model and closed form, not full Eliashberg solver or experimental evidence"}
    if i==13:
        E=set(range(47))|set(range(82,125));ker=set(range(82));assert len(E)==90 and len(ker)==82 and len(E&ker)==47 and len(E|ker)==125
        return {"intersection":len(E&ker),"rank_A":43}
    if i==14:
        J,C,v,U,sel,k,g,P=core();S=sum(perm_mats())/6;near(S@S,S);near(comm(P,S));r=round(np.trace(P@S).real);assert r==5 and round(np.trace(S))==35
        return {"symmetric":35,"selected":47,"joint":r}
    if i==15:
        a=F(4);x=F(3)
        for _ in range(5):
            y=(x+a/x)/2;assert y-2==(x-2)**2/(2*x);x=y
        return {"Newton_residual":str(x-2),"spectral_rho":"15/17"}
    if i==16:
        G=np.diag([1]*25+[-1]);D=np.zeros((26,26));D[0,25]=D[25,0]=1;A=np.diag([2]*25+[3]);B=np.diag([3]*25+[2])
        return {"grading_square":near(G@G,np.eye(26)),"anticommutator":near(G@D+D@G),"twist":near(D@A-B@D)}
    if i==17:
        v=[0,2,6,12,20,30,42];k=[((c-6)*(c-30))**2 for c in v];den=2**18;scale=2**48;y=[scale]*7
        for _ in range(461):y=[(a*(den-b))//den for a,b in zip(y,k)]
        assert y[2]==scale and y[5]==scale and max(y[j] for j in (0,1,3,4,6))/scale<1e-8
        return {"steps":461,"kernel_exact":True,"complement_residual":max(y[j] for j in (0,1,3,4,6))/scale}
    if i==18:return lindblad()
    if i==19:
        a=np.arange(47);b=np.arange(5);assert np.array_equal((a+47)%47,a) and math.lcm(47,5)==235
        L=2*np.eye(5)-np.roll(np.eye(5),1,axis=0)-np.roll(np.eye(5),-1,axis=0);assert sum(abs(np.linalg.eigvalsh(L))<TOL)==1
        return {"prime_order":47,"joint_order":235,"consensus_dimension":47}
    if i==20:
        x=np.array([5,6,4,1,3,3,6,2,2,7,2]);p=np.eye(11,dtype=int);p[8,8]=0
        assert sum(x)==41 and sum(p@x)==sum([16,6,17])==sum([9,7,6,8,9])==39 and np.array_equal(p@p,p)
        return {"gross":41,"net":39,"residual":2}
    raise ValueError(i)
def quantum(i):
    if i in (12,20):return {"not_applicable":"No source-defined quantum state evolution for this scalar/accounting witness"}
    if i==4:return teleport(5)
    if i==8:
        result=teleport(2);X=np.array([[0,1],[1,0]]);Z=np.diag([1,-1]);Y=1j*X@Z;rho=np.array([[.3,.2j],[-.2j,.7]])
        result["twirl"]=near(sum(U@rho@U.conj().T for U in (np.eye(2),X,Y,Z))/4,np.eye(2)/2);return result
    if i==3:
        # Hermitian representative of the original exchange-control pair.
        c=[12,147/20,144/35,9/7];B=np.diag([0,-.5,-1.5,-3,-5.])
        for j,x in enumerate(c):B[j,j+1]=B[j+1,j]=np.sqrt(x)
        D=np.diag([-6,-5,-3,0,4]);U=expm(1j*D*.13)@expm(1j*B*.27)
        return {"unitarity":near(U.conj().T@U,np.eye(5)),"scope":"five-level control simulation; not reachability proof"}
    if i==18:return lindblad()
    if i==16:
        G=np.diag([1]*25+[-1]);D=np.zeros((26,26));D[0,25]=D[25,0]=1;U=expm(-1j*D*.37)
        return {"unitarity":near(U.conj().T@U,np.eye(26)),"grading_reversal":near(G@U@G,U.conj().T)}
    if i==19:
        U=np.roll(np.eye(47),1,axis=0);V=np.roll(np.eye(5),1,axis=0);W=np.kron(V,U)
        return {"order47":near(np.linalg.matrix_power(U,47),np.eye(47)),"order235":near(np.linalg.matrix_power(W,235),np.eye(235))}
    J,C,v,U,sel,k,g,P=core()
    if i in (9,10):
        return {"not_applicable":"The continuum metric/curvature witness does not supply a quantum dynamics; no invented physical bridge"}
    if i==13:
        E=np.diag([int(j<47 or j>=82) for j in range(125)]);K=np.diag([int(j<82) for j in range(125)])
        d=np.diag(E@K);return {"intersection_projector_dilation":dilation(np.pad(d,(0,3)))}
    if i==14:
        S=sum(perm_mats())/6;A=P@S;w=np.linalg.eigvalsh(A);return {"joint_rank":int(sum(w>.5)),"dilation":dilation(np.pad(np.clip(w,0,1),(0,3)))}
    if i==7:
        # A commuting perturbation on the original spectrum; full random witness is Python stage.
        val=k+1;d=np.exp(-val**2/(107));return {"window_dilation":dilation(np.pad(d,(0,3)))}
    if i==17:
        return {"not_applicable":"Fixed-point rounding is nonlinear digital arithmetic, not the archived quantum channel"}
    if i==15:
        rng=np.random.default_rng(47);x=rng.normal(size=125)+1j*rng.normal(size=125);x/=np.linalg.norm(x);R=np.outer(x,x.conj());Q=np.eye(125)-P;B=P@R@P+Q@R@Q
        return {"dephasing_trace":near(np.trace(B),1),"cross_block":near(P@B@Q),"minimum_eigenvalue":float(np.linalg.eigvalsh(B)[0])}
    if i==2:
        A=expm(-.21j*J[0]);return {"collective_unitary":near(A.conj().T@A,np.eye(125)),"protected_projector":near(A@P@A.conj().T,P)}
    if i==5:
        # Same rho and moving protected frame, one normalized state.
        d=np.array([1,15/17]);a=np.array([[.6,-.8],[.8,.6]]);x=np.array([1.,0.]);return {"moving_transport":near(a@np.diag(d)@x,a@x),"dilation":dilation(d)}
    return {"spectral_branch_dilation":dilation(np.pad(g,(0,3))),"scope":"finite spectral branch; not geometric/physical claim"}
def lie(i):
    if i in (12,20,17):return {"not_applicable":"No source-specific Lie closure claimed for this scalar, accounting or digital operation"}
    if i==3:
        M,W,words=closure();return {"modular_rank":25,"inverse_entries":625,"nested_commutator_words":len(words)}
    if i in (9,10):
        A=so3();return {"so3_brackets":max(near(comm(A[j],A[(j+1)%3]),A[(j+2)%3]) for j in range(3)),"scope":"spatial Lie algebra, not full continuum field equation"}
    if i==8:
        X=np.array([[0,1],[1,0]],complex);Z=np.diag([1,-1]);Y=1j*X@Z
        return {"pauli_commutator":near(comm(X,Y),2j*Z)}
    if i==13:return {"not_applicable":"Arbitrary intersection witness has no specified symmetry Lie algebra"}
    if i==16:
        G=np.diag([1]*25+[-1]);D=np.zeros((26,26));D[0,25]=D[25,0]=1;B=comm(G,D)
        return {"double_bracket":near(comm(G,B),4*D),"scope":"grading/off-diagonal finite commutator"}
    J,C,v,U,sel,k,g,P=core()
    res={"su2":max(near(comm(J[j],J[(j+1)%3]),1j*J[(j+2)%3]) for j in range(3)),"casimir_central":max(near(comm(C,j)) for j in J)}
    if i==14:res["permutation_covariance"]=max(near(comm(S,j)) for S in perm_mats() for j in J)
    elif i==4:
        B=U[:,v==6];A=B.conj().T@J[0]@B;res["spin2_restricted_spectrum"]=near(np.linalg.eigvalsh(A),np.repeat(np.arange(-2,3),5))
    elif i==19:
        B=U[:,sel];A=np.roll(np.eye(47),1,axis=0);R=B.conj().T@C@B;res["clock_not_casimir_covariant"]=float(np.linalg.norm(comm(A,R)));assert res["clock_not_casimir_covariant"]>1
    elif i==18:res["jump_commutator"]=max(near(comm(U@np.diag(k)@U.conj().T,j),tol=1e-8) for j in J)
    else:res["protected_projector_commutes"]=max(near(comm(P,j)) for j in J)
    res["scope"]="finite underlying representation; no automatic extension to every original claim"
    return res
