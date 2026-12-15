#!/usr/bin/env python3
"""Inertial Cryptography v1: public, aggregate grid evidence, not a secret RNG."""
import argparse, hashlib, json, secrets, subprocess, re, urllib.request
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from fractions import Fraction
from pathlib import Path

ROOT=Path(__file__).resolve().parent
OUT=ROOT/"receipts"
REGIONS=("CAL","CAR","CENT","FLA","MIDA","MIDW","NE","NW","NY","SE","SW","TEN","TEX")
P=2**255-19
SCHEMA="inertial-grid-v1"
def canonical(x): return json.dumps(x,sort_keys=True,separators=(",",":"),ensure_ascii=True,allow_nan=False).encode()
def digest(x): return hashlib.sha256(canonical(x)).hexdigest()
def rawhash(x): return hashlib.sha256(x).hexdigest()
def utc(s): return datetime.fromisoformat(s.replace("Z","+00:00")).replace(tzinfo=timezone.utc) if len(s)==13 else datetime.fromisoformat(s.replace("Z","+00:00")).astimezone(timezone.utc)
def stamp(t): return t.isoformat(timespec="seconds").replace("+00:00","Z")
def hour(t): return t.replace(minute=0,second=0,microsecond=0)
def ratio(x): return [str(x.numerator),str(x.denominator)]
def save(path,obj):
    path.parent.mkdir(parents=True,exist_ok=True)
    raw=canonical(obj)+b"\n"
    if path.exists():
        if path.read_bytes()!=raw: raise ValueError("immutable receipt conflict: "+str(path))
        return
    with path.open("xb") as f:f.write(raw)
def projection(c):
    # Domain-separated pseudorandom signs; one fixed matrix per challenge.
    return [[1 if bytes.fromhex(digest([SCHEMA,"projection",c["nonce"],c["target"],r,k]))[0]&1 else -1 for k in c["regions"]] for r in range(c["rows"])]
def window(relay,t,regions=REGIONS):
    d=relay["eia"]["regions"]
    idx=[{utc(x["t"]):x["v"] for x in d[k] if x.get("v") is not None} for k in regions]
    out=[]
    for h in range(3,-1,-1):
        z=t-timedelta(hours=h)
        if not all(z in m for m in idx):return None
        vals=[Decimal(str(m[z]))*1000 for m in idx]
        if any(v!=v.to_integral_value() or v<0 for v in vals):raise ValueError("invalid kW observation")
        out.append({"utc":stamp(z),"kw":[str(int(v)) for v in vals]})
    return out
def measure(c,w):
    if len(w)!=4 or any(len(r["kw"])!=len(c["regions"]) for r in w):raise ValueError("window shape")
    times=[utc(r["utc"]) for r in w]
    if any(b-a!=timedelta(hours=1) for a,b in zip(times,times[1:])):raise ValueError("nonconsecutive")
    x=[[int(v) for v in r["kw"]] for r in w]
    R=projection(c)
    def curvature(k):
        a=[x[k][i]-2*x[k-1][i]+x[k-2][i] for i in range(len(c["regions"]))]
        return [sum(r[i]*a[i] for i in range(len(a))) for r in R]
    a,b=curvature(2),curvature(3)
    A,B=sum(v*v for v in a),sum(v*v for v in b)
    eta=Fraction(B+1,A+1)
    return {"previous_energy":str(A),"energy":str(B),"ratio":ratio(eta),"previous_curvature":[str(v) for v in a],"curvature":[str(v) for v in b]}
def polynomial(c,m):
    # Exact rational ratio is bound as two integers, not divided in the field.
    co=[int(m["ratio"][0]),int(m["ratio"][1]),int(m["previous_energy"]),int(m["energy"])]+[int(x) for x in m["curvature"]]
    co=[x%P for x in co]
    z=int(digest([SCHEMA,"coordinate",c["target"],c["regions"],c["nonce"]]),16)%P
    y=0
    for a in reversed(co):y=(y*z+a)%P
    return {"prime":str(P),"coefficients":[str(x) for x in co],"coordinate":str(z),"evaluation":str(y)}
def reveal(c,w,source,forecast):
    if w[-1]["utc"]!=c["target"]:raise ValueError("wrong target")
    m=measure(c,w)
    obj={"schema":SCHEMA,"challenge_sha256":digest(c),"challenge":c,"observations":w,"source":source,"forecast_context":forecast,"measurement":m,"polynomial":polynomial(c,m)}
    return {**obj,"digest":digest(obj)}
def verify(r):
    try:
        return r==reveal(r["challenge"],r["observations"],r["source"],r["forecast_context"])
    except (ValueError,KeyError,TypeError):return False
def git(*a):return subprocess.check_output(["git",*a])
def forecast_context(root,target):
    # Link only the E5 receipt for this UTC hour, not a forecast of other regions.
    p=root/"grid/lab/forecast-e5/receipts"/target.strftime("%Y%m%dT%H%M%SZ")/"commitment.json"
    if not p.is_file():return None
    return {"scope":"CAISO forecast of hour+5min; contextual link only","path":str(p.relative_to(root)),"sha256":rawhash(p.read_bytes())}
