#!/usr/bin/env python3
"""Read-only research estimates; no operational control or actual LOLP without adequacy observations."""
import argparse, hashlib, json, math, os, subprocess
from datetime import datetime, timezone, timedelta
from fractions import Fraction
from pathlib import Path
import numpy as np

OMEGA=47/125
REGIONS=("CAISO","ERCOT","MISO","SPP","NYISO","ISONE","PJM")
SCALE=1000.0
N=7
E5="grid/lab/forecast-e5"
RASTER="grid/data/raster-analysis/texas-validation.json"

def canonical(x):
    return json.dumps(x,sort_keys=True,separators=(",",":"),allow_nan=False).encode()
def sha(x): return hashlib.sha256(canonical(x)).hexdigest()
def git(root,*args):
    return subprocess.check_output(["git","-C",str(root),*args])
def utc(s): return datetime.fromisoformat(s.replace("Z","+00:00"))
def now(): return datetime.now(timezone.utc).isoformat()
def read_pinned(root,rev,path):
    raw=git(root,"show",rev+":"+path)
    expected=git(root,"rev-parse",rev+":"+path).decode().strip()
    actual=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
    if actual!=expected: raise ValueError("Git blob mismatch "+path)
    return json.loads(raw),{"commit":rev,"path":path,"git_blob_sha1":actual,"sha256":hashlib.sha256(raw).hexdigest()}
def atomic(p,obj):
    tmp=p.with_suffix(".tmp");tmp.write_bytes(canonical(obj)+b"\n");os.replace(tmp,p)

def projector():
    # Original spin-2 tensor carrier, not a rank claim for a seven-node graph.
    m=np.arange(-2,3,dtype=float)
    jp=np.zeros((5,5),complex)
    for i in range(4):jp[i+1,i]=np.sqrt(6-m[i]*(m[i]+1))
    js=((jp+jp.T)/2,(jp-jp.T)/(2j),np.diag(m))
    I=np.eye(5)
    C=np.zeros((125,125),complex)
    for j in js:
        J=np.kron(np.kron(j,I),I)+np.kron(np.kron(I,j),I)+np.kron(np.kron(I,I),j)
        C+=J@J
    ev,V=np.linalg.eigh(C)
    mask=np.isclose(ev,6,atol=1e-9)|np.isclose(ev,30,atol=1e-9)
    P=V[:,mask]@V[:,mask].conj().T
    K=(C-6*np.eye(125))@(C-30*np.eye(125))
    assert mask.sum()==47 and np.linalg.norm(P@P-P)<1e-10
    assert np.linalg.norm(K@P)/np.linalg.norm(K)<1e-10
    return P.real,{"rank":int(mask.sum()),"projector_residual":float(np.linalg.norm(P@P-P)),"relative_kernel_residual":float(np.linalg.norm(K@P)/np.linalg.norm(K))}
P,SPECTRAL=projector()

def ry(s,q,a):
    t=np.moveaxis(s.reshape((2,)*N),q,0).copy()
    x,y=t[0].copy(),t[1].copy()
    c,h=np.cos(a/2),np.sin(a/2)
    t[0]=c*x-h*y;t[1]=h*x+c*y
    return np.moveaxis(t,0,q).reshape(-1)
def crz(s,i,j,a):
    t=s.reshape((2,)*N).copy();idx=[slice(None)]*N;idx[i]=1;idx[j]=0
    t[tuple(idx)]*=np.exp(-.5j*a);idx[j]=1;t[tuple(idx)]*=np.exp(.5j*a)
    return t.reshape(-1)
def circuit(x,theta):
    # Lag graph; edges connect adjacent temporal observations, not assumed power lines.
    s=np.zeros(1<<N,complex);s[0]=1
    for i in range(N):s=ry(s,i,float(x[i])+theta[0])
    for i in range(N-1):s=crz(s,i,i+1,theta[1])
    for i in range(N):s=ry(s,i,theta[2])
    prob=np.abs(s.reshape((2,)*N))**2
    z=np.array([prob.take(0,axis=i).sum()-prob.take(1,axis=i).sum() for i in range(N)])
    return z,float(abs(np.vdot(s,s)-1))
