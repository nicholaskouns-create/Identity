import hashlib,json,os,re,subprocess,sys,tempfile,time,shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
R=Path(sys.argv[1]).resolve(); kind=sys.argv[2]; shard,ns=map(int,sys.argv[3].split('/')); lake=Path(sys.argv[4]).resolve() if len(sys.argv)>4 else None
EX=re.compile(r'(^|/)(upstream|vendor|rtl|third_party)/')
ext='.lean' if kind.startswith('lean') else '.v'
by={}
for r in sorted(R.iterdir()):
    for f in subprocess.run(['git','-C',str(r),'ls-files','*'+ext],capture_output=True,text=True).stdout.splitlines():
        if EX.search(f): continue
        p=r/f; h=hashlib.sha256(p.read_bytes()).hexdigest(); by.setdefault(h,[]).append((r.name,f))
def pick(l):
    o=['Identity','E47-Kartekeya']
    return sorted(l,key=lambda x:(o.index(x[0]) if x[0] in o else 9,x))
def needs(p): return bool(re.search(r'^\s*(public\s+)?import\s+(Mathlib|Aesop|Batteries|ProofWidgets|Plausible)',p.read_text(errors='replace'),re.M))
items=[]
for h,l in by.items():
    l=pick(l); p=R/l[0][0]/l[0][1]
    if ext=='.v' and re.search(r'^\s*(endmodule|always\s*@|`timescale)',p.read_text(errors='replace'),re.M): continue
    if kind=='lean-core' and needs(p): continue
    if kind=='lean-math' and not needs(p): continue
    items.append((h,l,p))
items.sort(); items=items[shard::ns]
def run(cmd,cwd,T,env=None):
    t=time.time()
    try:
        x=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True,timeout=T,env=env); return x.returncode,(x.stdout+x.stderr),time.time()-t
    except subprocess.TimeoutExpired: return 'timeout','',time.time()-t
LISTER='''
open Lean Elab Command in
run_cmd liftTermElabM do
  let env ← getEnv
  for (n, ci) in env.constants.map₂.toList do
    if n.isInternalDetail then continue
    match ci with
    | .thmInfo _ => do
      let ax ← collectAxioms n
      logInfo m!"@@THM {n} @@ {ax.toList}"
    | _ => pure ()
'''
def leanfile(it):
    h,l,p=it; src=p.read_text(); d=Path(tempfile.mkdtemp()); env=dict(os.environ)
    pre=['lake','env'] if kind=='lean-math' else []
    cwd=lake if pre else d
    repo=R/l[0][0]; built=set()
    base=subprocess.run(pre+['printenv','LEAN_PATH'],cwd=cwd,capture_output=True,text=True).stdout.strip()
    lp=f'{d}:{base}' if base else str(d)
    def dep(s,depth=0):
        for m in re.findall(r'^\s*(?:public\s+)?import\s+([\w.]+)',s,re.M):
            if m.split('.')[0] in('Mathlib','Lean','Std','Init','Aesop','Batteries','Lake') or m in built or depth>8: continue
            built.add(m); c=[q for q in repo.rglob(m.split('.')[-1]+'.lean') if not EX.search(str(q))]
            c.sort(key=lambda q:(q.parent!=p.parent,len(str(q))))
            if not c: continue
            dep(c[0].read_text(),depth+1); o=d/(m.replace('.','/')+'.olean'); o.parent.mkdir(parents=True,exist_ok=True)
            run(pre+['env',f'LEAN_PATH={lp}','lean','-o',str(o),str(c[0])],cwd,1200)
    dep(src)
    q=d/p.name; q.write_text(src); rc,o,t=run(pre+['env',f'LEAN_PATH={lp}','lean',str(q)],cwd,1500)
    res=dict(sha256=h,copies=l,rc=rc,s=round(t,1),errors=[x for x in o.splitlines() if 'error' in x][:3],theorems=[])
    if rc==0:
        s2=src if re.search(r'^\s*(public\s+)?import\s+(Lean|Mathlib)\b',src,re.M) else 'import Lean\n'+src
        q2=d/('X_'+p.name); q2.write_text(s2+'\n'+LISTER); r2,o2,_=run(pre+['env',f'LEAN_PATH={lp}','lean',str(q2)],cwd,1500)
        res['list_rc']=r2
        for n,a in re.findall(r'@@THM (\S+)\s+@@\s+\[(.*?)\]',o2,re.S): res['theorems'].append([n,[x.strip() for x in a.replace('\n',' ').split(',') if x.strip()]])
        if r2!=0: res['list_err']=o2[-300:]
    shutil.rmtree(d,ignore_errors=True); return res
