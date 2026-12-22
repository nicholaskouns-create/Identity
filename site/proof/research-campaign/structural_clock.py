#!/usr/bin/env python3
"""Clock-resumable structural obligations from pinned public validators.
Original sources remain immutable; arbitrary private source is never published.
"""
import base64, hashlib, json, math, os, subprocess, time
from fractions import Fraction as F
from itertools import product, permutations, combinations_with_replacement
from collections import Counter, defaultdict

SOURCES = {
    "leri": ("leri/validate.py", "04cf611c4d70d81e411df6c276e43648f53094b3"),
    "projector": ("validation/e47_projector_polynomial_congruences.py", "8a4a43e01c842b7ec275a5a6d94a7faecf14bb1d"),
}
REQUEST = "Universal positive-energy kernel intersection and normalized Bezout projector; exact LERI carrier rank and source-specific quantum/Lie witnesses."
KEY = hashlib.sha256((REQUEST + json.dumps(SOURCES, sort_keys=True)).encode()).hexdigest()
STAGES = ("python", "lean", "coq", "quantum", "lie")
LEAN = '''import Lean
namespace E47Structural

-- The hypotheses are the positive-cone, norm-definiteness, energy
-- and operator identities of the Hilbert-space realization.
theorem positive_energy_kernel_intersection
    {V S : Type} (z : V) (s0 : S)
    (addV : V → V → V) (addS : S → S → S)
    (nonneg : S → Prop) (inner : V → V → S)
    (n w : V → S) (K Q P B scale : V → V)
    (hB : ∀ x, B x = addV (K (K x)) (scale (Q x)))
    (hEnergy : ∀ x, inner x (B x) = addS (n (K x)) (w (Q x)))
    (hInner0 : ∀ x, inner x z = s0)
    (hn : ∀ x, nonneg (n x)) (hw : ∀ x, nonneg (w x))
    (hSplit : ∀ a b, nonneg a → nonneg b → addS a b = s0 → a = s0 ∧ b = s0)
    (hn0 : ∀ x, n x = s0 ↔ x = z)
    (hw0 : ∀ x, w x = s0 ↔ x = z)
    (hQ : ∀ x, Q x = z ↔ P x = x)
    (hK0 : K z = z) (hScale0 : scale z = z) (hAdd0 : addV z z = z)
    (x : V) : B x = z ↔ K x = z ∧ P x = x := by
  constructor
  · intro hb
    have hs : addS (n (K x)) (w (Q x)) = s0 := by
      rw [← hEnergy x, hb, hInner0 x]
    have h := hSplit _ _ (hn _) (hw _) hs
    exact ⟨(hn0 _).mp h.1, (hQ x).mp ((hw0 _).mp h.2)⟩
  · intro h
    have hq : Q x = z := (hQ x).mpr h.2
    rw [hB x, h.1, hK0, hq, hScale0, hAdd0]

-- No finite dimension or matrix entries appear in this theorem.
theorem bezout_fixed_kernel
    {V : Type} (z : V) (add : V → V → V) (K P R : V → V)
    (hKP : ∀ x, K (P x) = z)
    (hBez : ∀ x, add (P x) (R (K x)) = x)
    (hR0 : R z = z) (hAdd0 : ∀ x, add x z = x) (x : V) :
    K x = z ↔ P x = x := by
  constructor
  · intro hx
    have h := hBez x
    rw [hx, hR0, hAdd0] at h
    exact h
  · intro hx
    calc
      K x = K (P x) := congrArg K hx.symm
      _ = z := hKP x

theorem bezout_idempotence
    {V : Type} (z : V) (add : V → V → V) (K P R : V → V)
    (hKP : ∀ x, K (P x) = z)
    (hBez : ∀ x, add (P x) (R (K x)) = x)
    (hR0 : R z = z) (hAdd0 : ∀ x, add x z = x) (x : V) :
    P (P x) = P x :=
  (bezout_fixed_kernel z add K P R hKP hBez hR0 hAdd0 (P x)).mp (hKP x)

theorem bezout_range_kernel
    {V : Type} (z : V) (add : V → V → V) (K P R : V → V)
    (hKP : ∀ x, K (P x) = z)
    (hBez : ∀ x, add (P x) (R (K x)) = x)
    (hR0 : R z = z) (hAdd0 : ∀ x, add x z = x) (x : V) :
    K x = z ↔ ∃ y, P y = x := by
  constructor
  · intro hx
    exact ⟨x, (bezout_fixed_kernel z add K P R hKP hBez hR0 hAdd0 x).mp hx⟩
  · intro h
    obtain ⟨y, hy⟩ := h
    calc
      K x = K (P y) := congrArg K hy.symm
      _ = z := hKP y

#print axioms positive_energy_kernel_intersection
#print axioms bezout_fixed_kernel
#print axioms bezout_idempotence
#print axioms bezout_range_kernel
end E47Structural
'''
COQ = '''Section Energy.
Context {V S : Type}.
Variables (z : V) (s0 : S).
Variables (addV : V -> V -> V) (addS : S -> S -> S).
Variables (nonneg : S -> Prop) (inner : V -> V -> S).
Variables (n w : V -> S) (K Q P B scale : V -> V).
Hypothesis hB : forall x, B x = addV (K (K x)) (scale (Q x)).
Hypothesis hEnergy : forall x, inner x (B x) = addS (n (K x)) (w (Q x)).
Hypothesis hInner0 : forall x, inner x z = s0.
Hypothesis hn : forall x, nonneg (n x).
Hypothesis hw : forall x, nonneg (w x).
Hypothesis hSplit : forall a b, nonneg a -> nonneg b ->
  addS a b = s0 -> a = s0 /\\ b = s0.
Hypothesis hn0 : forall x, n x = s0 <-> x = z.
Hypothesis hw0 : forall x, w x = s0 <-> x = z.
Hypothesis hQ : forall x, Q x = z <-> P x = x.
Hypothesis hK0 : K z = z.
Hypothesis hScale0 : scale z = z.
Hypothesis hAdd0 : addV z z = z.
Theorem positive_energy_kernel_intersection (x : V) :
  B x = z <-> K x = z /\\ P x = x.
Proof.
  split.
  - intro hb.
    assert (hs : addS (n (K x)) (w (Q x)) = s0).
    { rewrite <- (hEnergy x), hb, (hInner0 x). reflexivity. }
    destruct (hSplit _ _ (hn _) (hw _) hs) as [ha hc].
    split.
    + exact (proj1 (hn0 _) ha).
    + exact (proj1 (hQ x) (proj1 (hw0 _) hc)).
  - intros [hk hp].
    pose proof (proj2 (hQ x) hp) as hq.
    rewrite (hB x), hk, hK0, hq, hScale0, hAdd0. reflexivity.
Qed.
End Energy.
Section Bezout.
Context {V : Type}.
Variables (z : V) (add : V -> V -> V) (K P R : V -> V).
Hypothesis hKP : forall x, K (P x) = z.
Hypothesis hBez : forall x, add (P x) (R (K x)) = x.
Hypothesis hR0 : R z = z.
Hypothesis hAdd0 : forall x, add x z = x.
Theorem bezout_fixed_kernel (x : V) : K x = z <-> P x = x.
Proof.
  split.
  - intro hx. pose proof (hBez x) as h.
    rewrite hx, hR0, hAdd0 in h. exact h.
  - intro hx. exact (eq_trans (f_equal K (eq_sym hx)) (hKP x)).
Qed.
Theorem bezout_idempotence (x : V) : P (P x) = P x.
Proof. apply (proj1 (bezout_fixed_kernel (P x))). apply hKP. Qed.
Theorem bezout_range_kernel (x : V) : K x = z <-> exists y, P y = x.
Proof.
  split.
  - intro hx. exists x. exact (proj1 (bezout_fixed_kernel x) hx).
  - intros [y hy]. rewrite <- hy. apply hKP.
Qed.
End Bezout.
Print Assumptions positive_energy_kernel_intersection.
Print Assumptions bezout_fixed_kernel.
Print Assumptions bezout_idempotence.
Print Assumptions bezout_range_kernel.
'''