def seal(p,c):
    d=p.parent
    q=d/"request.tsq"; token=d/"timestamp.tsr"
    ca="/etc/ssl/certs/ca-certificates.crt"
    def cmd(*a):return subprocess.check_output(a,stderr=subprocess.STDOUT)
    if not q.exists():cmd("openssl","ts","-query","-data",str(p),"-sha256","-cert","-out",str(q))
    if not token.exists():
        if datetime.now(timezone.utc)>utc(c["target"])-timedelta(minutes=30):return False
        req=urllib.request.Request("http://timestamp.digicert.com",data=q.read_bytes(),headers={"Content-Type":"application/timestamp-query"})
        with urllib.request.urlopen(req,timeout=30) as res:raw=res.read()
        token.write_bytes(raw)
    cmd("openssl","ts","-verify","-data",str(p),"-in",str(token),"-CAfile",ca)
    cmd("openssl","ts","-verify","-queryfile",str(q),"-in",str(token),"-CAfile",ca)
    out=cmd("openssl","ts","-reply","-in",str(token),"-text").decode()
    m=re.search(r"^Time stamp: (\w{3})\s+(\d+) (\d\d):(\d\d):(\d\d)(?:\.\d+)? (\d{4}) GMT",out,re.M)
    if not m:raise ValueError("no TSA genTime")
    t=datetime.strptime(f"{m[1]} {m[2]} {m[3]}:{m[4]}:{m[5]} {m[6]}","%b %d %H:%M:%S %Y").replace(tzinfo=timezone.utc)
    if not utc(c["issued"])<=t<=utc(c["target"])-timedelta(minutes=30):return False
    save(d/"seal.json",{"timestamp":stamp(t),"challenge_file_sha256":rawhash(p.read_bytes()),"token_sha256":rawhash(token.read_bytes()),"authority":"DigiCert RFC 3161"})
    return True
def run():
    root=Path(git("rev-parse","--show-toplevel").decode().strip())
    now=datetime.now(timezone.utc)
    rev=git("rev-parse","refs/remotes/origin/grid-live").decode().strip()
    raw=git("show",rev+":live.json")
    relay=json.loads(raw,parse_float=Decimal)
    generated=utc(relay["generated_utc"])
    fresh=timedelta(0)<=now-generated<=timedelta(hours=2)
    if not fresh:print("Relay stale/future; issuing challenge only, no observation reveal.")
    source={"repository":"nicholaskouns-create/Identity","branch":"grid-live","commit":rev,"snapshot_sha256":rawhash(raw),"generated_utc":stamp(generated),"field":"eia.regions","units":"kW integer"}
    OUT.mkdir(exist_ok=True)
    # Resolve only previously persisted challenges. Never backfill a seal.
    for p in sorted(OUT.glob("*/challenge.json")):
        c=json.loads(p.read_bytes());t=utc(c["target"])
        if (p.parent/"reveal.json").exists() or (p.parent/"missing.json").exists() or now<t:continue
        try:
            if not seal(p,c):continue
        except Exception as exc:
            print("seal unavailable:",p.parent.name,str(exc));continue
        w=window(relay,t,c["regions"]) if fresh else None
        if w is not None and generated>=t:
            r=reveal(c,w,source,forecast_context(root,t))
            if not verify(r):raise ValueError("reveal verification")
            save(p.parent/"reveal.json",r)
        elif now-t>timedelta(hours=36):
            if not (p.parent/"missing.json").exists():save(p.parent/"missing.json",{"target":c["target"],"status":"missing complete observed window"})
    target=hour(now)+timedelta(hours=1)
    if target-now<timedelta(minutes=30):target+=timedelta(hours=1)
    folder=OUT/target.strftime("%Y%m%dT%H%M%SZ")
    p=folder/"challenge.json"
    if not p.exists():
        c={"schema":SCHEMA,"mode":"prospective","issued":stamp(now),"target":stamp(target),"regions":list(REGIONS),"rows":7,"nonce":secrets.token_hex(32),"regularizer_kw2":"1","source":"EIA-930 aggregate regions","cadence_seconds":3600}
        save(p,c)
    c=json.loads(p.read_bytes())
    try:seal(p,c)
    except Exception as exc:print("seal unavailable:",str(exc))
    items=[]
    for p in sorted(OUT.glob("*/challenge.json"),reverse=True):
        r=p.parent/"reveal.json"
        items.append({"target":json.loads(p.read_bytes())["target"],"challenge":str(p.relative_to(ROOT)),"challenge_sha256":digest(json.loads(p.read_bytes())),"reveal":str(r.relative_to(ROOT)) if r.exists() else None,"missing":(p.parent/"missing.json").exists(),"seal":str((p.parent/"seal.json").relative_to(ROOT)) if (p.parent/"seal.json").exists() else None})
    index={"schema":SCHEMA,"relay_status":"fresh" if fresh else "stale/future","relay_generated_utc":stamp(generated),"records":items}
    (ROOT/"index.json").write_bytes(canonical(index)+b"\n")
def test():
    c={"target":"2026-12-15T07:00:00Z","regions":list(REGIONS),"rows":7,"nonce":"47"*32}
    rows=[[33224,22594,37434,28005,94937,93373,12459,48857,16089,24500,16061,19990,60290],[32768,21180,36444,25571,91360,90074,11844,47548,15057,23347,15597,19395,58529],[32181,19864,35508,23634,88562,87510,11321,45648,14238,22189,14622,19395,56833],[28393,19148,35005,21759,86767,83428,11189,39419,13696,21542,13033,18766,55493]]
    w=[{"utc":f"2026-12-15T{4+i:02}:00:00Z","kw":[str(1000*v) for v in row]} for i,row in enumerate(rows)]
    r=reveal(c,w,{"mode":"retrospective relay fixture"},None)
    assert verify(r)
    assert not verify({**r,"digest":"0"*64})
    import copy
    bad=copy.deepcopy(r);bad["observations"][0]["kw"][0]="0";assert not verify(bad)
    print(json.dumps(r,indent=2))
if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("--test",action="store_true");a=ap.parse_args()
    test() if a.test else run()