def encode(history):
    # Defined research embedding: five lag samples x five scalar channels x five basis transforms.
    # This is an experimental time-feature map, not an electrical eigenmode representation.
    vals=np.array([[r["error"]/SCALE,(r["forecast"]-r["persistence"])/SCALE,
                    r["forecast"]/30000,r["actual"]/30000,1.] for r in history[-5:]])
    v=np.tanh(vals)
    tensor=np.stack([v,v*v,v*v*v,np.sin(v),np.cos(v)-1],axis=-1).reshape(125)
    p=P@tensor
    eta=float(np.dot(p,p)/max(np.dot(tensor,tensor),1e-15))
    angles=np.arctan(np.array([r["error"]/SCALE for r in history[-N:]]))
    return angles+0.15*(eta-.376),eta
def pred(x,theta):
    z,norm=circuit(x,theta)
    return float(np.dot(z,np.linspace(-1,1,N))/N+theta[3]),norm
def coherence(a,b):return float(1-np.linalg.norm(a-b)/(np.linalg.norm(b)+1e-12))
def step(x,y,t):
    # Online gradient on squared CAISO demand residual, after reveal only.
    def loss(p):return (pred(x,p)[0]-y)**2
    h=1e-4;g=np.array([(loss(t+np.eye(4)[i]*h)-loss(t-np.eye(4)[i]*h))/(2*h) for i in range(4)])
    candidate=np.clip(t-.025*g,-2.5,2.5)
    c=coherence(candidate,t)
    return (candidate if c>=OMEGA else t),c,c>=OMEGA

def history(root,rev):
    paths=git(root,"ls-tree","-r","--name-only",rev,E5+"/receipts").decode().splitlines()
    dirs=sorted({p.rsplit("/",1)[0] for p in paths if p.endswith("/commitment.json")})
    present=set(paths);rows=[];rejected=[];manifest=[]
    for d in dirs:
        if d+"/score.json" not in present or d+"/verified.json" not in present:continue
        c,cr=read_pinned(root,rev,d+"/commitment.json")
        s,sr=read_pinned(root,rev,d+"/score.json")
        _,vr=read_pinned(root,rev,d+"/verified.json")
        if c.get("e47_memory") is None or s.get("e47_memory") is None:continue
        f=float(Fraction(str(c["e47_memory"])));a=float(s["actual"]);pers=float(Fraction(str(c["persistence"])))
        if not (math.isfinite(f) and math.isfinite(a) and math.isfinite(pers) and utc(c["issued"])<utc(c["end"]) and s["target"]==c["end"] and abs(float(s["e47_memory"])-f)<1e-6):
            rejected.append(d);continue
        rows.append({"target":c["end"],"issued":c["issued"],"forecast":f,"actual":a,"persistence":pers,"error":a-f})
        manifest.extend([cr,sr,vr])
    rows.sort(key=lambda r:utc(r["target"]))
    if len({r["target"] for r in rows})!=len(rows):raise ValueError("duplicate target")
    return rows,len(dirs),rejected,manifest