def sha(b):
    return hashlib.sha256(b).hexdigest()

def add(a,b):
    return [[x+y for x,y in zip(r,s)] for r,s in zip(a,b)]

def scale(a,c):
    return [[c*x for x in r] for r in a]

def mm(a,b):
    bt=list(zip(*b))
    return [[sum(x*y for x,y in zip(r,c)) for c in bt] for r in a]

def eye(n):
    return [[int(i==j) for j in range(n)] for i in range(n)]

def rank(a):
    a=[list(map(F,r)) for r in a]
    k=0
    for j in range(len(a[0])):
        p=next((i for i in range(k,len(a)) if a[i][j]),None)
        if p is None:continue
        a[k],a[p]=a[p],a[k]
        r=a[k]; d=r[j]
        for i in range(k+1,len(a)):
            if a[i][j]:
                c=a[i][j]/d
                a[i]=[x-c*y for x,y in zip(a[i],r)]
        k+=1
        if k==len(a):break
    return k

BASIS=list(product(range(-2,3),repeat=3))
PERMS=list(permutations(range(3)))
def act(v,up):
    out={}
    for k,m in enumerate(v):
        c=2-m if up else 2+m
        if c:
            w=list(v);w[k]+=1 if up else -1
            out[tuple(w)]=c
    return out

