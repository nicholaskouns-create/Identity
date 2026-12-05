#!/usr/bin/env python3
import argparse,hashlib,json,os,subprocess,sys,time,traceback
from pathlib import Path
from collections import Counter
from checks import python_check,quantum,lie
HERE=Path(__file__).resolve().parent
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def save(p,x):
    p.parent.mkdir(parents=True,exist_ok=True);t=p.with_suffix(".tmp");t.write_text(json.dumps(x,indent=2,default=str)+"\n");os.replace(t,p)
def orbit():
    z=2;seen={};seq=[]
    while z not in seen:seen[z]=len(seq);seq.append(z);z=z*z%5875
    return seen[z],seq[seen[z]:]
MU,ORB=orbit();assert MU==2 and len(ORB)==220
def clock_return():
    z=ORB[0];seq=[]
    for _ in ORB:seq.append(z);z=z*z%5875
    assert seq==ORB and z==ORB[0]
    return {"ticks":220,"start":z,"end":z,"sha256":hashlib.sha256(json.dumps(seq,separators=(",",":")).encode()).hexdigest()}
def emit(packet,out):
    import re
    lean=["namespace CampaignWitness"];coq=["From Coq Require Import ZArith.","Open Scope Z_scope."]
    for name,left,right in packet["arithmetic"]:
        assert re.fullmatch(r"[0-9+*^()% -]+",left) and re.fullmatch(r"[0-9+*^()% -]+",right)
        assert eval(left.replace("^","**"),{"__builtins__":{}})==eval(right.replace("^","**"),{"__builtins__":{}}),(left,right)
        # Coq uses Z.pow for ^ and Z.modulo for the only modular witness.
        def zexpr(s):
            if "%" in s:
                a,b=s.rsplit("%",1);return f"(Z.modulo ({a}) ({b}))"
            return s
        lean.append(f"theorem {name} : ({left} : Int) = ({right} : Int) := by decide")
        coq.append(f"Theorem {name} : ({zexpr(left)})%Z = ({zexpr(right)})%Z. Proof. vm_compute. reflexivity. Qed.")
    lean.append("end CampaignWitness")
    (out/"Certificate.lean").write_text("\n".join(lean)+"\n")
    (out/"Certificate.v").write_text("\n".join(coq)+"\n")
def compile_stage(stage,out):
    paths=[out/("Certificate.lean" if stage=="lean" else "Certificate.v")]
    extra=out/("LieWitness.lean" if stage=="lean" else "LieWitness.v")
    if extra.exists():paths.append(extra)
    if not all(p.exists() for p in paths):return {"status":"blocked","diagnostic":"Python source generation not completed"}
    reports=[]
    for p in paths:
        cmd=["lean",p.name] if stage=="lean" else ["coqc","-q",p.name]
        log=out/(p.name+".log")
        try:
            with log.open("wb") as f:r=subprocess.run(cmd,cwd=out,stdout=f,stderr=subprocess.STDOUT,timeout=180,check=False)
            code=r.returncode
        except (OSError,subprocess.TimeoutExpired) as exc:
            code=124 if isinstance(exc,subprocess.TimeoutExpired) else 127
            with log.open("ab") as f:f.write(str(exc).encode())
        reports.append({"source":p.name,"source_sha256":digest(p),"exit_code":code,"log_sha256":digest(log)})
    return {"status":"pass" if all(x["exit_code"]==0 for x in reports) else "fail","compilers":reports}
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--out",required=True);ap.add_argument("--clock-reference",required=True);ap.add_argument("--resume",action="store_true");args=ap.parse_args()
    out=Path(args.out).resolve();out.mkdir(parents=True,exist_ok=True)
    ref=json.loads(Path(args.clock_reference).read_text());assert ref["mu"]==MU and ref["period"]==len(ORB) and ref["orbit"]==ORB
    manifest=json.loads((HERE/"manifest.json").read_text());assert len(manifest["packets"])==20
    inputs={p:digest(HERE/p) for p in ("manifest.json","run.py","checks.py")}
    index=out/"campaign.json"
    if args.resume:
        state=json.loads(index.read_text());assert state["inputs"]==inputs and state["clock_reference"]==ref
    else:
        if index.exists():raise SystemExit("Use --resume or a new output")
        state={"schema":"E47-100-STAGE-1","inputs":inputs,"source_commit":os.getenv("GITHUB_SHA"),"clock_reference":ref,"status":"running","packets":{}}
    save(index,state)
    for packet in manifest["packets"]:
        i=packet["id"];directory=out/f"{i:02d}-{packet['slug']}";directory.mkdir(exist_ok=True)
        entry=state["packets"].setdefault(str(i),{"title":packet["title"],"source":packet["source"],"scope":packet["scope"],"formal_scope":packet["formal_scope"],"stages":{}})
        for j,stage in enumerate(("python","lean","coq","quantum","lie")):
            prev=entry["stages"].get(stage,{})
            if prev.get("status") in ("pass","not_applicable"):continue
            history=prev.get("history",[]);record={"started":time.time(),"status":"running"};history.append(record)
            entry["stages"][stage]={"status":"running","ordinal":(i-1)*5+j+1,"history":history};save(index,state)
            try:
                if stage=="python":
                    result=python_check(i,directory);emit(packet,directory)
                    answer={"status":"pass","result":result,"scope":packet["scope"]}
                elif stage in ("lean","coq"):answer=compile_stage(stage,directory)
                else:
                    result=(quantum if stage=="quantum" else lie)(i)
                    answer={"status":"not_applicable" if "not_applicable" in result else "pass","result":result}
            except Exception as e:
                answer={"status":"fail","error":str(e),"traceback":traceback.format_exc()}
            record.update(answer);record.update({"finished":time.time(),"clock":clock_return()})
            entry["stages"][stage]["status"]=answer["status"];save(index,state)
            print(f"{(i-1)*5+j+1:03d}/100 {packet['slug']} {stage}: {answer['status']}",flush=True)
    counts=Counter(x["status"] for p in state["packets"].values() for x in p["stages"].values())
    terminal=sum(counts.values());state.update({"counts":dict(counts),"terminal_stages":terminal,"logical_ticks":terminal*220,"status":"complete_with_limits" if counts.get("not_applicable") or counts.get("fail") or counts.get("blocked") else "pass"})
    state["outputs"]={str(p.relative_to(out)):digest(p) for p in sorted(out.rglob("*")) if p.is_file() and p!=index and p.suffix!=".tmp"}
    save(index,state);print(json.dumps({k:state[k] for k in ("status","counts","terminal_stages","logical_ticks")}),flush=True)
    return 1 if counts.get("fail") or counts.get("blocked") or terminal!=100 else 0
if __name__=="__main__":sys.exit(main())
