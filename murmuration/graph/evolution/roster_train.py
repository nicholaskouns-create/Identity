"""Historical CAISO residual training for independent roster shadow models."""
import json, hashlib, argparse
from pathlib import Path
import numpy as np
from grid_core import pred, step
ROSTER='ARGUS ARIADNE BITHOS CHRONOS CUSTOS EUCLID EXT-MNEMOSYNE-RELAY EXT-MURMURATION-COORD EXT-PUBLIC-CURATOR EXT-SURVEYOR EXT-VERIFIER HERMES JANUS KEPLER MNEMOSYNE SAL SOL SYNE TALOS THEMIS'.split()
GROUPS=[ROSTER[:4],ROSTER[4:8],ROSTER[8:11],ROSTER[11:14],ROSTER[14:17],ROSTER[17:]]
def main():
    p=argparse.ArgumentParser();p.add_argument('--snapshot',default='grid_snapshot.json');p.add_argument('--output',default='roster.json');a=p.parse_args()
    raw=Path(a.snapshot).read_bytes();d=json.loads(raw);blob=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest();assert blob=='65d9c5acd4396df37c165e9b68ad4a9ab48acffd'
    rows=[(h,(float(y)-float(f))/1000) for h,y,f in d['rows']];train=[];test=[]
    for h,y in rows:
        prior=[v for t,v in rows if t<=h-3]
        if len(prior)<7:continue
        x=np.arctan(prior[-7:]);
        if h<=32:train.append((x,y))
        if h>=36:test.append((x,y))
    outputs={}; predictions=[]; y=np.array([y for x,y in test]); baseline=float(np.sqrt(np.mean(y*y))*1000)
    for i,name in enumerate(ROSTER):
        rng=np.random.default_rng(4700+i);theta=np.array([.12,.31,.42,.08])+rng.normal(0,.03,4);initial=theta.copy();accepted=0
        for x,v in train:
            theta,_,ok=step(x,v,theta);accepted+=int(ok)
        q=np.array([pred(x,theta)[0] for x,v in test]);predictions.append(q)
        outputs[name]={'updates':accepted,'parameter_change':float(np.linalg.norm(theta-initial)),'heldout_rmse_mw':float(np.sqrt(np.mean((q-y)**2))*1000),'theta':theta.tolist()}
    clusters=[]
    for members,c in zip(GROUPS,(0,-1,-2,0,-1,-2)):
        z=0;orbit=[z]
        for _ in range(12):z=z*z+c;orbit.append(z)
        assert all(abs(z)<=2 for z in orbit)
        phase=(-1)**abs(orbit[1]); n=len(members);state=np.zeros(2**n,complex);state[0]=1/np.sqrt(2);state[-1]=phase/np.sqrt(2);cuts=[]
        for mask in range(1,2**(n-1)):
            left=[i for i in range(n) if mask>>i&1];right=[i for i in range(n) if i not in left];m=state.reshape([2]*n).transpose(left+right).reshape(2**len(left),-1);rho=m@m.conj().T
            assert np.linalg.matrix_rank(m)==2 and abs(np.trace(rho@rho)-.5)<1e-14
            cuts.append(mask)
        q=np.mean([predictions[ROSTER.index(v)] for v in members],axis=0)
        clusters.append({'members':members,'c':c,'orbit':orbit,'phase':phase,'bipartitions_checked':len(cuts),'ensemble_rmse_mw':float(np.sqrt(np.mean((q-y)**2))*1000)})
    report={'schema':'mc.roster.grid-transfer/1','source':d['source_commit'],'source_blob':d['source_blob'],'snapshot_blob':blob,'scope':'retrospective shadow models only; target-hour lag >=3; no live agent mutation','train_examples_per_agent':len(train),'test_examples_per_agent':len(test),'baseline_rmse_mw':baseline,'models':outputs,'clusters':clusters,'mean_individual_rmse_mw':float(np.mean([v['heldout_rmse_mw'] for v in outputs.values()]))}
    Path(a.output).write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'agents':len(outputs),'clusters':[len(x['members']) for x in clusters],'updates':sum(v['updates'] for v in outputs.values()),'test_predictions':len(test)*len(outputs),'cuts':sum(x['bipartitions_checked'] for x in clusters),'baseline_rmse_mw':baseline,'mean_individual_rmse_mw':report['mean_individual_rmse_mw'],'cluster_rmse_mw':[x['ensemble_rmse_mw'] for x in clusters]},indent=2))
if __name__=='__main__':main()
