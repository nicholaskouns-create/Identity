#!/usr/bin/env python3
"""Separate, timestamped prospective CAISO demand experiment. No adequacy or control signals."""
import json, hashlib, re, subprocess, urllib.request, sys, tempfile, shutil
from datetime import datetime, timezone, timedelta
from pathlib import Path
from fractions import Fraction
import numpy as np
import qgnn_lolp_automator as q

ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
OUT=HERE/"prospective"
TSA="https://timestamp.digicert.com"
CA="/etc/ssl/certs/ca-certificates.crt"
def now(): return datetime.now(timezone.utc)
def cmd(*args): return subprocess.check_output(args,stderr=subprocess.STDOUT)
def digest(b): return hashlib.sha256(b).hexdigest()
def token_time(d):
    c=d/"commitment.json";t=d/"timestamp.tsr";r=d/"request.tsq"
    cmd("openssl","ts","-verify","-data",str(c),"-in",str(t),"-CAfile",CA)
    cmd("openssl","ts","-verify","-queryfile",str(r),"-in",str(t),"-CAfile",CA)
    s=cmd("openssl","ts","-reply","-in",str(t),"-text").decode()
    m=re.search(r"^Time stamp: (\w{3})\s+(\d+) (\d\d:\d\d:\d\d)(?:\.\d+)? (\d{4}) GMT",s,re.M)
    if not m:raise ValueError("unreadable timestamp")
    return datetime.strptime(" ".join(m.groups()),"%b %d %H:%M:%S %Y").replace(tzinfo=timezone.utc)
def validate(d):
    c=json.loads((d/"commitment.json").read_bytes())
    t=token_time(d)
    if not q.utc(c["issued"]).replace(microsecond=0)<=t<=q.utc(c["start"])-timedelta(minutes=30):raise ValueError("timestamp outside prospective window")
    return c,t
def scorecard():
    rows=[];pending=0;rejected=0
    for d in sorted(OUT.glob("*/")):
        if not (d/"commitment.json").exists():continue
        try:c,t=validate(d)
        except Exception:rejected+=1;continue
        if (d/"score.json").exists(): rows.append(json.loads((d/"score.json").read_bytes()))
        else:pending+=1
    metrics={}
    for name in ("e47_memory","mean_bias","qgnn"):
        e=[r[name]-r["actual"] for r in rows]
        metrics[name]={"mae_mw":float(np.mean(np.abs(e))),"rmse_mw":float(np.sqrt(np.mean(np.square(e))))} if e else None
    q.atomic(OUT/"scorecard.json",{"schema":"GRID-QGNN-PROSPECTIVE-1","scope":"CAISO aggregate demand only","scored":len(rows),"pending":pending,"rejected":rejected,"metrics":metrics,"recent":rows[-20:],"as_of":now().isoformat()})
def main():
    OUT.mkdir(exist_ok=True)
    rev=q.git(ROOT,"rev-parse","HEAD").decode().strip()
    rows,count,rejected,manifest=q.history(ROOT,rev)
    if rejected:raise ValueError("history validation failed")
    actuals={r["target"]:r for r in rows}
    for d in sorted(OUT.glob("*/")):
        if not (d/"commitment.json").exists():continue
        c,t=validate(d)
        r=actuals.get(c["target"])
        if r and not (d/"score.json").exists():
            if now()<=q.utc(c["target"]):raise ValueError("future actual")
            q.atomic(d/"score.json",{"target":c["target"],"actual":r["actual"],**c["forecasts"],"source_commit":rev,"timestamp":t.isoformat(),"commitment_sha256":digest((d/"commitment.json").read_bytes())})
    if "--score-only" in sys.argv:scorecard();return
    issue=now();cut=issue-timedelta(hours=1)
    prior=[r for r in rows if q.utc(r["target"])<=cut]
    candidates=[]
    paths=q.git(ROOT,"ls-tree","-r","--name-only",rev,q.E5+"/receipts").decode().splitlines()
    present=set(paths)
    for p in paths:
        if not p.endswith("/commitment.json") or p.rsplit("/",1)[0]+"/verified.json" not in present:continue
        c,receipt=q.read_pinned(ROOT,rev,p)
        if c.get("e47_memory") is None or c["end"] in actuals:continue
        if q.utc(c["start"])-issue>=timedelta(minutes=32) and not (OUT/q.utc(c["start"]).strftime("%Y%m%dT%H%M%SZ")).exists():candidates.append((q.utc(c["start"]),c,receipt))
    for _,c,receipt in sorted(candidates,key=lambda a:a[0])[:1]:
        d=OUT/q.utc(c["start"]).strftime("%Y%m%dT%H%M%SZ")
        if d.exists() or len(prior)<9:continue
        theta,metrics=q.replay(prior)
        x,eta=q.encode(prior);y,norm=q.pred(x,theta)
        # Frozen model correction; not a capacity or dispatch signal.
        base=float(Fraction(str(c["e47_memory"])))
        bias=float(np.mean([r["error"] for r in prior[-7:]]))
        body={"schema":"GRID-QGNN-PROSPECTIVE-1","issued":issue.isoformat(),"start":c["start"],"target":c["end"],"training_cutoff":cut.isoformat(),"source":receipt,"training_rows":len(prior),"training_sha256":q.sha(prior),"theta":theta.tolist(),"projection_energy":eta,"norm_error":norm,"forecasts":{"e47_memory":base,"mean_bias":base+bias,"qgnn":base+1000*y},"protocol_sha256":digest((HERE/"prospective-protocol.json").read_bytes()),"runner_sha256":digest(Path(__file__).read_bytes()),"qgnn_source_sha256":digest(Path(q.__file__).read_bytes())}
        with tempfile.TemporaryDirectory(dir=OUT) as tmp:
            tdir=Path(tmp)
            (tdir/"commitment.json").write_bytes(q.canonical(body))
            cmd("openssl","ts","-query","-data",str(tdir/"commitment.json"),"-sha256","-cert","-out",str(tdir/"request.tsq"))
            req=urllib.request.Request(TSA,data=(tdir/"request.tsq").read_bytes(),headers={"Content-Type":"application/timestamp-query"})
            with urllib.request.urlopen(req,timeout=30) as response:(tdir/"timestamp.tsr").write_bytes(response.read(1000000))
            _,stamp=validate(tdir)
            if now()>=q.utc(c["start"])-timedelta(minutes=30):raise ValueError("publication preparation too late")
            d.mkdir()
            for f in tdir.iterdir():shutil.copy2(f,d/f.name)
            print("SEALED",c["end"],stamp.isoformat(),digest((d/"commitment.json").read_bytes()))
    scorecard()
if __name__=="__main__":main()
