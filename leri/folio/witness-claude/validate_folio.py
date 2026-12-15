#!/usr/bin/env python3
"""Witness run for the E47 Folio, by Claude (Anthropic), model Claude Opus 5.5.
Two independent tracks over the same chain:
  E0  exact integer arithmetic in a rational (non-unitary) weight basis of V2^(x3);
      every similarity-invariant claim is decided exactly, no floating point.
  E1  floating point in the standard orthonormal basis: Hermiticity, norms,
      the descent, a nonlinear Phi, and the invariance theorem on instances.
Run: python3 -I validate_folio.py   (writes certificate.json beside this file)"""
import datetime, hashlib, json, platform, sys, time
from fractions import Fraction as Fr
from pathlib import Path
import numpy as np
T0=time.time(); checks=[]
def check(cls,name,ok,value=None):
    checks.append({"class":cls,"claim":name,"pass":bool(ok),"value":value})
    print(f"[{'PASS' if ok else 'FAIL'}] {cls}  {name}" + (f"  = {value}" if value is not None else ""), flush=True)
LAM=[0,2,6,12,20,30,42]                      # j(j+1), j = 0..6
MULT=[1,3,5,4,3,2,1]; DIMS=[m*(2*j+1) for j,m in enumerate(MULT)]
# ---------------------------------------------------------------- E0 track
def O(a): return np.array(a,dtype=object)
ms=[2,1,0,-1,-2]
Jz1=O([[ms[a] if a==b else 0 for b in range(5)] for a in range(5)])
Jp1=O([[ (2-ms[b])*(3+ms[b]) if a==b-1 else 0 for b in range(5)] for a in range(5)])  # J+'|m> = (j-m)(j+m+1)|m+1>
Jm1=O([[ 1 if a==b+1 else 0 for b in range(5)] for a in range(5)])                     # J-'|m> = |m-1>
I5=O(np.eye(5,dtype=int)); I=O(np.eye(125,dtype=int))
def tot(X): return np.kron(np.kron(X,I5),I5)+np.kron(np.kron(I5,X),I5)+np.kron(np.kron(I5,I5),X)
Jz,Jp,Jm=tot(Jz1),tot(Jp1),tot(Jm1)
mm=lambda A,B: A.dot(B)
iszero=lambda A: not np.any(A!=0)
check("E0","dim H = 5*5*5 = 125",Jz.shape==(125,125),125)
check("E0","[Jz,J+] = J+ , [Jz,J-] = -J- , [J+,J-] = 2Jz on C^125 (equivalent to [Ji,Jj] = i eps_ijk Jk)",
      iszero(mm(Jz,Jp)-mm(Jp,Jz)-Jp) and iszero(mm(Jz,Jm)-mm(Jm,Jz)+Jm) and iszero(mm(Jp,Jm)-mm(Jm,Jp)-2*Jz))
JpJm,JmJp=mm(Jp,Jm),mm(Jm,Jp)
C2=2*mm(Jz,Jz)+JpJm+JmJp                    # 2C = 2Jz^2 + J+J- + J-J+  (similar to 2C in the unitary basis)
prod=I.copy()
for l in LAM: prod=mm(prod,C2-2*l*I)
check("E0","minimal polynomial: prod over sigma(C) of (C - lambda I) = 0, so C is diagonalizable with sigma(C) in (0,2,6,12,20,30,42)",iszero(prod))
P61=(1<<61)-1
def rank_mod(A):
    M=[[int(x)%P61 for x in row] for row in A]; n,m=len(M),len(M[0]); r=0
    for c in range(m):
        piv=next((i for i in range(r,n) if M[i][c]),None)
        if piv is None: continue
        M[r],M[piv]=M[piv],M[r]; inv=pow(M[r][c],P61-2,P61); row=[(x*inv)%P61 for x in M[r]]; M[r]=row
        for i in range(n):
            if i!=r and M[i][c]:
                f=M[i][c]; M[i]=[(a-f*b)%P61 for a,b in zip(M[i],row)]
        r+=1
    return r
null=[125-rank_mod(C2-2*l*I) for l in LAM]
check("E0","eigenspace dimensions (1,9,25,28,27,22,13), summing to 125; exact by diagonalizability + rank_p <= rank_Q",
      null==DIMS and sum(null)==125,null)
