"""Source-specific exact and numerical witnesses for public RUB5 S3; no source mutation."""
from fractions import Fraction as F
from itertools import product
import json, math, hashlib, subprocess, base64, os, time
SOURCE = 'https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/certificates/rub5_c17_descent_derivation.py'
BLOB = '07bc70cd811fb31ab0564c1382c09cf95f892080'
LEAN = '''import Lean
namespace Rub5Minimax
theorem endpoint_lower_bound (p q : Int) :
    17 * (q - 11664*p) >= 15*q ∨ 17 * (186624*p - q) >= 15*q := by omega
theorem endpoint_balance_iff (p q : Int) :
    (17 * (q - 11664*p) <= 15*q ∧ 17 * (186624*p - q) <= 15*q) ↔ q = 99144*p := by omega
theorem interval_bound (l : Int) (hl : 11664 <= l) (hu : l <= 186624) :
    -87480 <= 99144-l ∧ 99144-l <= 87480 := by omega
theorem endpoint_attainment : 17 * (99144-11664 : Int) = 15*99144 ∧ 17 * (186624-99144 : Int) = 15*99144 := by decide
#print axioms endpoint_lower_bound
#print axioms endpoint_balance_iff
#print axioms interval_bound
#print axioms endpoint_attainment
end Rub5Minimax
'''
COQ = '''From Coq Require Import ZArith Lia.
Open Scope Z_scope.
Theorem endpoint_lower_bound (p q : Z) :
  17 * (q - 11664*p) >= 15*q \\/ 17 * (186624*p - q) >= 15*q.
Proof. lia. Qed.
Theorem endpoint_balance_iff (p q : Z) :
  (17 * (q - 11664*p) <= 15*q /\\ 17 * (186624*p - q) <= 15*q) <-> q = 99144*p.
Proof. lia. Qed.
Theorem interval_bound (l : Z) : 11664 <= l -> l <= 186624 ->
  -87480 <= 99144-l /\\ 99144-l <= 87480.
Proof. lia. Qed.
Theorem endpoint_attainment : 17 * (99144-11664) = 15*99144 /\\ 17 * (186624-99144) = 15*99144.
Proof. lia. Qed.
Print Assumptions endpoint_lower_bound.
Print Assumptions endpoint_balance_iff.
Print Assumptions interval_bound.
Print Assumptions endpoint_attainment.
'''
def exact():
    spectrum = [0,2,6,12,20,30,42]
    nonzero = [((l-6)*(l-30))**2 for l in spectrum if l not in (6,30)]
    a,b = min(nonzero),max(nonzero)
    q = (a+b)//2
    assert (a,b,q)==(11664,186624,99144)
    assert F(2,a+b)==F(1,99144)
    gam=[1-F(v,q) for v in nonzero]
    assert max(map(abs,gam))==F(15,17)
    left=(17-15,-17*a); right=(-17-15,17*b)
    assert left==(2,-2*99144) and right==(-32,32*99144)
    assert 16*left[0]+right[0]==16*left[1]+right[1]==0
    assert q-a==b-q==87480 and F(87480,q)==F(15,17)
    return {'source':SOURCE,'source_blob':BLOB,'gap':a,'norm':b,'normalizer':q,'radius':str(F(15,17)), 'endpoint_difference_coefficients':[left,right], 'exact_residual':0,'scope':'source S3 and general integer-scaled minimax inequalities (q>0 for step p/q)'}
def quantum():
    dims=[1,9,25,28,27,22,13]
    g=[1-((l-6)*(l-30))**2/99144 for l,d in zip([0,2,6,12,20,30,42],dims) for _ in range(d)]+[0]*3
    error=max(abs(x*x+(math.sqrt(max(0,1-x*x)))**2-1) for x in g)
    psi=[complex(math.cos(i),math.sin(i))/math.sqrt(125) if i<125 else 0j for i in range(128)]
    out0=[x*y for x,y in zip(g,psi)]
    out1=[math.sqrt(max(0,1-x*x))*y for x,y in zip(g,psi)]
    norm=sum(abs(z)**2 for z in out0+out1)
    p=sum(abs(z)**2 for z in out0)
    expected=sum(x*x for x in g[:125])/125
    assert error<1e-14 and abs(norm-1)<1e-14 and abs(p-expected)<1e-14
    return {'qubits':8,'unitarity_residual':error,'state_norm_residual':abs(norm-1),'postselection_probability':p,'postselection_residual':abs(p-expected),'scope':'spectral-basis statevector dilation, not hardware execution'}
