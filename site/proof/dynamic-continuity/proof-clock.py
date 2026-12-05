#!/usr/bin/env python3
"""Five complete modular clock returns, one per attempted proof stage."""
import argparse, hashlib, json, os, subprocess, sys, time
from pathlib import Path
from fractions import Fraction
import shutil
HERE=Path(__file__).resolve().parent
STAGES=("python","lean","coq","quantum","lie")
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def orbit():
    z=2; seen={}; seq=[]
    while z not in seen:
        seen[z]=len(seq);seq.append(z);z=z*z%5875
    return seen[z],seq[seen[z]:]
MU,ORBIT=orbit()
assert MU==2 and len(ORBIT)==220
def save(p,obj):
    t=p.with_suffix(".tmp");t.write_text(json.dumps(obj,indent=2)+"\n");os.replace(t,p)
def tick():
    z=ORBIT[0]; values=[]
    for _ in ORBIT:
        values.append(z);z=z*z%5875
    assert z==ORBIT[0] and values==ORBIT
    return {"start":ORBIT[0],"end":z,"ticks":len(values),"orbit_sha256":hashlib.sha256(json.dumps(values,separators=(",",":")).encode()).hexdigest()}
def main():
    a=argparse.ArgumentParser();a.add_argument("--out",required=True);a.add_argument("--resume",action="store_true");a.add_argument("--clock-reference");args=a.parse_args()
    out=Path(args.out).resolve();out.mkdir(parents=True,exist_ok=True)
    work=out/"sources";work.mkdir(exist_ok=True);receipt=out/"receipt.json"
    files=["latent-exact.py","DynamicContinuity.lean","DynamicContinuity.v","clock-proof-checks.py","proof-clock.py"]
    input_hashes={f:sha(HERE/f) for f in files}
    if args.clock_reference:
        ref=json.loads(Path(args.clock_reference).read_text())
        assert ref["mu"]==MU and ref["period"]==len(ORBIT) and ref["orbit"]==ORBIT
    else: ref=None
    if args.resume:
        if not receipt.exists(): raise SystemExit("No checkpoint to resume")
        state=json.loads(receipt.read_text())
        if state["inputs"]!=input_hashes: raise SystemExit("Source changed; start a new run")
        if any(not (work/f).exists() or sha(work/f)!=v for f,v in input_hashes.items()):raise SystemExit("Checkpoint sources changed")
        if state.get("clock_reference")!=ref:raise SystemExit("Clock reference changed")
    else:
        if receipt.exists():raise SystemExit("Receipt already exists; use --resume or a new directory")
        for f in files:shutil.copy2(HERE/f,work/f)
        state={"schema":"E47-PROOF-CLOCK-1","source_commit":os.getenv("GITHUB_SHA"),"inputs":input_hashes,"clock_reference":ref,"clock":{"modulus":5875,"transient":MU,"period":len(ORBIT),"type":"logical return; not hardware or wall time"},"stages":{},"status":"running"}
        save(receipt,state)
    py=sys.executable
    commands={
      "python":[[py,"latent-exact.py"]],
      "lean":[["lean","--version"],["lean","DynamicContinuity.lean"],["lean","ExactCertificate.lean"]],
      "coq":[["coqc","--version"],["coqc","-q","DynamicContinuity.v"],["coqc","-q","ExactCertificate.v"]],
      "quantum":[[py,"clock-proof-checks.py","quantum"]],
      "lie":[[py,"clock-proof-checks.py","lie"]]}
    for idx,stage in enumerate(STAGES):
        prior=state["stages"].get(stage,{})
        if prior.get("status")=="pass":continue
        attempts=prior.get("attempts",[])
        record={"attempt":len(attempts)+1,"status":"running","commands":[],"started_unix":time.time()}
        attempts.append(record);state["stages"][stage]={"status":"running","attempts":attempts,"cycle":idx+1};state["status"]="running";save(receipt,state)
        passed=True
        if stage in ("lean","coq"):
            generated=state.get("generated",{})
            if not generated or any(not (work/f).exists() or sha(work/f)!=v for f,v in generated.items()):
                passed=False;record["diagnostic"]="Missing or changed Python-generated inputs; no false compiler pass"
        for j,cmd in enumerate(commands[stage] if passed else []):
            log=out/f"{idx+1}-{stage}-attempt{record['attempt']}-{j}.log"
            try:
                with log.open("wb") as fp:
                    p=subprocess.run(cmd,cwd=work,stdout=fp,stderr=subprocess.STDOUT,timeout=300,check=False,env={**os.environ,"OPENBLAS_NUM_THREADS":"1"})
                code=p.returncode
            except (subprocess.TimeoutExpired,OSError) as exc:
                code=124 if isinstance(exc,subprocess.TimeoutExpired) else 127
                with log.open("ab") as fp:fp.write(str(exc).encode())
            record["commands"].append({"argv":cmd,"exit":code,"log":log.name,"sha256":sha(log)})
            passed=passed and code==0
            save(receipt,state)
        if stage=="python" and passed:
            state["generated"]={f:sha(work/f) for f in ("ExactCertificate.lean","ExactCertificate.v","latent-exact-results.json")}
        record["status"]="pass" if passed else "fail";record["clock_return"]=tick();record["finished_unix"]=time.time()
        state["stages"][stage]["status"]=record["status"];save(receipt,state)
        print(f"cycle {idx+1}/5 {stage}: {record['status']}",flush=True)
    state["status"]="pass" if all(state["stages"][s]["status"]=="pass" for s in STAGES) else "fail"
    state["terminal_stages"]=len(STAGES);state["logical_ticks_completed"]=sum(len(ORBIT) for s in STAGES if state["stages"][s]["status"] in ("pass","fail"))
    state["outputs"]={str(p.relative_to(out)):sha(p) for p in sorted(out.rglob("*")) if p.is_file() and p!=receipt and p.suffix!=".tmp"}
    save(receipt,state);print(json.dumps({"status":state["status"],"logical_ticks":state["logical_ticks_completed"]}))
    return 0 if state["status"]=="pass" else 1
if __name__=="__main__":sys.exit(main())
