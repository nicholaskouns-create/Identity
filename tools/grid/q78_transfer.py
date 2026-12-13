"""Public GRID/RELAY longitudinal observation archive; no sealed forecast mutation."""
import argparse, datetime as dt, json, math
from pathlib import Path

PEERS=("ERCOT","ISONE","MISO","NYISO","SPP","PJM")
MODELS=("candidate","temporal_linear","e47_memory","persistence")
SCHEMA="GRID-RELAY-TRANSFER-1"
def time(s):
    v=dt.datetime.fromisoformat(s.replace("Z","+00:00"))
    if v.tzinfo is None: raise ValueError("timezone required")
    return v.timestamp()
def num(x):
    try:
        v=float(x)
        return v if math.isfinite(v) else None
    except (TypeError,ValueError): return None
def empty(): return {"schema":SCHEMA,"relay":[],"grid":[]}
def collect(old,relay,card,observed):
    assert old["schema"]==SCHEMA
    now=time(observed); cut=now-90*86400
    rr=list(old["relay"]); gg=list(old["grid"])
    if relay.get("schema")=="KKP-GRID-RELAY-1.0":
        generated=relay["generated_utc"]; data={}
        for k in PEERS:
            v=relay.get("isos",{}).get(k,{})
            if num(v.get("load_mw")) is not None and v.get("time"):
                try:
                    age=now-time(v["time"])
                    if 0<=age<=7200: data[k]={"mw":float(v["load_mw"]),"source_time":v["time"]}
                except (ValueError,TypeError): pass
        if data and time(generated)<=now and not any(r["generated_utc"]==generated for r in rr):
            rr.append({"generated_utc":generated,"observed_at":observed,"run":relay.get("run"),"peers":data})
    known={r["tick"] for r in gg}
    if card and card.get("schema")=="GRID-E5-scorecard-v1":
        for r in card.get("recent",[]):
            try:
                if r.get("status")!="scored" or r["tick"] in known: continue
                if len(r["tick"])!=64 or any(c not in "0123456789abcdef" for c in r["tick"]): continue
                if not time(r["issued"])<time(r["target"])<=now: continue
                vals={k:num(r.get(k)) for k in (*MODELS,"actual")}
                if any(v is None or v<=0 for v in vals.values()): continue
                gg.append({"tick":r["tick"],"issued":r["issued"],"target":r["target"],"observed_at":observed,**vals})
                known.add(r["tick"])
            except (KeyError,TypeError,ValueError): continue
    return {"schema":SCHEMA,"relay":sorted([r for r in rr if time(r["observed_at"])>=cut],key=lambda r:time(r["observed_at"])),"grid":sorted([r for r in gg if time(r["observed_at"])>=cut],key=lambda r:time(r["issued"]))}
def features(r,archive,model):
    issued=time(r["issued"])
    # Conservative additional hour after first collector observation. No backdating.
    eligible=[p for p in archive["relay"] if time(p["observed_at"])+3600<=issued]
    if not eligible:return None
    p=eligible[-1]
    if issued-time(p["observed_at"])>10800:return None
    peer=[]
    for k in PEERS:
        v=p["peers"].get(k)
        ok=bool(v and 0<=issued-time(v["source_time"])<=14400)
        peer.extend([v["mw"]/100000 if ok else 0.,float(ok)])
    if sum(peer[1::2])<3:return None
    h=(issued%86400)/86400*2*math.pi
    own=[r[model]/30000,(r[model]-r["persistence"])/1000,math.sin(h),math.cos(h)]
    return own,own+peer
def evaluate(archive):
    # Expanding-window paired ridge comparison; fit only labels known before each issue.
    out={"schema":"GRID-RELAY-TRANSFER-EVALUATION-1","relay_snapshots":len(archive["relay"]),"grid_labels":len(archive["grid"]),"qualification":"Collector observation time plus one-hour embargo; not independent public timestamp proof. Retrospective matched rows; excludes CAISO from peer features.","models":{}}
    try: import numpy as np
    except ImportError:
        out["status"]="numpy unavailable";return out
    for model in MODELS:
        cases=[(r,features(r,archive,model)) for r in archive["grid"]]
        cases=[(r,f) for r,f in cases if f is not None]
        errors=[]
        for r,f in cases:
            train=[(a,b) for a,b in cases if time(a["observed_at"])+3600<=time(r["issued"]) and time(a["issued"])<time(r["issued"])]
            if len(train)<24:continue
            y=np.array([(a["actual"]-a[model])/1000 for a,b in train])
            def predict(j):
                X=np.array([b[j] for a,b in train]);m=X.mean(0);s=np.maximum(.05,X.std(0));Z=(X-m)/s
                w=np.linalg.solve(Z.T@Z+3*np.eye(Z.shape[1]),Z.T@(y-y.mean()))
                return max(0.,r[model]+1000*float(y.mean()+((np.array(f[j])-m)/s)@w))
            errors.append([abs(r[model]-r["actual"]),abs(predict(0)-r["actual"]),abs(predict(1)-r["actual"])])
        n=len(errors);res={"aligned":len(cases),"evaluated":n,"status":"evaluated" if n else "collecting; minimum 24 eligible training labels per case"}
        if n:
            res.update(dict(zip(("raw_mae_mw","own_mae_mw","peer_mae_mw"),np.mean(errors,axis=0).tolist())))
        out["models"][model]=res
    return out
def main():
    p=argparse.ArgumentParser();p.add_argument("--relay",required=True);p.add_argument("--scorecard");p.add_argument("--dir",required=True);a=p.parse_args()
    d=Path(a.dir);d.mkdir(parents=True,exist_ok=True);path=d/"observations.json"
    old=json.loads(path.read_text()) if path.exists() else empty()
    card=json.loads(Path(a.scorecard).read_text()) if a.scorecard and Path(a.scorecard).exists() else None
    now=dt.datetime.now(dt.timezone.utc).isoformat()
    archive=collect(old,json.loads(Path(a.relay).read_text()),card,now)
    result=evaluate(archive)
    for target,obj in [(path,archive),(d/"evaluation.json",result)]:
        tmp=target.with_suffix(".tmp");tmp.write_text(json.dumps(obj,separators=(",",":"),allow_nan=False)+"\n");tmp.replace(target)
    print(json.dumps(result,indent=2))
if __name__=="__main__":main()