def lie():
    basis=list(product(range(-2,3),repeat=3))
    def act(v,up):
        out={}
        for k,m in enumerate(v):
            c=2-m if up else 2+m
            if c:
                w=list(v);w[k]+=1 if up else -1;out[tuple(w)]=c
        return out
    def compose(v,first,second):
        out={}
        for w,c in act(v,first).items():
            for z,d in act(w,second).items():out[z]=out.get(z,0)+c*d
        return out
    for v in basis:
        ef=compose(v,False,True);fe=compose(v,True,False)
        for w in set(ef)|set(fe)|{v}:
            assert ef.get(w,0)-fe.get(w,0)==(2*sum(v) if w==v else 0)
        for up in (True,False):
            for w,c in act(v,up).items():assert (2*sum(w)-2*sum(v))*c==(2 if up else -2)*c
    return {'basis_dimension':len(basis),'commutator_residual':0,'scope':'exact collective sl2 relations [E,F]=H and [H,E/F]=±2E/F in weight basis'}
def run(out,s,api,tick,save):
    """Bounded, resumable source-specific packet. Never marks missing compilation as passing."""
    key=BLOB+':S3:minimax-v1'
    o=s.setdefault('source_specific',{}).setdefault(key,{'source':SOURCE,'blob':BLOB,'attempts':[],'status':'queued'})
    if o['status']=='pass':return
    h=int(time.time()//3600)
    if o['attempts'] and o['attempts'][-1]['hour']==h:return
    d=out/'source-specific'/key.replace(':','_')/str(len(o['attempts']))
    d.mkdir(parents=True,exist_ok=True)
    a={'hour':h,'phase':h%220,'run_id':os.getenv('GITHUB_RUN_ID'),'status':'running','stages':{}}
    o['attempts'].append(a)
    def persist():
        save(out/'state.json',s)
        (d/'receipt.json').write_text(json.dumps(a,indent=2)+'\n')
    def record(name,value):
        a['stages'][name]={'tick':tick(s),**value};persist()
    persist()
    try:
        raw=base64.b64decode(api('/repos/nicholaskouns-create/E47-Kartekeya/git/blobs/'+BLOB)['content'])
        assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==BLOB
        (d/'original.py').write_bytes(raw)
        record('python',{'status':'pass','source_sha256':hashlib.sha256(raw).hexdigest(),**exact()})
        for name,source,filename,cmd in [('lean',LEAN,'Rub5Minimax.lean',['lean']),('coq',COQ,'Rub5Minimax.v',['coqc','-q'])]:
            f=d/filename;f.write_text(source)
            log=d/(name+'.log')
            try:
                with log.open('wb') as stream:
                    r=subprocess.run(cmd+[filename],cwd=d,stdout=stream,stderr=subprocess.STDOUT,timeout=90)
                    rc=r.returncode
            except (OSError,subprocess.TimeoutExpired) as e:
                rc=124
                with log.open('ab') as stream:stream.write(str(e).encode())
            record(name,{'exit':rc,'source_sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'log_sha256':hashlib.sha256(log.read_bytes()).hexdigest(),'log':str(log.relative_to(out))})
            print(name,rc,log.read_text(errors='replace'),flush=True)
        if any(a['stages'][k]['exit']!=0 for k in ('lean','coq')):
            o['status']=a['status']='unresolved';persist();return
        record('quantum',{'status':'pass',**quantum()})
        record('lie',{'status':'pass',**lie()})
        o['status']=a['status']='pass'
    except Exception as e:
        o['status']=a['status']='unresolved';a['error']=repr(e)
    finally:
        persist();print('SOURCE_SPECIFIC_RECEIPT',json.dumps(a),flush=True)
if __name__=='__main__':
    print(json.dumps({'python':exact(),'quantum':quantum(),'lie':lie()},indent=2))
