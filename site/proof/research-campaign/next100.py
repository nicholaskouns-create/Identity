#!/usr/bin/env python3
"""100 source-pinned claims. Exact finite propositions, not 100 general theorems.
Run under the same five-stage clock and independent Lean/Coq compiler model.
"""
import argparse, hashlib, json, os, sys, subprocess, base64, time, traceback, runpy
from pathlib import Path
from fractions import Fraction as F
from collections import Counter
from urllib.request import Request,urlopen
from itertools import product
import numpy as np
from run import clock_return, MU, ORB
OWNER="nicholaskouns-create"
SOURCES={
 'weight':('Identity','validation/e47_weightblock_charpoly_exact.py','c0acb9e663b7c55c3962fc5e8c8de63a2126c8f6'),
 'moment':('Identity','validation/e47_concrete_moment_inversion.py','ddca2480fa6d2dc27b468cf1b04e05b5c659de07'),
 'poly':('Identity','validation/e47_polynomial_certificates.py','83780b8bf39ea494271f3e77cf7e1dcb7129264f'),
 'congruence':('Identity','validation/e47_projector_polynomial_congruences.py','8a4a43e01c842b7ec275a5a6d94a7faecf14bb1d'),
 'rubik':('E47-Kartekeya','research/drive-curation/20261003/rubik_unification_exact_proof.py','a7e12992a039ea3e40f7a3e7ad8dfaf1dce79968'),
 'radix':('E47-Kartekeya','research/drive-curation/20261003/validate_sexagesimal_city.py','5f7be3c61291aa4a0cc4ef667ef338f72c0f835b'),
 'lie':('Identity','validation/e47_tensor_bracket_trace_exact.py','6349299b5176a72c9e0ed6a86da904ebb6acf792')}
def sha(b):return hashlib.sha256(b).hexdigest()
def save(p,x):
    t=p.with_suffix('.tmp');t.write_text(json.dumps(x,indent=2)+'\n');os.replace(t,p)
def source(out,key):
    repo,path,blob=SOURCES[key]
    h={'Accept':'application/vnd.github+json','User-Agent':'E47-next100'}
    if os.getenv('GH_TOKEN'):h['Authorization']='Bearer '+os.environ['GH_TOKEN']
    with urlopen(Request(f'https://api.github.com/repos/{OWNER}/{repo}/git/blobs/{blob}',headers=h),timeout=30) as r:
        raw=base64.b64decode(json.load(r)['content'])
    assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==blob
    p=out/'sources'/(key+'.py');p.write_bytes(raw)
    return p,{'repo':repo,'path':path,'blob':blob,'sha256':sha(raw),'url':f'https://github.com/{OWNER}/{repo}/blob/main/{path}'}
def original(p,out,key,args=()):
    log=out/'sources'/(key+'.log')
    with log.open('wb') as f:
        r=subprocess.run([sys.executable,str(p),*args],cwd=out,stdout=f,stderr=subprocess.STDOUT,timeout=180)
    assert r.returncode==0,(key,r.returncode,log.read_text()[-2000:])
    return log.read_text()
def L(x):
    if isinstance(x,(list,tuple)):return '['+', '.join(L(y) for y in x)+']'
    return str(int(x))
def C(x):
    if isinstance(x,(list,tuple)):return '['+'; '.join(C(y) for y in x)+']'
    return '('+str(int(x))+'%Z)'