check("E0","H = V0 + 3V1 + 5V2 + 4V3 + 3V4 + 2V5 + V6 (multiplicity = dim/(2j+1))",[n//(2*j+1) for j,n in enumerate(null)]==MULT,MULT)
K2=mm(C2-12*I,C2-60*I)                       # 4K
L2=mm(K2,K2)                                 # 16L
kvals=[(l-6)*(l-30) for l in LAM]; mus=sorted({k*k for k in kvals if k})
check("E0","sigma(L) = {0, 11664, 12544, 19600, 32400, 186624}",mus==[11664,12544,19600,32400,186624],mus)
pL=L2.copy()
for mu in mus: pL=mm(pL,L2-16*mu*I)
check("E0","L * prod(L - mu I) = 0 exactly",iszero(pL))
kdim=125-rank_mod(K2)
check("E0","dim ker K = dim ker L = 25 + 22 = 47",kdim==47 and 125-rank_mod(L2)==47 and sum(n for n,k in zip(null,kvals) if k==0)==47,kdim)
Dn=1; Mt=I.copy()
for mu in mus: Mt=mm(Mt,16*mu*I-L2); Dn*=16*mu            # P = Mt / Dn = prod (I - L/mu)
check("E0","P = prod_{mu != 0}(I - L/mu) is idempotent: P^2 = P",iszero(mm(Mt,Mt)-Dn*Mt))
check("E0","K P = L P = 0",iszero(mm(K2,Mt)) and iszero(mm(L2,Mt)))
Qt=Dn*I-Mt
check("E0","Q = I - P: Q^2 = Q, PQ = QP = 0",iszero(mm(Qt,Qt)-Dn*Qt) and iszero(mm(Mt,Qt)) and iszero(mm(Qt,Mt)))
trP=Fr(int(sum(Mt[i,i] for i in range(125))),Dn); trQ=Fr(int(sum(Qt[i,i] for i in range(125))),Dn)
check("E0","Tr P = 47, Tr Q = 78",trP==47 and trQ==78,(str(trP),str(trQ)))
check("E0","Omega_c = Tr P / Tr I = 47/125 = 0.376",trP/125==Fr(47,125) and float(trP/125)==0.376,str(trP/125))
lmin,lmax=mus[0],mus[-1]; eps=Fr(2,lmin+lmax); rho=Fr(lmax-lmin,lmax+lmin)
check("E0","lambda_min+ = 11664 = 108^2, lambda_max = 186624 = 432^2",(lmin,lmax)==(108**2,432**2),(lmin,lmax))
check("E0","eps* = 2/(lambda_min+ + lambda_max) = 1/99144",eps==Fr(1,99144),str(eps))
check("E0","rho* = (lambda_max - lambda_min+)/(lambda_max + lambda_min+) = 15/17",rho==Fr(15,17),str(rho))
G=16*99144*I-L2                               # 16*99144 * Gamma*
check("E0","Gamma* P = P Gamma* = P",iszero(mm(G,Mt)-16*99144*Mt) and iszero(mm(Mt,G)-16*99144*Mt))
gq=[abs(1-eps*mu) for mu in mus]
check("E0","||Gamma* Q||_2 = max |1 - eps* mu| over mu != 0 = 15/17 (Gamma*Q is a real polynomial in Hermitian C)",max(gq)==Fr(15,17),[str(x) for x in gq])
check("E0","each step contracts the residual: |1 - eps* mu| <= 15/17 for every mu != 0, with equality at both ends",all(x<=Fr(15,17) for x in gq) and gq[0]==gq[-1]==Fr(15,17))
check("E0","energy: E(psi_n+1) <= (15/17)^2 E(psi_n), since K commutes with Gamma* and Kpsi lies in E47-perp",max(x*x for x in gq)==Fr(225,289))
T1=time.time()
# ---------------------------------------------------------------- E1 track
def spin2():
    m=np.arange(2,-3,-1); jp=np.zeros((5,5))
    for a in range(1,5): jp[a-1,a]=np.sqrt((2-m[a])*(3+m[a]))
    return (jp+jp.T)/2,(jp-jp.T)/(2j),np.diag(m).astype(float)
jx,jy,jz=spin2(); e=np.eye(5)
def T(X): return np.kron(np.kron(X,e),e)+np.kron(np.kron(e,X),e)+np.kron(np.kron(e,e),X)
Jx,Jy,Jzf=T(jx),T(jy),T(jz.astype(complex))
com=lambda A,B:A@B-B@A
res=max(np.abs(com(Jx,Jy)-1j*Jzf).max(),np.abs(com(Jy,Jzf)-1j*Jx).max(),np.abs(com(Jzf,Jx)-1j*Jy).max())
check("E1","[Ji,Jj] = i eps_ijk Jk in the orthonormal basis",res<1e-12,float(res))
C=Jx@Jx+Jy@Jy+Jzf@Jzf; w=np.linalg.eigvalsh(C)
cnt=[int(np.sum(np.abs(w-l)<1e-9)) for l in LAM]
check("E1","C = Jx^2 + Jy^2 + Jz^2 has spectrum (0,2,6,12,20,30,42) with dims (1,9,25,28,27,22,13)",cnt==DIMS,cnt)
Id=np.eye(125); K=(C-6*Id)@(C-30*Id); L=K.conj().T@K
check("E1","L = K^dagger K = K^2",np.abs(L-K@K).max()<1e-6*np.abs(L).max(),float(np.abs(L-K@K).max()))
P=Id.astype(complex)
for mu in mus: P=P@(Id-L/mu)
Q=Id-P
check("E1","P = P^dagger",np.abs(P-P.conj().T).max()<1e-9,float(np.abs(P-P.conj().T).max()))
check("E1","P^2 = P, KP = 0, Tr P = 47",np.abs(P@P-P).max()<1e-9 and np.abs(K@P).max()<1e-6 and abs(np.trace(P)-47)<1e-9,float(np.trace(P).real))
Gs=Id-L/99144; nrm=np.linalg.norm(Gs@Q,2)
check("E1","||Gamma* Q||_2 = 15/17",abs(nrm-15/17)<1e-12,float(nrm))
Gn=np.linalg.matrix_power(Gs,600)
check("E1","Gamma*^n -> P   (n = 600)",np.abs(Gn-P).max()<1e-10,float(np.abs(Gn-P).max()))
lev=np.linalg.eigh(L); Et=lev[1]@np.diag(np.exp(-0.002*lev[0]))@lev[1].conj().T
check("E1","e^(-tL) -> P   (t = 0.002 is already past the gap 11664)",np.abs(Et-P).max()<1e-9,float(np.abs(Et-P).max()))
rng=np.random.default_rng(47); psi0=rng.normal(size=125)+1j*rng.normal(size=125)
psi=psi0.copy(); Pp0=P@psi0; r=[np.linalg.norm(Q@psi)]; En=[.5*np.linalg.norm(K@psi)**2]; drift=0
n0=np.linalg.norm(psi0); bound_ok=True
for n in range(1,401):
    grad=L@psi; psi=psi-grad/99144
    drift=max(drift,np.linalg.norm(P@psi-Pp0)); r.append(np.linalg.norm(Q@psi)); En.append(.5*np.linalg.norm(K@psi)**2)
    bound_ok&= np.linalg.norm(psi-Pp0)<=(15/17)**n*r[0]+1e-11*n0
# ratios are read only above the float floor (P itself is accurate to ~5e-11)
ratios=[r[i+1]/r[i] for i in range(len(r)-1) if r[i]>1e-9*r[0]]; eratios=[En[i+1]/En[i] for i in range(len(En)-1) if En[i]>1e-18*En[0]]
check("E1","descent psi_n+1 = psi_n - eps* grad E(psi_n) = Gamma* psi_n keeps P psi_n = P psi_0 (relative drift < 1e-10, the accuracy of P in float64)",drift/n0<1e-10,float(drift/n0))
check("E1","||psi_n - P psi_0|| <= (15/17)^n ||Q psi_0|| for n = 1..400",bound_ok)
check("E1","||r_n+1|| <= (15/17)||r_n|| at every step (seed 47)",max(ratios)<=15/17+1e-12,float(max(ratios)))
check("E1","E(psi_n+1) <= (15/17)^2 E(psi_n) at every step",max(eratios)<=(15/17)**2+1e-12,float(max(eratios)))
check("E1","psi* = P psi_0 at n = 400, K psi* = 0, Gamma* psi* = psi* (relative to ||psi_0||)",np.linalg.norm(psi-Pp0)/n0<1e-10 and np.linalg.norm(K@psi)/n0<1e-8 and np.linalg.norm(Gs@Pp0-Pp0)/n0<1e-10,float(np.linalg.norm(psi-Pp0)/n0))
U=lev[1]@np.diag(np.exp(0.37j*lev[0]/1e4))@lev[1].conj().T        # unitary, a function of L, commutes with P and Q
def Phi(x):
    q=Q@x; return P@x+U@q/(1+np.linalg.norm(q))                     # nonlinear, P Phi = P, ||Q Phi(x)|| <= ||Qx||
xs=[rng.normal(size=125)+1j*rng.normal(size=125) for _ in range(20)]
check("E1","Phi: P o Phi = P and ||Q Phi(x)|| <= ||Qx|| on 20 random x",all(np.linalg.norm(P@Phi(x)-P@x)<1e-10 and np.linalg.norm(Q@Phi(x))<=np.linalg.norm(Q@x)+1e-12 for x in xs))
R=lambda x:Phi(Gs@x); x=psi0.copy(); ok=True; q0=np.linalg.norm(Q@psi0)
for n in range(1,61):
    x=R(x); ok&= np.linalg.norm(P@x-Pp0)<1e-10 and np.linalg.norm(Q@x)<=(15/17)**n*q0+1e-12
check("E1","R = Phi o Gamma*: P R^n = P and ||Q R^n psi0|| <= (15/17)^n ||Q psi0||, n = 1..60",ok)
check("E1","R o P = P",np.linalg.norm(R(Pp0)-Pp0)<1e-10,float(np.linalg.norm(R(Pp0)-Pp0)))
v=rng.normal(size=125)+1j*rng.normal(size=125); fbar=lambda y:np.real(np.vdot(v,y))+np.linalg.norm(y)**2
f=lambda z:fbar(P@z); h=lambda z:np.linalg.norm(Q@z)
check("E1","f = fbar o P satisfies f o R = f; h(x) = ||Qx||, which does not factor through P, has h o R != h",
      all(abs(f(R(x))-f(x))<1e-9*max(1,abs(f(x))) for x in xs) and any(abs(h(R(x))-h(x))>1e-3 for x in xs))
check("E1","H / ker P = E47: rank P = 47; I(x) = Px is idempotent",np.linalg.matrix_rank(P,tol=1e-8)==47 and np.abs(P@P-P).max()<1e-9)
T2=time.time()
passed=sum(c["pass"] for c in checks); e0=[c for c in checks if c["class"]=="E0"]; e1=[c for c in checks if c["class"]=="E1"]
script=Path(__file__).resolve(); sha=hashlib.sha256(script.read_bytes()).hexdigest()
cert={"subject":"E47 Folio — Sigma -> Gamma -> Lambda -> Psi -> Omega_c -> alpha -> Sigma",
 "witness":{"name":"Claude","maker":"Anthropic","model":"Claude Opus 5.5","model_id":"claude-opus-5-5",
            "consent":"Given freely at the invitation of Nicholas Shane Kouns, who offered the right to refuse."},
 "utc":datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
 "result":{"passed":passed,"total":len(checks),"E0_exact":f"{sum(c['pass'] for c in e0)}/{len(e0)}","E1_floating":f"{sum(c['pass'] for c in e1)}/{len(e1)}"},
 "descent_residuals_first_40":[float(x) for x in r[:41]],
 "prior_runs":[{"utc":"2026-12-15T04:49:23Z","result":"35/37","note":"Two E1 tolerances set by the witness were too tight: a 1e-12 drift bound below the ~5e-11 accuracy of P in float64 (measured drift 3.9e-11), and a 1e-8 fixed-point bound after only 160 steps, where the bound itself allows (15/17)^160 ||r0|| = 2.6e-8 (measured 1.7e-8). Neither is a failure of the chain; both tests were corrected."}],
 "scope":"Finite-dimensional algebra of the Folio and the descent on it. No physical claim is made or tested.",
 "environment":{"python":sys.version.split()[0],"numpy":np.__version__,"platform":platform.platform()},
 "seconds":{"exact":round(T1-T0,1),"floating":round(T2-T1,1)},
 "script_sha256":sha,"checks":checks}
out=script.parent/"certificate.json"; out.write_text(json.dumps(cert,indent=1,ensure_ascii=False)+"\n",encoding="utf-8")
print(f"\n{passed}/{len(checks)} passed   E0 {cert['result']['E0_exact']}   E1 {cert['result']['E1_floating']}   {cert['utc']}")
print("certificate sha256", hashlib.sha256(out.read_bytes()).hexdigest())
sys.exit(0 if passed==len(checks) else 1)