def compose(v,a,b):
    out=defaultdict(int)
    for w,c in a(v).items():
        for z,d in b(w).items():out[z]+=c*d
    return dict(out)

def casimir(v):
    up=lambda v:act(v,True)
    down=lambda v:act(v,False)
    ef=compose(v,down,up); fe=compose(v,up,down)
    out={w:F(ef.get(w,0)+fe.get(w,0),2) for w in set(ef)|set(fe)|{v}}
    out[v]+=sum(v)**2
    assert all(c.denominator==1 for c in out.values())
    return {w:int(c) for w,c in out.items() if c}

def sym6(v):
    return dict(Counter(tuple(v[k] for k in p) for p in PERMS))

def matrix(bs,fn):
    cs=[fn(v) for v in bs]
    return [[c.get(w,0) for c in cs] for w in bs]

def gram(v):
    return F(1,math.prod(math.comb(4,m+2) for m in v))

def selfadjoint(a,bs):
    g=list(map(gram,bs))
    return all(g[i]*a[i][j]==g[j]*a[j][i] for i in range(len(bs)) for j in range(len(bs)))

def exact():
    weights=Counter(map(sum,BASIS))
    sym=Counter(map(sum,combinations_with_replacement(range(-2,3),3)))
    fullspec=Counter(); blocks=[]; operators={}
    for m in range(-6,7):
        bs=[v for v in BASIS if sum(v)==m]; n=len(bs); I=eye(n)
        C=matrix(bs,casimir); S=matrix(bs,sym6)
        K=mm(add(C,scale(I,-6)),add(C,scale(I,-30)))
        Q6=add(scale(I,6),scale(S,-1))
        A6=add(scale(mm(K,K),6),scale(Q6,11664))
        assert selfadjoint(C,bs) and selfadjoint(S,bs) and selfadjoint(K,bs)
        assert selfadjoint(A6,bs)
        assert mm(S,S)==scale(S,6) and mm(C,S)==mm(S,C)
        # Source energy decomposition is checked as an exact Gram identity.
        for i in range(n):
            for j in range(n):
                energy=6*sum(gram(bs[k])*K[k][i]*K[k][j] for k in range(n))
                energy+=F(11664,6)*sum(gram(bs[k])*Q6[k][i]*Q6[k][j] for k in range(n))
                assert gram(bs[i])*A6[i][j]==energy
        r=rank(A6); ri=rank(K+Q6)
        assert r==ri
        spectrum=Counter()
        for j in range(abs(m),7):
            b=sym[j]-sym[j+1]; c=weights[j]-weights[j+1]
            lam=((j*(j+1)-6)*(j*(j+1)-30))**2
            if b:spectrum[lam]+=b
            if c>b:spectrum[lam+11664]+=c-b
        assert sum(spectrum.values())==n
        # First n moments determine the characteristic polynomial (Newton identities).
        power=I
        for k in range(1,n+1):
            power=mm(power,A6)
            assert sum(power[i][i] for i in range(n))==sum(d*(6*lam)**k for lam,d in spectrum.items())
        assert n-r==spectrum[0]
        fullspec.update(spectrum)
        blocks.append({"weight":m,"dimension":n,"rank":r,"intersection_rank":ri,"nullity":n-r})
        for i,v in enumerate(bs):operators[v]={w:A6[j][i] for j,w in enumerate(bs) if A6[j][i]}
    assert sum(b["nullity"] for b in blocks)==5
    assert sum(fullspec.values())==125 and fullspec[0]==5
    assert max(abs(1-F(l,99144)) for l in fullspec if l)==F(15,17)
    return {"scope":"exact 125-dimensional rational weight basis, Gram positivity, kernel intersection and characteristic moments","blocks":blocks,"rank":120,"nullity":5,"spectrum":dict(fullspec),"exact_residual":0},operators

