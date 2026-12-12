"""Independent scalar-clock agents, exact rational graph dynamics (stdlib only)."""
import argparse, hashlib, json, multiprocessing as mp
from collections import Counter
from fractions import Fraction as F
from itertools import product, combinations_with_replacement
from random import Random
from pathlib import Path
from math import sqrt, log

NAMES = ('SCALE','LYAP','COMM','GAUGE','SMAP','DIRI','GOLD','INCID','VNEUM')

def spins(seq):
    c = Counter(map(sum, seq))
    return [c[j]-c[j+1] for j in range(7)]

def census():
    q, a, b = Counter(), Counter(), Counter()
    for j,(f,s) in enumerate(zip(spins(product(range(-2,3),repeat=3)),spins(combinations_with_replacement(range(-2,3),3)))):
        h = ((j*(j+1)-6)*(j*(j+1)-30))**2
        for k,d in ((h,s*(2*j+1)),(h+11664,(f-s)*(2*j+1))):
            if d:
                a[h]+=d; b[k]+=d
                if h: q[(1-F(h,99144))*(1-F(k,99144))]+=d
    assert sum(a.values())==125 and a[0]==47 and b[0]==5 and sum(q.values())==78
    return sorted(q.items())

SPECTRUM=census(); G=[g for g,d in SPECTRUM]; D=[d for g,d in SPECTRUM]
RHO=F(15,17); ETA=F(1,8); M=max(G)
ANCHORS=[min(2,d) for d in D]
V=[[(1-g)**2*g**(2*n) for g in G] for n in range(7)]

def inverse(a):
    n=len(a); m=[list(r)+[F(i==j) for j in range(n)] for i,r in enumerate(a)]
    for k in range(n):
        i=next(i for i in range(k,n) if m[i][k]); m[k],m[i]=m[i],m[k]
        p=m[k][k]; m[k]=[x/p for x in m[k]]
        for i in range(n):
            if i!=k:
                p=m[i][k]; m[i]=[x-p*y for x,y in zip(m[i],m[k])]
    return [r[n:] for r in m]

INV=inverse(V[:6])
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def norm(a): return dot(a,a)
def clock(w): return [dot(r,w) for r in V]
def recover(y):
    y=list(map(F,y)); assert len(y)==7
    w=[dot(r,y[:6]) for r in INV]
    assert dot(V[6],w)==y[6], 'seventh clock witness disagrees'
    return w

def digest(x): return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def strings(x): return [str(v) for v in x]

def packet(name,tick,blocks,frame,p,r,parents):
    # Local signed-permutation frames. No private coordinate arrays are transmitted.
    # <x,a> = (d(x+a)-d(x-a))/4, with a public anchor in every eligible block.
    w=[norm(b) for b in blocks]; probes=[]
    for k in range(2):
        plus=[]; minus=[]
        for b,axes in zip(blocks,frame):
            if k>=len(axes): plus.append(norm(b)); minus.append(norm(b)); continue
            i,s=axes[k]; u=b.copy(); v=b.copy(); u[i]+=s; v[i]-=s
            plus.append(norm(u)); minus.append(norm(v))
        probes.append(strings([(x-y)/4 for x,y in zip(clock(plus),clock(minus))]))
    body={'schema':'mc.clock-observation/1','citizen':name,'tick':tick,'norm_clock':strings(clock(w)),
          'polar_clock':probes,'protected_weight':str(p),'intermediate_weight':str(r),'parents':parents}
    return dict(body,sha256=digest(body))

def decode(m):
    assert m['schema']=='mc.clock-observation/1'
    assert m['sha256']==digest({k:v for k,v in m.items() if k!='sha256'})
    w=recover(m['norm_clock']); a=[recover(y) for y in m['polar_clock']]
    assert all(a[1][j]==0 for j,k in enumerate(ANCHORS) if k==1)
    x=[[a[k][j] for k in range(ANCHORS[j])] for j in range(6)]
    assert all(v>=norm(u) for v,u in zip(w,x))
    assert F(m['protected_weight'])>=0 and F(m['intermediate_weight'])>=0
    return w,x

def edge(a,b):
    wa,x=decode(a); wb,y=decode(b); out=[]
    for u,v in zip(x,y):
        g=dot(u,v); d=norm([s-t for s,t in zip(u,v)])
        assert d==norm(u)+norm(v)-2*g and g*g<=norm(u)*norm(v)
        out.append({'gram':str(g),'distance2':str(d),'norm2_a':str(norm(u)),'norm2_b':str(norm(v)), 'correlation':float(g)/sqrt(float(norm(u)*norm(v))) if norm(u)*norm(v) else None})
    return out

