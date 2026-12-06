#!/usr/bin/env python3
"""Read-only public Python corpus inventory; compile exact scalar obligations, not arbitrary source."""
import ast,base64,hashlib,json,os,subprocess,time,argparse
from pathlib import Path
from collections import Counter
from urllib.request import Request,urlopen
from urllib.parse import quote
OWNER="nicholaskouns-create"
def sha(b):return hashlib.sha256(b).hexdigest()
def save(p,v):
    t=p.with_suffix(".tmp");t.write_text(json.dumps(v,indent=2)+"\n");os.replace(t,p)
def api(path):
    h={"Accept":"application/vnd.github+json","User-Agent":"E47-proof-miner"}
    if os.getenv("GH_TOKEN"):h["Authorization"]="Bearer "+os.environ["GH_TOKEN"]
    with urlopen(Request("https://api.github.com"+path,headers=h),timeout=20) as r:return json.load(r)
def clock():
    z=2;seen={};a=[]
    while z not in seen:seen[z]=len(a);a.append(z);z=z*z%5875
    assert seen[z]==2 and len(a)-2==220
    return a[2:]
ORB=clock()
def tick(s):
    z=ORB[0]
    for _ in ORB:z=z*z%5875
    assert z==ORB[0];s["ticks"]+=220
    return s["ticks"]
def expr(n):
    if isinstance(n,ast.Constant) and type(n.value) is int and abs(n.value)<10**12:return n.value,str(n.value)
    if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.USub):
        a,x=expr(n.operand);return -a,"(-"+x+")"
    if isinstance(n,ast.BinOp):
        a,x=expr(n.left);b,y=expr(n.right)
        if isinstance(n.op,ast.Add):v,op=a+b,"+"
        elif isinstance(n.op,ast.Sub):v,op=a-b,"-"
        elif isinstance(n.op,ast.Mult):v,op=a*b,"*"
        elif isinstance(n.op,ast.Pow) and 0<=b<=32:v,op=a**b,"^";y=str(b)
        else:raise ValueError("not supported")
        if abs(v).bit_length()>256:raise ValueError("size")
        return v,f"({x}{op}{y})"
    raise ValueError("nonliteral")
def discover(s):
    page=1
    while True:
        rows=api(f"/users/{OWNER}/repos?type=owner&per_page=100&page={page}")
        for r in rows:
            if r["private"] or r["fork"] or r.get("disabled"):continue
            name=r["name"];root=f"/repos/{OWNER}/{quote(name,safe='')}"
            try:
                head=api(root+"/commits/"+quote(r["default_branch"],safe=""))["sha"]
                if s["repos"].get(name)==head:continue
                tree=api(root+"/git/trees/"+head+"?recursive=1")
                for f in tree["tree"]:
                    if f["type"]!="blob" or not f["path"].endswith(".py"):continue
                    if set(f["path"].split("/"))&{"vendor","venv",".venv","node_modules","site-packages"}:continue
                    key=name+":"+f["path"]+":"+f["sha"]
                    s["files"].setdefault(key,{"repo":name,"path":f["path"],"blob":f["sha"],"size":f.get("size",0),"status":"queued","obligations":[]})
                if tree.get("truncated"):s["errors"].append([name,"truncated tree"])
                else:s["repos"][name]=head
            except Exception as e:s["errors"].append([name,str(e)])
        if len(rows)<100:break
        page+=1
def compile_one(d,kind,l,r,tactic,n):
    p=d/(kind+str(n)+(".lean" if kind=="lean" else ".v"))
    p.write_text(f"theorem mined : ({l} : Int) = ({r} : Int) := by {tactic}\n" if kind=="lean" else f"From Coq Require Import ZArith.\nOpen Scope Z_scope.\nTheorem mined : ({l})%Z = ({r})%Z. Proof. {tactic}. Qed.\n")
    log=p.with_suffix(p.suffix+".log")
    try:
        with log.open("wb") as f:rc=subprocess.run(["lean",p.name] if kind=="lean" else ["coqc","-q",p.name],cwd=d,stdout=f,stderr=subprocess.STDOUT,timeout=45).returncode
    except (OSError,subprocess.TimeoutExpired) as e:rc=124;log.write_text(str(e))
    return {"exit":rc,"tactic":tactic,"source_sha256":sha(p.read_bytes()),"log_sha256":sha(log.read_bytes())}