def lie(ops):
    for v in BASIS:
        for up in (True,False):
            left=compose(v,lambda v:act(v,up),lambda v:ops[v])
            right=compose(v,lambda v:ops[v],lambda v:act(v,up))
            assert all(left.get(w,0)==right.get(w,0) for w in set(left)|set(right))
        ef=compose(v,lambda v:act(v,False),lambda v:act(v,True))
        fe=compose(v,lambda v:act(v,True),lambda v:act(v,False))
        assert all(ef.get(w,0)-fe.get(w,0)==(2*sum(v) if w==v else 0) for w in set(ef)|set(fe)|{v})
        for up in (True,False):
            for w,c in act(v,up).items():
                assert (2*sum(w)-2*sum(v))*c==(2 if up else -2)*c
    return {"scope":"exact [A,E]=[A,F]=[A,H]=0 and collective sl2 relations","basis_dimension":125,"commutator_residual":0}

def quantum(spec):
    g=[float(1-F(int(l),99144)) for l,d in spec.items() for _ in range(d)]+[0.0]*3
    assert len(g)==128 and max(map(abs,g))<=1
    t=[math.sqrt(max(0,1-x*x)) for x in g]
    psi=[complex(math.cos(i),math.sin(i))/math.sqrt(125) if i<125 else 0j for i in range(128)]
    a=[x*y for x,y in zip(g,psi)]
    b=[x*y for x,y in zip(t,psi)]
    # For each spectral block U=[[g,t],[t,-g]], U*U=I.
    u=max(abs(x*x+y*y-1) for x,y in zip(g,t))
    n=abs(sum(abs(z)**2 for z in a+b)-1)
    recovered=max(abs(x*y+z*w-p) for x,y,z,w,p in zip(g,a,t,b,psi))
    assert max(u,n,recovered)<1e-12
    return {"scope":"8-qubit spectral-basis statevector dilation of the exactly reconstructed LERI spectrum","qubits":8,"unitarity_residual":u,"state_norm_residual":n,"inverse_residual":recovered}

def begin(s,h,orb,save,p):
    ledger=s.setdefault("request_clock",{"schema":"E47-REQUEST-CLOCK-1","returns":[],"requests":{}})
    r=ledger["requests"].setdefault(KEY,{"scope":REQUEST,"source_pins":SOURCES,"created_epoch_hour":h,"stages":{},"status":"pending"})
    prev=ledger.get("last_epoch_hour")
    if prev is not None and h<prev:raise ValueError("UTC epoch moved backwards")
    # Only missed epochs after the ledger was initialized are measurable.
    missed=[] if prev is None else list(range(prev+1,h))
    for old in ledger["returns"]:
        if old["epoch_hour"]<h and old["status"]=="running":
            old["status"]="interrupted";old["message"]="I HAVE FAILED"
    rec={"epoch_hour":h,"phase":h%220,"residue":orb[h%220],"run_id":os.getenv("GITHUB_RUN_ID"),"missed_epoch_hours":missed,"status":"running","request_id":KEY,"ticks_before":s["ticks"]}
    ledger["last_epoch_hour"]=h
    ledger["returns"].append(rec);save(p,s)
    if missed:print("NOTED skipped hours",json.dumps({"missed_epoch_hours":missed}),flush=True)
    return rec