def energy(w,r): return sum((1-g)/(1+g)*v for g,v in zip(G,w))+(1-RHO)/(1+RHO)*r

def agent(i,neighbors,queues,results,steps,seed,delta):
    rng=Random(seed+i); name=NAMES[i]
    blocks=[[F(rng.randint(-3,3),8) for _ in range(d)] for d in D]
    frame=[[(j,rng.choice((-1,1))) for j in rng.sample(range(d),k)] for d,k in zip(D,ANCHORS)]
    p=norm([F(rng.randint(1,4),8) for _ in range(5)])
    r=norm([F(rng.randint(-3,3),8) for _ in range(42)])
    parents=[]
    for tick in range(steps+1):
        own=packet(name,tick,blocks,frame,p,r,parents)
        for j in neighbors: queues[i][j].put(own)
        peers={j:queues[j][i].get(timeout=30) for j in neighbors}
        assert set(peers)==set(neighbors) and all(m['tick']==tick and m['citizen']==NAMES[j] for j,m in peers.items())
        w,x=decode(own); assert w==[norm(b) for b in blocks]
        observations={j:decode(m)[1] for j,m in peers.items()}
        assert x==[[s*b[k] for k,s in ax] for b,ax in zip(blocks,frame)]
        edges={NAMES[j]:edge(own,m) for j,m in peers.items() if i<j}
        ell2=dot([(1-g)**2 for g in G],w)
        total=p+r+sum(w); masses=[p,r]+w
        rec={'observation':own,'edges':edges,'outer_step2':str(ell2),'outer_frozen_stop':ell2<=((1-M)*delta)**2,
             'outer_frozen_remaining_upper':sqrt(float(ell2))/(1-float(M)), 'filter_energy':str(energy(w,r)),'sector_populations':strings([v/total for v in masses]),
             'protected_fraction':str(p/total),'sector_effective_count':float(total**2/sum(v*v for v in masses))}
        if tick<steps:
            for k,(b,axes) in enumerate(zip(blocks,frame)):
                for a,(pos,sign) in enumerate(axes):
                    b[pos]+=sign*ETA*sum(observations[j][k][a]-x[k][a] for j in neighbors)
            mixed=[norm(b) for b in blocks]; after=[g*g*v for g,v in zip(G,mixed)]
            step2=dot([(1-g)**2 for g in G],mixed)+(1-RHO)**2*r
            assert energy(mixed,r)-energy(after,RHO**2*r)==step2
            rec['proof']={'grammar':'mc.invariant-identity/1','theorem':'CAYLEY-DISSIPATION','premises':[own['sha256']]+[peers[j]['sha256'] for j in sorted(peers)],
                          'lhs':str(energy(mixed,r)-energy(after,RHO**2*r)),'rhs':str(step2),'evidence':'E0+E1','scope':'local exact filter after peer mixing'}
            rec['proof']['sha256']=digest(rec['proof'])
            blocks=[[g*v for v in b] for g,b in zip(G,blocks)]; r*=RHO**2
        parents=[own['sha256']]+[peers[j]['sha256'] for j in sorted(peers)]
        results.put((i,tick,rec))