def N(x):return str(int(x))
LEAN_HEAD='''import Lean
set_option maxRecDepth 8192
set_option maxHeartbeats 0
namespace Next100
def dot (a b : List Int) : Int := (a.zip b).foldl (fun s p => s + p.1 * p.2) 0
def col (a : List (List Int)) (j : Nat) : List Int := a.map (fun r => r[j]?.getD 0)
def mm (a b : List (List Int)) : List (List Int) :=
  a.map (fun r => (List.range b.length).map (fun j => dot r (col b j)))
def ident (n : Nat) : List (List Int) :=
  (List.range n).map (fun i => (List.range n).map (fun j => if i == j then 1 else 0))
def tr (a : List (List Int)) : Int :=
  (List.range a.length).foldl (fun s i => s + ((a[i]?.getD [])[i]?.getD 0)) 0
def momentsAux (a p : List (List Int)) : Nat → List Int
  | 0 => []
  | n+1 => tr p :: momentsAux a (mm p a) n
def moments (a : List (List Int)) (n : Nat) : List Int := momentsAux a (ident a.length) n
def peval (p : List Int) (x : Int) : Int := p.foldr (fun a b => a + x*b) 0
def padd : List Int → List Int → List Int
  | [], b => b
  | a, [] => a
  | x::xs, y::ys => (x+y)::padd xs ys
def pmul : List Int → List Int → List Int
  | [], _ => []
  | x::xs, b => padd (b.map (fun y => x*y)) (if xs.isEmpty then [] else 0::pmul xs b)
def roots (rs : List Int) : List Int := rs.foldl (fun a x => pmul a [-x,1]) [1]
def scale (n : Int) (a : List Int) : List Int := a.map (fun x => n*x)
def perm4 (p : List Nat) : List Nat :=
  (List.range 125).map (fun i => p[p[p[p[i]?.getD 125]?.getD 125]?.getD 125]?.getD 125)
'''
COQ_HEAD='''From Coq Require Import List ZArith Bool.
Import ListNotations.
Open Scope Z_scope.
Definition dot (a b : list Z) : Z := fold_left (fun s p => s + fst p * snd p) (combine a b) 0.
Definition col (a : list (list Z)) (j : nat) : list Z := map (fun r => nth j r 0) a.
Definition mm (a b : list (list Z)) : list (list Z) :=
  map (fun r => map (fun j => dot r (col b j)) (seq 0 (length b))) a.
Definition ident (n : nat) : list (list Z) :=
  map (fun i => map (fun j => if Nat.eqb i j then 1 else 0) (seq 0 n)) (seq 0 n).
Definition tr (a : list (list Z)) : Z :=
  fold_left (fun s i => s + nth i (nth i a []) 0) (seq 0 (length a)) 0.
Fixpoint momentsAux (a p : list (list Z)) (n : nat) : list Z :=
  match n with O => [] | S k => tr p :: momentsAux a (mm p a) k end.
Definition moments (a : list (list Z)) (n : nat) := momentsAux a (ident (length a)) n.
Definition peval (p : list Z) (x : Z) : Z := fold_right (fun a b => a+x*b) 0 p.
Fixpoint padd (a b : list Z) : list Z :=
  match a,b with [],_ => b | _,[] => a | x::xs,y::ys => (x+y)::padd xs ys end.
Fixpoint pmul (a b : list Z) : list Z :=
  match a with [] => [] | x::xs => padd (map (fun y => x*y) b)
    (match xs with [] => [] | _ => 0::pmul xs b end) end.
Definition roots (rs : list Z) : list Z := fold_left (fun a x => pmul a [-x;1]) rs [1].
Definition scale (n : Z) (a : list Z) : list Z := map (fun x => n*x) a.
Definition perm4 (p : list nat) : list nat :=
  map (fun i => nth (nth (nth (nth i p 125%nat) p 125%nat) p 125%nat) p 125%nat) (seq 0 125).
'''
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--out',required=True);ap.add_argument('--clock-reference',required=True);a=ap.parse_args()
    out=Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True);(out/'sources').mkdir(exist_ok=True)
    ref=json.loads(Path(a.clock_reference).read_text());assert ref=={'mu':MU,'period':len(ORB),'orbit':ORB}
    h=int(time.time()//3600)
    state={'schema':'E47-NEXT100-1','run_id':os.getenv('GITHUB_RUN_ID'),'commit':os.getenv('GITHUB_SHA'),'epoch_hour':h,'phase':h%220,'claims':[],'sources':{},'ticks':0}
    def persist():save(out/'receipt.json',state)
    persist()
    pp={}
    for k in SOURCES:
        pp[k],state['sources'][k]=source(out,k);persist()
    # Execute the actual pinned validators, retaining all stdout.
    weightlog=original(pp['weight'],out,'weight')
    w=json.JSONDecoder().raw_decode(weightlog.lstrip())[0]
    original(pp['moment'],out,'moment')
    original(pp['poly'],out,'poly')
    original(pp['congruence'],out,'congruence')
    original(pp['radix'],out,'radix')
    original(pp['lie'],out,'lie')
    m=runpy.run_path(str(pp['moment']));g=runpy.run_path(str(pp['weight']))
    r=runpy.run_path(str(pp['rubik']));sx=runpy.run_path(str(pp['radix']))
    c=m['casimir'](); actual=m['traces'](c); roots0=m['ROOTS']; dims=m['CANDIDATE_MULT']; rows=[m['product_poly'](i) for i in range(7)]
    lean=[LEAN_HEAD];coq=[COQ_HEAD];claims=state['claims'];blocks=[]
    def add(key,label,src,ls,cs,ok,scope,kind='scalar'):
        i=len(claims)+1;name=f'claim_{i:03d}'
        item={'id':i,'name':name,'key':key,'claim':label,'source':src,'scope':scope,'kind':kind,'stages':{}}
        item['lean_statement']=ls;item['coq_statement']=cs
        item['proposition_sha256']=sha((ls+'\n'+cs).encode())
        assert not any(x['key']==key or x['proposition_sha256']==item['proposition_sha256'] for x in claims),key
        item['stages']['python']={'status':'pass' if ok else 'fail','clock':clock_return()}
        state['ticks']+=220;claims.append(item);persist()
        lean.append(f'theorem {name} : {ls} := by native_decide')
        coq.append(f'Theorem {name} : {cs}. Proof. vm_compute. reflexivity. Qed.')
    for b in w['weight_blocks']:
        z=b['weight'];ix=[i for i in range(125) if 6-sum(m['xyz'](i))==z]
        block=[[c[i].get(j,0) for j in ix] for i in ix];blocks.append(block)
        n=len(ix);roots_b={int(k):v for k,v in b['roots'].items()}
        expected=[sum(v*k**p for k,v in roots_b.items()) for p in range(n+1)]
        power=[[int(i==j) for j in range(n)] for i in range(n)]
        observed=[]
        for p in range(n+1):
            observed.append(sum(power[i][i] for i in range(n)))
            power=g['mm'](power,block)
        tag='n'+str(-z) if z<0 else 'p'+str(z)
        lean.append(f'def block_{tag} : List (List Int) := {L(block)}')
        coq.append(f'Definition block_{tag} : list (list Z) := {C(block)}.')
        add('block-'+str(z),f'Weight {z}: exact moments Tr(C_m^k), k=0..{n}, match roots {roots_b}','weight',f'moments block_{tag} {n+1} = {L(expected)}',f'moments block_{tag} {n+1}%nat = {C(expected)}',observed==expected,'finite concrete matrix moment vector; Newton characteristic-polynomial interpretation is external','spectral')
    for i,x in enumerate(roots0):
        for j,y in enumerate(roots0):
            coeff=rows[i];d=sum(coeff[k]*x**k for k in range(7));v=d if i==j else 0
            obs=sum(coeff[k]*y**k for k in range(7))
            # Original assertion: evaluation of the row polynomial at root j.
            add(f'lagrange-{i}-{j}',f'L_{i}({y}) = {v} (L_{i}=product over roots except {x})','moment',f'peval (roots {L([q for q in roots0 if q!=x])}) ({y}:Int) = ({v}:Int)',f'peval (roots {C([q for q in roots0 if q!=x])}) {C(y)} = {C(v)}',obs==v,'one entry of exact 7x7 unnormalized Lagrange evaluation matrix','spectral')
    for i,x in enumerate(roots0):
        d=sum(rows[i][k]*x**k for k in range(7)); obs=sum(rows[i][k]*actual[k] for k in range(7))
        add(f'recover-{x}',f'Lagrange moment recovery at C={x}: dot(L_{i}, moments) = {d} × {dims[i]}','moment',f'dot (roots {L([q for q in roots0 if q!=x])}) {L(actual)} = ({d}:Int)*{dims[i]}',f'dot (roots {C([q for q in roots0 if q!=x])}) {C(actual)} = {C(d)} * {C(dims[i])}',obs==d*dims[i],'exact moment inversion row using source-computed global moments','spectral')
    tags=['n'+str(-z) if z<0 else 'p'+str(z) for z in range(-6,7)]
    for k in range(3,7):
        le='+'.join(f'((moments block_{t} {k+1})[{k}]?.getD 0)' for t in tags)
        ce='+'.join(f'(nth {k}%nat (moments block_{t} {k+1}%nat) 0)' for t in tags)
        add(f'trace-{k}',f'Tr(C^{k}) = {actual[k]}','moment',f'{le} = ({actual[k]}:Int)',f'{ce} = {C(actual[k])}',actual[k]==sum(d*x**k for d,x in zip(dims,roots0)),'full trace via all concrete weight blocks','spectral')
    # Full polynomial coefficient identities from the two archived validators.
    K=[6,30];T=[0,2,12,20,31,42];M=list(roots0);Q=[10080,5488,-1352,71,-1];D=1814400;R=[312480,160048,-47400,3553,-102,1]
    import sympy as sp
    x=sp.symbols('x');pr=lambda rr:sp.prod(x-v for v in rr);q=sum(v*x**i for i,v in enumerate(Q));rr=sum(v*x**i for i,v in enumerate(R))
    for name,val in [('kp',K),('tp',T),('mp',M)]:
        lean.append(f'def {name} : List Int := roots {L(val)}')
        coq.append(f'Definition {name} : list Z := roots {C(val)}.')
    add('poly-kill','K(x)T(x)=(x−31)M(x)','poly','pmul kp tp = pmul [-31,1] mp','pmul kp tp = pmul [-31;1] mp',sp.expand(pr(K)*pr(T)-(x-31)*pr(M))==0,'integer polynomial coefficient identity','spectral')
    add('poly-bezout','T(x)+K(x)Q(x)=1814400','poly',f'padd tp (pmul kp {L(Q)}) = [1814400,0,0,0,0,0,0]',f'padd tp (pmul kp {C(Q)}) = [1814400;0;0;0;0;0;0]',sp.expand(pr(T)+pr(K)*q-D)==0,'integer polynomial Bezout identity with zero padding','spectral')
    add('poly-idem','T(x)^2−1814400T(x)=M(x)R(x)','congruence',f'padd (pmul tp tp) (scale (-1814400) tp) = pmul mp {L(R)}',f'padd (pmul tp tp) (scale (-1814400) tp) = pmul mp {C(R)}',sp.expand(pr(T)**2-D*pr(T)-pr(M)*rr)==0,'integer polynomial projector congruence','spectral')
    tcoeff=[0,-624960,430848,-66940,4088,-107,1];mcoeff=[0,3628800,-3110400,808848,-89280,4648,-112,1]
    add('poly-t','T ascending coefficients = '+str(tcoeff),'congruence',f'tp = {L(tcoeff)}',f'tp = {C(tcoeff)}',list(reversed(sp.Poly(pr(T),x).all_coeffs()))==tcoeff,'full coefficient vector','spectral')
    add('poly-m','M ascending coefficients = '+str(mcoeff),'congruence',f'mp = {L(mcoeff)}',f'mp = {C(mcoeff)}',list(reversed(sp.Poly(pr(M),x).all_coeffs()))==mcoeff,'full coefficient vector','spectral')
    ops=r['professor_cube_operators']();perms={}
    for name,A in ops.items():
        p=np.argmax(A,axis=0).tolist();perms[name]=p
        assert len(set(p))==125 and np.array_equal(A,np.eye(125)[:,p])
        ok=all(p[p[p[p[i]]]]==i for i in range(125))
        add('rubik-'+name,f'{name}: P^4=I on all 125 carrier coordinates','rubik',f'perm4 {L(p)} = List.range 125','perm4 ['+'; '.join(str(v)+'%nat' for v in p)+'] = seq 0 125',ok,'finite source-defined permutation table; padding not part of claim','rubik')
    parse=sx['parse_sexagesimal']
    radix=[
      ('eighth','(7×60+30)/60²=1/8','8*(7*60+30)=60^2',8*parse('0;07,30')==1),
      ('scaled-eighth','125×(7×60+30)/60²=125/8','8*125*(7*60+30)=125*60^2',125*parse('0;07,30')==F(125,8)),
      ('area','5;03,20 = 91/18','18*(5*60^2+3*60+20)=91*60^2',parse('5;03,20')==F(91,18)),
      ('omega','0;22,33,36 = 47/125','125*(22*60^2+33*60+36)=47*60^3',parse('0;22,33,36')==F(47,125)),
      ('gap','3,14,24 = 11664','3*60^2+14*60+24=11664',parse('3,14,24')==11664),
      ('norm','51,50,24 = 186624','51*60^2+50*60+24=186624',parse('51,50,24')==186624),
      ('step','2/186624 = 1/93312','2*93312=186624',F(2,186624)==F(1,93312))]
    for key,label,formula,ok in radix:
        lft,rgt=formula.split('=')
        add('radix-'+key,label,'radix',f'({lft}:Int)=({rgt}:Int)',f'({lft})%Z=({rgt})%Z',ok,'exact cross-multiplied radix or rational equality')
    assert len(claims)==100
    lean.extend([f'#print axioms {c["name"]}' for c in claims]);lean.append('end Next100')
    coq.extend([f'Print Assumptions {c["name"]}.' for c in claims])
    (out/'Next100.lean').write_text('\n'.join(lean)+'\n');(out/'Next100.v').write_text('\n'.join(coq)+'\n')
    for stage,cmd,file in [('lean',['lean'],'Next100.lean'),('coq',['coqc','-q'],'Next100.v')]:
        log=out/(stage+'.log')
        try:
            with log.open('wb') as f:rc=subprocess.run(cmd+[file],cwd=out,stdout=f,stderr=subprocess.STDOUT,timeout=1200).returncode
        except (OSError,subprocess.TimeoutExpired) as exc:
            rc=124
            with log.open('ab') as f:f.write(str(exc).encode())
        output=log.read_text(errors='replace')
        state[stage]={'exit':rc,'source_sha256':sha((out/file).read_bytes()),'log_sha256':sha(log.read_bytes())}
        # A batch failure is not a success for any row, even if preceding rows compiled.
        for item in claims:
            item['stages'][stage]={'status':'pass' if rc==0 else 'unresolved','exit':rc,'clock':clock_return()};state['ticks']+=220
        persist();print(stage,'exit',rc,output[-12000:],flush=True)
    # Quantum / Lie witnesses are shared by source family, not 78 separate physical experiments.
    vals=np.array([1-((v-6)*(v-30))**2/99144 for v,d in zip(roots0,dims) for _ in range(d)]+[0]*3)
    st=np.exp(1j*np.arange(128));st[125:]=0;st/=np.linalg.norm(st)
    b=np.sqrt(np.maximum(0,1-vals**2));qres=float(np.max(np.abs(vals**2+b**2-1)))
    normres=abs(float(np.linalg.norm(np.r_[vals*st,b*st])**2)-1)
    spectral_q={'unitarity_residual':qres,'state_norm_residual':normres,'qubits':8,'status':'pass' if max(qres,normres)<1e-12 else 'fail','scope':'shared spectral-basis block dilation; not independent proof of every polynomial claim'}
    # Exact integer Lie commutators, independent source validator already executed.
    z=np.diag([6-sum(m['xyz'](i)) for i in range(125)]).astype(np.int64)
    up,down=m['generators']()
    U=np.array([[row.get(j,0) for j in range(125)] for row in up],dtype=np.int64)
    V=np.array([[row.get(j,0) for j in range(125)] for row in down],dtype=np.int64)
    cm=lambda a,b:a@b-b@a
    CM=V@U+z@(z+np.eye(125,dtype=np.int64))
    lres=max(int(np.max(np.abs(v))) for v in [cm(z,U)-U,cm(z,V)+V,cm(U,V)-2*z,cm(CM,z),cm(CM,U),cm(CM,V)])
    spectral_l={'status':'pass' if lres==0 else 'fail','exact_commutator_residual':lres,'scope':'shared 125-dimensional source-defined collective Lie algebra'}
    state['shared_quantum']=spectral_q;state['shared_lie']=spectral_l
    for item in claims:
        kind=item['kind']
        if kind=='spectral':qr=spectral_q;lr=spectral_l
        elif kind=='rubik':
            p=perms[item['key'][6:]];v=np.r_[st[:125],np.zeros(3,complex)]
            vv=v.copy()
            for _ in range(4):
                nv=vv.copy();nv[np.array(p)]=vv[:125];vv=nv
            residual=float(np.max(np.abs(vv-v)));qnorm=abs(float(np.linalg.norm(vv))-1)
            qr={'status':'pass' if max(residual,qnorm)<1e-12 else 'fail','qubits':7,'order_four_residual':residual,'norm_residual':qnorm,'scope':'permutation unitary with three idle basis states'}
            lr={'status':'not_applicable','reason':'discrete finite permutation; no source-specific continuous Lie generator for this claim'}
        else:
            qr={'status':'not_applicable','reason':'scalar arithmetic identity has no source-defined quantum dynamics'}
            lr={'status':'not_applicable','reason':'scalar arithmetic identity has no source-defined Lie algebra'}
        for stage,result in [('quantum',qr),('lie',lr)]:
            item['stages'][stage]={**result,'clock':clock_return()};state['ticks']+=220
        persist()
    counts=Counter(y['status'] for i in claims for y in i['stages'].values())
    triple=sum(all(i['stages'][s]['status']=='pass' for s in ['python','lean','coq']) for i in claims)
    state['summary']={'claims':len(claims),'triple':triple,'stages':dict(counts),'logical_ticks':state['ticks']}
    state['outputs']={str(p.relative_to(out)):sha(p.read_bytes()) for p in sorted(out.rglob('*')) if p.is_file() and p.name!='receipt.json'}
    persist()
    for i in claims:print('CLAIM',i['id'],i['key'],i['claim'],' '.join(s+'='+v['status'] for s,v in i['stages'].items()),flush=True)
    print('NEXT100_SUMMARY',json.dumps(state['summary']),flush=True)
    return 0 if triple==100 and not counts.get('fail') and not counts.get('unresolved') else 1
if __name__=='__main__':
    sys.exit(main())