def strip(s):
    o='';i=0;dp=0
    while i<len(s):
        if s.startswith('(*',i): dp+=1;i+=2;continue
        if s.startswith('*)',i) and dp: dp-=1;i+=2;continue
        if not dp:o+=s[i]
        i+=1
    return o
def coqfile(it):
    h,l,p=it; src=p.read_text(); d=Path(tempfile.mkdtemp()); repo=R/l[0][0]; built=set()
    log='NR' if re.search(r'From\s+NR\b',src) else 'E47'
    fl=['-q','-Q' if log=='NR' else '-R','.',log]
    def dep(s,depth=0):
        ms=[]
        for a in re.findall(r'Require\s+(?:Import|Export)?\s*([\w.\s]+?)\.(?=\s|$)',strip(s)): ms+=a.split()
        for m in ms:
            b=m.split('.')[-1]
            if b in built or depth>10: continue
            c=[q for q in repo.rglob(b+'.v') if not EX.search(str(q))]
            c.sort(key=lambda q:(q.parent!=p.parent,-len(os.path.commonpath([q,p])),len(str(q))))
            if not c: continue
            built.add(b); dep(c[0].read_text(),depth+1); shutil.copy(c[0],d/(b+'.v')); run(['coqc']+fl+[b+'.v'],d,1800)
    dep(src); q=d/p.name; q.write_text(src); rc,o,t=run(['coqc']+fl+[p.name],d,2700)
    res=dict(sha256=h,copies=l,rc=rc,s=round(t,1),errors=[' '.join(o.split())[-300:]] if rc else [],theorems=[])
    if rc==0:
        s=strip(src); st=[]; names=[]; ab=set()
        for m in re.finditer(r'^\s*(?:(Module)\s+(?:Import\s+|Export\s+)?(\w+)\s*(?:<?:[^=.]*)?\.(?=\s)|(Section)\s+(\w+)\s*\.|(End)\s+(\w+)\s*\.|(?:#\[[^\]]*\]\s*)?(?:Local\s+|Global\s+|Program\s+)?(Theorem|Lemma|Corollary|Proposition|Fact|Remark)\s+([\w\']+)|(Admitted|Abort)\s*\.)',s,re.M):
            if m[1]: st.append(('M',m[2]))
            elif m[3]: st.append(('S',m[4]))
            elif m[5]:
                if st: st.pop()
            elif m[7]: names.append('.'.join([x for k,x in st if k=='M']+[m[8]]))
            elif m[9]=='Abort' and names: names.pop()
        # one Print per name against the compiled module
        mod=p.stem; x=f'Require {log}.{mod}.\n'+''.join(f'Goal True. idtac "@@THM {n} @@". exact I. Qed.\nPrint Assumptions {log}.{mod}.{n}.\n' for n in names)
        (d/'Zz_assume.v').write_text(x); r2,o2,_=run(['coqc']+fl+['Zz_assume.v'],d,1500); res['list_rc']=r2
        if r2: res['list_err']=o2[-300:]
        for c in o2.split('@@THM ')[1:]:
            n,rest=c.split(' @@',1)
            res['theorems'].append([n,[] if 'Closed under the global context' in rest else re.findall(r'^([\w.\']+)\s*(?=:|\n\s+:)',rest.split('Axioms:')[-1],re.M)])
    shutil.rmtree(d,ignore_errors=True); return res
out=Path(f'out-{kind}-{shard}.json'); done=[]
with ThreadPoolExecutor(3 if kind=='lean-core' else 2) as ex:
    for r in ex.map(coqfile if ext=='.v' else leanfile,items):
        done.append(r); out.write_text(json.dumps(done)); print(r['rc'],r['s'],r['copies'][0],len(r['theorems']),r['errors'][:1],r.get('list_err','')[:150],flush=True)