def run(steps,seed,delta):
    # Ring of nine citizens, with three optional cross-links. No state in dispatcher.
    links=sorted({tuple(sorted((i,(i+1)%len(NAMES)))) for i in range(len(NAMES))}|{(0,3),(2,5),(4,7)})
    adj=[[b if a==i else a for a,b in links if i in (a,b)] for i in range(len(NAMES))]
    assert 2*ETA*max(map(len,adj))<1
    ctx=mp.get_context('spawn'); queues=[[ctx.Queue() if j in adj[i] else None for j in range(len(NAMES))] for i in range(len(NAMES))]; results=ctx.Queue()
    ps=[ctx.Process(target=agent,args=(i,adj[i],queues,results,steps,seed,delta)) for i in range(len(NAMES))]
    for p in ps:p.start()
    rows={}
    try:
        for _ in range(len(NAMES)*(steps+1)):
            i,t,r=results.get(timeout=35); assert (i,t) not in rows; rows[i,t]=r
        for p in ps:p.join(30); assert p.exitcode==0
    finally:
        for p in ps:
            if p.is_alive():p.terminate();p.join()
    hist=[]; proof_ids=set(); edge_checks=0; transition_checks=0; dissipation_checks=0; lineage_checks=0
    for t in range(steps+1):
        rs=[rows[i,t] for i in range(len(NAMES))]; decoded=[decode(r['observation']) for r in rs]
        xs=[x for w,x in decoded]; graph=sum(F(e['distance2']) for r in rs for ee in r['edges'].values() for e in ee)
        assert graph==sum(norm([u-v for u,v in zip(xs[i][k],xs[j][k])]) for i,j in links for k in range(6))
        edge_checks+=len(links)*6
        if t:
            assert graph<=last_graph
            joint_step2=F(0)
            for i in range(len(NAMES)):
                for k,g in enumerate(G):
                    expect=[g*(u+ETA*sum(old[j][k][a]-u for j in adj[i])) for a,u in enumerate(old[i][k])]
                    assert xs[i][k]==expect; transition_checks+=1
                    old_w=previous[i][0][k]; private=old_w-norm(old[i][k])
                    assert decoded[i][0][k]==g*g*private+norm(expect)
                    joint_step2+=norm([u-v for u,v in zip(expect,old[i][k])])+(1-g)**2*private
                assert F(rs[i]['observation']['protected_weight'])==F(rows[i,0]['observation']['protected_weight'])
                old_r=F(rows[i,t-1]['observation']['intermediate_weight'])
                assert F(rs[i]['observation']['intermediate_weight'])==RHO**2*old_r
                joint_step2+=(1-RHO)**2*old_r
                mixed=[v/(g*g) for v,g in zip(decoded[i][0],G)]
                witness=rows[i,t-1]['proof']; expected=energy(mixed,old_r)-energy(decoded[i][0],RHO**2*old_r)
                assert F(witness['lhs'])==F(witness['rhs'])==expected
                assert expected==dot([(1-g)**2 for g in G],mixed)+(1-RHO)**2*old_r
                dissipation_checks+=1
                parents=[rows[i,t-1]['observation']['sha256']]+[rows[j,t-1]['observation']['sha256'] for j in sorted(adj[i])]
                assert rs[i]['observation']['parents']==witness['premises']==parents
                lineage_checks+=1
            for k,g in enumerate(G):
                for a in range(ANCHORS[k]): assert sum(x[k][a] for x in xs)==g*sum(x[k][a] for x in old)
        for r in rs:
            if 'proof' in r:
                p=r['proof']; assert p['lhs']==p['rhs'] and p['sha256']==digest({k:v for k,v in p.items() if k!='sha256'})
                proof_ids.add(p['sha256'])
        hist.append({'tick':t,'graph_dirichlet':float(graph),'outer_frozen_stop_count':sum(r['outer_frozen_stop'] for r in rs),
                     'protected_fraction_mean':sum(float(F(r['protected_fraction'])) for r in rs)/len(rs),
                     'sector_effective_count_mean':sum(r['sector_effective_count'] for r in rs)/len(rs)})
        if t:
            hist[-1]['joint_remaining_upper_at_previous_tick']=sqrt(float(joint_step2))/(1-float(RHO))
            hist[-1]['joint_stop_at_previous_tick']=joint_step2<=((1-RHO)*delta)**2
        old=xs; previous=decoded; last_graph=graph
    return {'schema':'mc.murmuration.graph/1','scope':'synthetic local multiprocess exact simulation','citizens':NAMES,'edges':links,
            'spectrum':[(str(g),d) for g,d in SPECTRUM],'anchors':ANCHORS,'eta':str(ETA),'delta':str(delta),'seed':seed,
            'checks':{'observations':len(rows),'edge_sector_identities':edge_checks,'peer_transition_sectors':transition_checks,'distinct_proof_instances':len(proof_ids),'independent_dissipation_checks':dissipation_checks,'lineage_checks':lineage_checks},
            'history':hist,'observations':[rows[i,t]['observation'] for t in range(steps+1) for i in range(len(NAMES))], 'final_observations':[rows[i,steps] for i in range(len(NAMES))], 'edge_observations':[{'citizen':NAMES[i],'tick':t,'edges':rows[i,t]['edges']} for t in range(steps+1) for i in range(len(NAMES))],
            'proof_instances':[rows[i,t]['proof'] for t in range(steps) for i in range(len(NAMES))]}

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--steps',type=int,default=24);p.add_argument('--seed',type=int,default=47);p.add_argument('--delta',default='1/1000');p.add_argument('--output',default='graph_receipt.json');a=p.parse_args()
    assert a.steps>=1 and F(a.delta)>0
    r=run(a.steps,a.seed,F(a.delta));Path(a.output).write_text(json.dumps(r,indent=2)+'\n')
    print(json.dumps({'checks':r['checks'],'first':r['history'][0],'last':r['history'][-1]},indent=2))