def extract(f):
    if f["size"]>250000:f["status"]="deferred_size";return
    b=api(f"/repos/{OWNER}/{quote(f['repo'],safe='')}/git/blobs/{f['blob']}")
    raw=base64.b64decode(b["content"]);assert hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()==f["blob"]
    f["sha256"]=sha(raw);tree=ast.parse(raw);un=[]
    f["unformulated_assertions"]=[]
    for n in ast.walk(tree):
        if not isinstance(n,ast.Assert):continue
        try:
            t=n.test
            if not isinstance(t,ast.Compare) or len(t.ops)!=1 or not isinstance(t.ops[0],ast.Eq):raise ValueError()
            a,l=expr(t.left);b,r=expr(t.comparators[0])
            f["obligations"].append({"line":n.lineno,"left":l,"right":r,"values":[a,b],"attempts":{},"status":"queued","scope":"literal assertion identity, not proof of enclosing program"})
        except Exception:
            un.append(n.lineno)
            f["unformulated_assertions"].append({"line":n.lineno,"proposition":ast.get_source_segment(raw.decode("utf-8",errors="replace"),n.test) or ast.unparse(n.test),"status":"requires_source_specific_formulation"})
    f["unformulated_lines"]=un;f["status"]="extracted"
def main():
    a=argparse.ArgumentParser();a.add_argument("--out",required=True);a.add_argument("--reference",required=True);args=a.parse_args()
    out=Path(args.out).resolve();out.mkdir(parents=True,exist_ok=True);p=out/"state.json"
    assert json.loads(Path(args.reference).read_text())=={"mu":2,"period":220,"orbit":ORB}
    s=json.loads(p.read_text()) if p.exists() else {"schema":"E47-LITERAL-MINER-1","ticks":0,"repos":{},"files":{},"errors":[]}
    h=int(time.time()//3600);s["clock"]={"epoch_hour":h,"phase":h%220,"residue":ORB[h%220]}
    s["errors"]=[]
    # Advance a nonliteral, source-specific obligation before corpus discovery.
    from rub5_minimax import run as run_source_specific
    run_source_specific(out,s,api,tick,save)
    from structural_clock import run as run_structural
    run_structural(out,s,api,tick,save,ORB)
    try:discover(s)
    except Exception as e:s["errors"].append(["discovery",str(e)])
    save(p,s)
    for key,f in list(s["files"].items()):
        if f["status"]!="queued" and not (f["status"]=="extracted" and "unformulated_assertions" not in f and not f["obligations"]):continue
        if sum(1 for x in s["files"].values() if x.get("extracted_hour")==h)>=25:break
        try:extract(f);f["extracted_hour"]=h
        except Exception as e:f["error"]=str(e);f["attempts"]=f.get("attempts",0)+1;f["status"]="deferred_error" if f["attempts"]>=3 else "queued";f["extracted_hour"]=h
        save(p,s)
    count=0
    for key,f in s["files"].items():
        for i,o in enumerate(f["obligations"]):
            if o["status"] in ("pass","counterexample","unresolved"):continue
            if count>=30:break
            count+=1
            if "python" not in o:
                o["python"]={"status":"pass" if o["values"][0]==o["values"][1] else "counterexample","tick":tick(s)}
                if o["python"]["status"]=="counterexample":o["status"]="counterexample";save(p,s);continue
            d=out/"witnesses"/sha(key.encode())/str(i);d.mkdir(parents=True,exist_ok=True)
            for kind,tactics in (("lean",["decide","native_decide"]),("coq",["reflexivity","vm_compute. reflexivity"])):
                hist=o["attempts"].setdefault(kind,[])
                if any(x["exit"]==0 for x in hist) or len(hist)>=len(tactics):continue
                result=compile_one(d,kind,o["left"],o["right"],tactics[len(hist)],len(hist));result["tick"]=tick(s);hist.append(result);save(p,s)
            ok=all(any(x["exit"]==0 for x in o["attempts"].get(k,[])) for k in ("lean","coq"))
            exhausted=all(any(x["exit"]==0 for x in o["attempts"].get(k,[])) or len(o["attempts"].get(k,[]))>=2 for k in ("lean","coq"))
            o["status"]="pass" if ok else "unresolved" if exhausted else "retry"
            o["quantum_lie_scope"]="not inferred from scalar arithmetic; source-specific formulation required"
            save(p,s)
        if count>=30:break
    s["summary"]={"source_specific":{k:v["status"] for k,v in s.get("source_specific",{}).items()},"repos":len(s["repos"]),"files":len(s["files"]),"file_status":dict(Counter(f["status"] for f in s["files"].values())),"obligations":dict(Counter(o["status"] for f in s["files"].values() for o in f["obligations"])),"ticks":s["ticks"]};save(p,s);print(json.dumps(s["summary"]))
if __name__=="__main__":main()