def replay(rows):
    theta=np.array([.12,.31,.42,.08]);pending=[];train_count=0;updates=[];errors=[];etas=[];maxnorm=0.
    for row in sorted(rows,key=lambda r:utc(r["issued"])):
        cut=utc(row["issued"])-timedelta(hours=1)
        # Historical replay uses a target-time embargo, not proven original publication time.
        ready=[p for p in pending if utc(p[0]["target"])<=cut]
        pending=[p for p in pending if utc(p[0]["target"])>cut]
        for old,x in ready:
            theta,c,ok=step(x,old["error"]/SCALE,theta);train_count+=1;updates.append((c,ok))
        prior=[r for r in rows if utc(r["target"])<=cut]
        if len(prior)<N:continue
        x,eta=encode(prior);y,norm=pred(x,theta);maxnorm=max(maxnorm,norm);etas.append(eta)
        errors.append((row["error"],row["error"]-SCALE*y))
        pending.append((row,x))
    arr=np.asarray(errors).reshape(-1,2)
    metrics={}
    if len(arr):
        for i,name in enumerate(("e47_memory","qgnn_residual_replay")):
            metrics[name]={"mae_mw":float(np.mean(abs(arr[:,i]))),"rmse_mw":float(np.sqrt(np.mean(arr[:,i]**2)))}
    return theta,{"paired_cases":len(arr),"online_updates":train_count,"accepted_updates":sum(ok for _,ok in updates),"minimum_update_coherence":min((c for c,_ in updates),default=None),"metrics":metrics,"max_statevector_norm_error":maxnorm,"mean_projected_energy_fraction":float(np.mean(etas)) if etas else None}

def adequacy(demand,available,weights,dt_hours=1.):
    """Finite joint-scenario LOLP and EENS. No independence assumption.
    Caller must supply calibrated, scope-aligned demand and available supply samples.
    """
    d,a,w=map(lambda v:np.asarray(v,dtype=float),(demand,available,weights))
    if d.ndim!=1 or not len(d) or d.shape!=a.shape or d.shape!=w.shape:
        raise ValueError("joint scenario shapes must agree")
    if not all(np.all(np.isfinite(v)) for v in (d,a,w)) or np.any(d<0) or np.any(a<0) or np.any(w<0) or not np.isclose(w.sum(),1,rtol=0,atol=1e-12) or not math.isfinite(dt_hours) or dt_hours<=0:
        raise ValueError("invalid joint scenario distribution")
    short=np.maximum(d-a,0)
    return {"lolp":float(w@(short>0)),"eens_mwh":float(dt_hours*(w@short)),"duration_hours":float(dt_hours)}

def validate_chain(ledger,state):
    prev="0"*64
    for entry in ledger:
        body=entry["body"]
        if body["parent_sha256"]!=prev or sha(body)!=entry["sha256"]:raise ValueError("invalid state lineage")
        prev=entry["sha256"]
    if bool(ledger)!=bool(state) or (ledger and state!=ledger[-1]):raise ValueError("state/ledger mismatch")
    return prev

