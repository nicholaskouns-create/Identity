import csv, io, json, math, os, hashlib, subprocess, urllib.request
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from pathlib import Path
from statistics import mean
import e4_ledger
UTC=timezone.utc
P=Path(__file__).resolve().parent
R=P/'receipts'; R.mkdir(exist_ok=True)
now=lambda: datetime.now(UTC)
iso=lambda t:t.isoformat()
parse=datetime.fromisoformat
def save(p,x): p.write_text(json.dumps(x,sort_keys=True,indent=2)+'\n')
def fetch(url):
    try:
        with urllib.request.urlopen(url,timeout=30) as f: return f.read()
    except Exception as e: raise RuntimeError(f'fetch {url}: {e}') from e
def demand(day):
    local=now().astimezone(ZoneInfo('America/Los_Angeles')).date()
    url='https://www.caiso.com/outlook/'+('current' if day==local else 'history/'+day.strftime('%Y%m%d'))+'/demand.csv'
    raw=fetch(url)
    rows={};prev=None;shift=0
    for row in csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))):
        try:
            tm=datetime.strptime(row['Time'],'%H:%M').time();m=tm.hour*60+tm.minute
            if prev is not None and prev-m>720:shift+=1  # the closing 00:00 row is the next day's midnight
            prev=m
            t=datetime.combine(day+timedelta(days=shift),tm)
            z=ZoneInfo('America/Los_Angeles')
            a=t.replace(tzinfo=z,fold=0); b=t.replace(tzinfo=z,fold=1)
            if a.utcoffset()!=b.utcoffset(): continue
            v=float(row['Current demand'].replace(',',''))
            if math.isfinite(v) and v>0: rows[a.astimezone(UTC)]=v
        except (ValueError,KeyError,AttributeError): continue
    return url,raw,rows
def cmd(*args): return subprocess.check_output(args,stderr=subprocess.STDOUT)
def verify(d):
    cmd('openssl','ts','-verify','-data',str(d/'commitment.json'),'-in',str(d/'timestamp.tsr'),'-CAfile','/etc/ssl/certs/ca-certificates.crt')
    cmd('openssl','ts','-verify','-queryfile',str(d/'request.tsq'),'-in',str(d/'timestamp.tsr'),'-CAfile','/etc/ssl/certs/ca-certificates.crt')
    out=cmd('openssl','ts','-reply','-in',str(d/'timestamp.tsr'),'-text').decode()
    line=next(x for x in out.splitlines() if x.startswith('Time stamp:'))
    return datetime.strptime(line.split(':',1)[1].strip(),'%b %d %H:%M:%S %Y GMT').replace(tzinfo=UTC)
def metrics(rows,key):
    if not rows:return None
    e=[x[key]-x['actual'] for x in rows]
    sign=lambda x:(x>0)-(x<0)
    return dict(mae=mean(map(abs,e)),rmse=math.sqrt(mean(x*x for x in e)),directional_accuracy=mean(sign(x[key]-x['baseline'])==sign(x['actual']-x['baseline']) for x in rows),tolerance_hit_rate=mean(abs(x)<=250 for x in e))
def spectral_trial():
    # Exact Casimir-sector representation, multiplicity-weighted unit input.
    sectors=[(0,1),(2,9),(6,25),(12,28),(20,27),(30,22),(42,13)]
    a=[((c-6)*(c-30))**2 for c,m in sectors]
    x=[math.sqrt(m/125) for c,m in sectors]
    eps=2/(min(v for v in a if v)+max(a))
    trace=[]
    for n in range(1,1001):
        x=[v*(1-eps*k) for v,k in zip(x,a)]
        if n in (1,10,100,220,500,1000):
            trace.append({'iteration':n,'complement_norm':math.hypot(*(v for v,k in zip(x,a) if k)),'kernel_norm':math.hypot(*(v for v,k in zip(x,a) if not k))})
    return {'model':'E47-Casimir-sector-contraction-v1','iterations':1000,'epsilon':eps,'rho':15/17,'trace':trace,'scope':'synthetic sector-space numerical trial, not a demand forecast'}