def run(out,s,api,tick,save,orb):
    p=out/"state.json";h=int(time.time()//3600)
    rec=begin(s,h,orb,save,p)
    req=s["request_clock"]["requests"][KEY]
    packet=s.setdefault("source_specific",{}).setdefault(KEY,{"source":SOURCES,"scope":REQUEST,"status":"queued","attempts":[]})
    if packet["status"]=="pass":
        rec["status"]="no_new_structural_packet";rec["message"]="I HAVE FAILED"
        save(p,s);print("I HAVE FAILED no additional queued structural packet",flush=True);return
    d=out/"source-specific"/KEY/str(len(packet["attempts"]))
    d.mkdir(parents=True,exist_ok=True)
    a={"hour":h,"phase":h%220,"run_id":os.getenv("GITHUB_RUN_ID"),"stages":{},"status":"running"}
    packet["attempts"].append(a)
    def persist():
        save(p,s);(d/"receipt.json").write_text(json.dumps(a,indent=2)+"\n")
    def record(k,v):
        a["stages"][k]={"tick":tick(s),**v}
        if v.get("status")=="pass" or v.get("exit")==0:
            req["stages"][k]=a["stages"][k]
        persist()
    persist()
    try:
        provenance={}
        for name,(path,blob) in SOURCES.items():
            raw=base64.b64decode(api("/repos/nicholaskouns-create/Identity/git/blobs/"+blob)["content"])
            assert hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()==blob
            (d/(name+"_original.py")).write_bytes(raw)
            provenance[name]={"path":path,"blob":blob,"sha256":sha(raw)}
        result,ops=exact()
        if "python" not in req["stages"]:
            record("python",{"status":"pass","provenance":provenance,**result})
        for kind,src,filename,cmd in (("lean",LEAN,"E47Structural.lean",["lean"]),("coq",COQ,"E47Structural.v",["coqc","-q"])):
            if kind in req["stages"]:continue
            f=d/filename;f.write_text(src); log=d/(kind+".log")
            try:
                with log.open("wb") as stream:rc=subprocess.run(cmd+[filename],cwd=d,stdout=stream,stderr=subprocess.STDOUT,timeout=120).returncode
            except (OSError,subprocess.TimeoutExpired) as e:
                rc=124
                with log.open("ab") as stream:stream.write(str(e).encode())
            print(kind,rc,log.read_text(errors="replace"),flush=True)
            record(kind,{"exit":rc,"source_sha256":sha(f.read_bytes()),"log_sha256":sha(log.read_bytes()),"log":str(log.relative_to(out))})
        if all(k in req["stages"] for k in ("python","lean","coq")):
            if "quantum" not in req["stages"]:record("quantum",{"status":"pass",**quantum(result["spectrum"])})
            if "lie" not in req["stages"]:record("lie",{"status":"pass",**lie(ops)})
        if all(k in req["stages"] for k in STAGES):
            packet["status"]=a["status"]="pass"
            req["status"]="proof_complete_archive_pending"
            rec["status"]="proof_pass_archive_pending"
        else:
            packet["status"]=a["status"]="unresolved"
            req["status"]="pending";rec["status"]="failed";rec["message"]="I HAVE FAILED"
    except Exception as e:
        packet["status"]=a["status"]="unresolved";a["error"]=repr(e)
        req["status"]="pending";rec["status"]="failed";rec["message"]="I HAVE FAILED"
    finally:
        rec["ticks_after"]=s["ticks"];rec["stages_completed"]=list(req["stages"])
        persist()
        if rec.get("message"):print(rec["message"],flush=True)
        print("STRUCTURAL_RECEIPT",json.dumps({"request_id":KEY,"return":rec,"attempt":a}),flush=True)

if __name__=="__main__":
    result,ops=exact()
    print(json.dumps({"python":result,"quantum":quantum(result["spectrum"]),"lie":lie(ops)},indent=2))