def main():
    p=argparse.ArgumentParser();p.add_argument("--main",type=Path);p.add_argument("--relay",type=Path);p.add_argument("--out",type=Path);p.add_argument("--self-test",action="store_true");a=p.parse_args()
    if a.self_test:
        x=np.linspace(-.8,.9,N);t=np.array([.12,.31,.42,.08]);z,n=circuit(x,t);t2=t.copy();t2[1]+=1.2
        assert np.max(np.abs(z-circuit(x,t2)[0]))>1e-5 and n<1e-12
        assert coherence(t,t)==1 and coherence(t*3,t)<OMEGA
        assert 0<=float(np.linalg.norm(P@np.ones(125))**2/125)<=1+1e-12
        b={"parent_sha256":"0"*64};e={"body":b,"sha256":sha(b)}
        assert validate_chain([e],e)==e["sha256"]
        try:validate_chain([{"body":b,"sha256":"bad"}],e)
        except ValueError:pass
        else:raise AssertionError("tamper accepted")
        # Exact adequacy definitions on a synthetic three-outcome distribution.
        test=adequacy([8,10,14],[10,10,10],[.2,.5,.3])
        assert abs(test["lolp"]-.3)<1e-12 and abs(test["eens_mwh"]-1.2)<1e-12
        assert adequacy([10],[10],[1])["lolp"]==0
        try:adequacy([10],[10],[.5])
        except ValueError:pass
        else:raise AssertionError("invalid scenario weights accepted")
        print(json.dumps({"tests":"passed","spectral":SPECTRAL,"quantum_edge_readout":"sensitive","synthetic_lolp":.3,"synthetic_eens_mwh_one_hour":1.2}));return
    root=a.main.resolve();rel=a.relay.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
    mrev=git(root,"rev-parse","HEAD").decode().strip();rrev=git(rel,"rev-parse","HEAD").decode().strip()
    e5,er=read_pinned(root,mrev,E5+"/scorecard.json");raster,rr=read_pinned(root,mrev,RASTER);relay,lr=read_pinned(rel,rrev,"live.json")
    rows,commits,rejected,manifest=history(root,mrev)
    if rejected or len(rows)<N+2:raise ValueError("invalid or insufficient scored history")
    spectral=raster["spectral"]
    if spectral["rank"]!=47 or not 0<=spectral["kernel_relative_residual"]<1e-11:raise ValueError("raster receipt outside declared tolerance")
    theta,metrics=replay(rows)
    if not metrics["paired_cases"]:raise ValueError("no eligible replay cases")
    st=out/"state.json";lg=out/"lineage.json"
    old=json.loads(st.read_text()) if st.exists() else None
    ledger=json.loads(lg.read_text()) if lg.exists() else []
    parent=validate_chain(ledger,old)
    _, runner = (None, {"path":"grid/lab/qgnn-lolp/qgnn_lolp_automator.py","commit":mrev,"sha256":hashlib.sha256(Path(__file__).read_bytes()).hexdigest()})
    inputs={"e5":er,"relay":lr,"raster":rr,"runner":runner,"scored_manifest_sha256":sha([{k:v for k,v in r.items() if k!="commit"} for r in manifest])}
    if old and all(old["body"]["inputs"][k]["sha256"]==inputs[k]["sha256"] for k in ("e5","relay","raster")) and old["body"]["inputs"]["scored_manifest_sha256"]==inputs["scored_manifest_sha256"] and old["body"]["inputs"].get("runner",{}).get("sha256")==runner["sha256"]:
        print("unchanged input bytes; no new state");return
    c=coherence(theta,np.array(old["body"]["theta"])) if old else 1.
    if c<OMEGA:
        atomic(out/"audit.json",{"status":"update_rejected","coherence":c,"omega":OMEGA,"retained_parent_sha256":parent,"inputs":inputs,"as_of":now()})
        print("state retained; parameter update rejected");return
    body={"schema":"GRID-QGNN-ADEQUACY-1","as_of":now(),"parent_sha256":parent,"inputs":inputs,"scope":"CAISO demand uncertainty chronological replay; regional coverage only; no operational adequacy estimate","omega":OMEGA,"coherence":c,"theta":theta.tolist(),"commitments_in_tree":commits,"eligible_scored_rows":len(rows),"scorecard_commitments":e5["commitments"],"scorecard_scored":e5["scored"],"replay":metrics,"spectral":SPECTRAL,"raster_receipt":{"rank":spectral["rank"],"kernel_relative_residual":spectral["kernel_relative_residual"],"scope":"Texas raster; provenance only, not a load-loss label"},"regional_coverage":[{"region":i,"telemetry_available":relay.get("isos",{}).get(i,{}).get("load_mw") is not None,"observation_time":relay.get("isos",{}).get(i,{}).get("time"),"lolp":None,"eens":None,"reason":"joint supply/demand adequacy distribution unavailable"} for i in REGIONS],"validation":{"method":"chronological target-time embargo replay, not new E5 commitments or independently calibrated LOLP","history_manifest_entries":len(manifest)}}
    entry={"body":body,"sha256":sha(body)}
    ledger.append(entry);validate_chain(ledger,entry)
    atomic(lg,ledger);atomic(st,entry)
    atomic(out/"audit.json",{"status":"accepted","sha256":entry["sha256"],"as_of":body["as_of"]})
    print(json.dumps({"state_sha256":entry["sha256"],"commitments":commits,"scored":len(rows),"coherence":c,**metrics}))
if __name__=="__main__":main()