run={'id':'actions-'+os.environ.get('GITHUB_RUN_ID',iso(now()))+'-'+os.environ.get('GITHUB_RUN_ATTEMPT','1'),'utc':iso(now()),'status':'blocked','eligible_added':0,'e4_receipts_added':0}
run['spectral_trial']=spectral_trial()
ledger=P/'runs.jsonl'
runs_at_start=ledger.read_bytes() if ledger.exists() else b''
history=[json.loads(x) for x in runs_at_start.decode().splitlines() if x.strip()]
try:
    # Reconcile existing tokens only; never request a retrospective timestamp.
    for d in sorted(R.iterdir()):
        if not d.is_dir() or (d/'verified.json').exists() or not (d/'timestamp.tsr').exists(): continue
        try:
            c=json.loads((d/'commitment.json').read_text()); stamp=verify(d)
            if not parse(c['issued']).replace(microsecond=0)<=stamp<=parse(c['start'])-timedelta(minutes=30): raise ValueError('timestamp outside commitment window')
            if hashlib.sha256((d/'input.csv').read_bytes()).hexdigest()!=c['input_sha256']: raise ValueError('input hash mismatch')
            samples=[(parse(k),v) for k,v in c['samples']]
            if len(samples)!=12 or any(b[0]-a[0]!=timedelta(minutes=5) for a,b in zip(samples,samples[1:])) or samples[-1][0]>stamp or stamp-samples[-1][0]>timedelta(minutes=15): raise ValueError('invalid input chronology')
            save(d/'verified.json',{'timestamp':iso(stamp),'reconciled':True})
            run['e4_receipts_added']+=1
        except Exception as e: run.setdefault('reconciliation_errors',[]).append({'target':d.name,'reason':str(e)})
    for d in sorted(R.iterdir()):
        if not d.is_dir() or not (d/'verified.json').exists() or (d/'score.json').exists():continue
        c=json.loads((d/'commitment.json').read_text()); end=parse(c['end'])
        if now()<end:continue
        try:
            stamp=verify(d)
            if not parse(c['issued']).replace(microsecond=0)<=stamp<=parse(c['start'])-timedelta(minutes=30):raise ValueError('timestamp outside commitment window')
            url,raw,rows=demand(end.astimezone(ZoneInfo('America/Los_Angeles')).date())
            if end not in rows:
                if now()>end+timedelta(hours=48):save(d/'missing.json',{'reason':'actual unavailable after 48h'})
                continue
            (d/'observation.csv').write_bytes(raw)
            save(d/'score.json',dict(target=c['end'],actual=rows[end],candidate=c['candidate'],baseline=c['baseline'],source=url))
            run['eligible_added']+=1
        except Exception as e:run.setdefault('reveal_errors',[]).append(str(e))
    scored=list(R.glob('*/score.json'))
    pending=[d for d in R.iterdir() if d.is_dir() and (d/'verified.json').exists() and not (d/'score.json').exists() and not (d/'missing.json').exists()]
    if len(scored)+len(pending)<2000:
        t=now(); day=t.astimezone(ZoneInfo('America/Los_Angeles')).date()
        url,raw,rows=demand(day)
        samples=sorted((k,v) for k,v in rows.items() if k<=t)[-12:]
        if len(samples)!=12 or t-samples[-1][0]>timedelta(minutes=15) or any(b[0]-a[0]!=timedelta(minutes=5) for a,b in zip(samples,samples[1:])):raise ValueError('missing or stale consecutive samples')
        start=(t+timedelta(minutes=30)).replace(minute=0,second=0,microsecond=0)
        if start<t+timedelta(minutes=30):start+=timedelta(hours=1)
        end=start+timedelta(minutes=5)
        d=R/start.strftime('%Y%m%dT%H%M%SZ')
        if d.exists():raise ValueError('target already attempted')
        # Complete-history ledger (protocol amendment 2026-12-07): the tree head over every earlier
        # commitment goes inside this one, so its RFC 3161 token timestamps the whole history.
        try:prior=e4_ledger.block(R,runs_at_start)
        except Exception as e:prior={'scheme':e4_ledger.SCHEME,'error':str(e)}
        d.mkdir(); (d/'input.csv').write_bytes(raw)
        ys=[v for k,v in samples]; slope=sum((i-5.5)*(v-mean(ys)) for i,v in enumerate(ys))/143
        c=dict(model='temporal-linear-v1',issued=iso(now()),start=iso(start),end=iso(end),source=url,input_sha256=hashlib.sha256(raw).hexdigest(),samples=[[iso(k),v] for k,v in samples],candidate=mean(ys)+slope*(5.5+(end-samples[-1][0]).total_seconds()/300),baseline=ys[-1],ledger=prior)
        save(d/'commitment.json',c)
        cmd('openssl','ts','-query','-data',str(d/'commitment.json'),'-sha256','-cert','-out',str(d/'request.tsq'))
        req=urllib.request.Request('http://timestamp.digicert.com',data=(d/'request.tsq').read_bytes(),headers={'Content-Type':'application/timestamp-query'})
        try:
            with urllib.request.urlopen(req,timeout=30) as f:(d/'timestamp.tsr').write_bytes(f.read())
        except Exception as e: raise RuntimeError(f'RFC3161 {req.full_url}: {e}') from e
        stamp=verify(d)
        if not parse(c['issued']).replace(microsecond=0)<=stamp<=start-timedelta(minutes=30) or now()>=start:raise ValueError('late or invalid timestamp')
        save(d/'verified.json',{'timestamp':iso(stamp)})
        run['e4_receipts_added']=1;run['status']='pending'
    else:run['status']='target_or_capacity_reached'
except Exception as e:run['reason']=str(e)
finally:
    if not any(x['id']==run['id'] for x in history):
        with ledger.open('a') as f:f.write(json.dumps(run)+'\n')
        history.append(run)
    scores={x['target']:x for p in R.glob('*/score.json') for x in [json.loads(p.read_text())]}
    rows=list(scores.values())
    save(P/'scorecard.json',dict(schema='GRID-E4-scorecard-v1',as_of_utc=iso(now()),recoverable_runs=len(history),blocked=sum(x['status']=='blocked' for x in history),verified_scored_cases=len(rows),pending=sum(not (p.parent/'score.json').exists() and not (p.parent/'missing.json').exists() for p in R.glob('*/verified.json')),verified_e4_receipts=len(list(R.glob('*/verified.json'))),missing=len(list(R.glob('*/missing.json'))),target=2000,intermediate_target=1000,intermediate_reached=len(rows)>=1000,spectral_iterations_per_run=1000,metrics={'candidate':metrics(rows,'candidate'),'baseline':metrics(rows,'baseline'),'paired_mae_difference':mean(abs(x['candidate']-x['actual'])-abs(x['baseline']-x['actual']) for x in rows) if rows else None},coverage='Historical timestamps partly unknown; inaccessible history not excluded. Serial dependence; uncertainty not yet estimated.',ledger='runs.jsonl',protocol='protocol.json'))
