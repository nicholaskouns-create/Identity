#!/usr/bin/env python3
"""Exact spectral extension of Inertial Cryptography; read-only parent receipts."""
import hashlib,json,math,sys
from fractions import Fraction as F
from pathlib import Path
from datetime import datetime
P=2**255-19
LAM=(0,2,6,12,20,30,42)
SCHEMA='inertial-phonon-v1'
def canon(x):return json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=True,allow_nan=False).encode()
def H(x):return hashlib.sha256(canon(x)).hexdigest()
def rat(x):return [str(x.numerator),str(x.denominator)]
def idx(d):return 25*d[0]+5*d[1]+d[2]
D=[(i//25,(i//5)%5,i%5) for i in range(125)]
G=[math.prod(math.comb(4,k) for k in d) for d in D]
C=[{} for _ in D]
for i,d in enumerate(D):
 C[i][i]=18+2*sum((2-d[a])*(2-d[b]) for a in range(3) for b in range(a+1,3))
 for a in range(3):
  for b in range(3):
   if a!=b and d[a]<4 and d[b]>0:
    q=list(d);q[a]+=1;q[b]-=1;C[idx(q)][i]=(d[a]+1)*(5-d[b])
def mv(x):return [sum(v*x[j] for j,v in r.items()) for r in C]
def project(x,l):
 y=list(x);den=1
 for k in LAM:
  if k!=l:y=[a-k*b for a,b in zip(mv(y),y)];den*=l-k
 return [F(a,den) for a in y]
def dot(x,y):return sum(g*a*b for g,a,b in zip(G,x,y))
def sign(c,i,k):return 1 if int(H([SCHEMA,'lift',c['nonce'],c['target'],i,k])[:2],16)&1 else -1
def lift(c,a):return [sum(sign(c,i,k)*v for k,v in zip(c['regions'],a)) for i in range(125)]
def bands(x):
 vs=[project(x,l) for l in LAM];e=[dot(v,v) for v in vs]
 assert sum(e)==dot(x,x) and all(sum(v[i] for v in vs)==x[i] for i in range(125))
 assert all(dot(v,w)==0 for i,v in enumerate(vs) for w in vs[i+1:])
 return vs,e
def qfield(x):return x.numerator*pow(x.denominator,-1,P)%P
def pair(x,g):
 s=math.isqrt(g)
 if s*s==g:return (qfield(x*s),0)
 s=math.isqrt(g//6);assert 6*s*s==g
 return (0,qfield(x*s))
def add(a,b):return ((a[0]+b[0])%P,(a[1]+b[1])%P)
def mul(a,b):return ((a[0]*b[0]+6*a[1]*b[1])%P,(a[0]*b[1]+a[1]*b[0])%P)
def enc(a):return list(map(str,a))
def metrics(e):
 total=sum(e);p=sum(e[i] for i in (2,5));return {'energies':[rat(a) for a in e],'total':rat(total),'protected':rat(p),'complement':rat(total-p),'occupancy':rat(p/total) if total else None,'participation':rat(total*total/sum(a*a for a in e)) if total else None}
def derive(parent):
 c=parent['challenge'];w=parent['observations'];reg=c['regions']
 if len(w)!=4 or len(set(reg))!=len(reg) or w[-1]['utc']!=c['target'] or any(len(r['kw'])!=len(reg) for r in w):raise ValueError('invalid window')
 times=[datetime.fromisoformat(r['utc'].replace('Z','+00:00')) for r in w]
 if any((b-a).total_seconds()!=3600 for a,b in zip(times,times[1:])):raise ValueError('cadence')
 x=[list(map(int,r['kw'])) for r in w]
 a,b=[lift(c,[x[k][i]-2*x[k-1][i]+x[k-2][i] for i in range(len(reg))]) for k in (2,3)]
 av,ae=bands(a);bv,be=bands(b);ap,bp=metrics(ae),metrics(be)
 sym=[[(u+v)/2 for u,v in zip(s,t)] for s,t in zip(av,bv)];anti=[[(u-v)/2 for u,v in zip(s,t)] for s,t in zip(av,bv)]
 se=[2*dot(v,v) for v in sym];de=[2*dot(v,v) for v in anti]
 tau=[F(1)-F((l-6)**2*(l-30)**2,99144) for l in LAM]
 err0=sum(se[i] for i in range(7) if i not in (2,5))+sum(de)
 locking=[]
 for n in (0,1,10,50,100,220):
  er=sum(se[i]*tau[i]**(2*n) for i in range(7) if i not in (2,5))+sum(de[i]*(tau[i]/2)**(2*n) for i in range(7))
  assert er<=err0*F(15,17)**(2*n)
  locking.append({'n':n,'relative_residual':math.sqrt(float(er/err0)) if err0 else 0.0})
 eta=(sum(be)+1)/(sum(ae)+1);ep=(be[2]+be[5]+1)/(ae[2]+ae[5]+1)
 protected=[u+v for u,v in zip(bv[2],bv[5])]
 coeff=[(qfield(v),0) for v in [F(eta.numerator),F(eta.denominator),F(ep.numerator),F(ep.denominator),*ae,*be]]+[pair(v,g) for v,g in zip(protected,G)]
 assert pow(6,(P-1)//2,P)==P-1
 z=tuple(int(H([SCHEMA,'coordinate',c['target'],reg,c['nonce'],j]),16)%P for j in (0,1));y=(0,0)
 for v in reversed(coeff):y=add(mul(y,z),v)
 obj={'schema':SCHEMA,'parent_digest':parent['digest'],'challenge':c,'source':parent['source'],'observations':w,'basis':'normalized spin-2; lift integer in rational similarity basis; metric G=product binomial(4,d)','eigenvalues':list(LAM),'previous':ap,'current':bp,'inertia_ratio':rat(eta),'protected_ratio':rat(ep),'polynomial':{'prime':str(P),'theta_squared':'6','coordinate':enc(z),'coefficients':[enc(v) for v in coeff],'evaluation':enc(y)},'locking_model':'two temporal nodes; averaging eigenvalues 1,1/2; tensor E47 filter'}
 return {**obj,'digest':H(obj),'locking_display':locking}
def verify(r,parent):return r==derive(parent)
def demo():
 regions='CAL CAR CENT FLA MIDA MIDW NE NW NY SE SW TEN TEX'.split();rows=[[33224,22594,37434,28005,94937,93373,12459,48857,16089,24500,16061,19990,60290],[32768,21180,36444,25571,91360,90074,11844,47548,15057,23347,15597,19395,58529],[32181,19864,35508,23634,88562,87510,11321,45648,14238,22189,14622,19395,56833],[28393,19148,35005,21759,86767,83428,11189,39419,13696,21542,13033,18766,55493]]
 p={'challenge':{'target':'2026-12-15T07:00:00Z','regions':regions,'rows':7,'nonce':'47'*32},'observations':[{'utc':f'2026-12-15T{4+i:02}:00:00Z','kw':[str(v*1000) for v in r]} for i,r in enumerate(rows)],'source':{'mode':'retrospective relay fixture','git_blob_sha1':'3dc899a3cde545053b79bfd02caad59c7db5b978'}};p['digest']=H(p);return p
def publish():
 # Existing parent engine verifies its complete arithmetic transcript.
 sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
 import engine
 root=Path(__file__).resolve().parent
 r=derive(demo());assert verify(r,demo())
 import copy
 bad=copy.deepcopy(r);bad['polynomial']['evaluation'][0]='0';assert not verify(bad,demo())
 assert r['digest']=='f5833e3b28ee3379f4fa54ccbdd04bdb368fb6e676fba2c2d51b4fe4e55ffd21'
 def write(p,x):
  p.parent.mkdir(parents=True,exist_ok=True)
  raw=canon(x)+b'\n'
  if p.exists() and p.read_bytes()!=raw:raise ValueError('immutable receipt conflict '+str(p))
  p.write_bytes(raw)
 write(root/'historical.json',r)
 items=[]
 for p in sorted((root.parent/'receipts').glob('*/reveal.json'),reverse=True):
  parent=json.loads(p.read_bytes())
  if not engine.verify(parent):raise ValueError('parent arithmetic failed '+str(p))
  # Reverify parent timestamp against original challenge bytes.
  c=parent['challenge']
  if not engine.seal(p.parent/'challenge.json',c):raise ValueError('parent timestamp invalid')
  if json.loads((p.parent/'challenge.json').read_bytes())!=c:raise ValueError('parent challenge mismatch')
  out=derive(parent);assert verify(out,parent)
  name='receipts/'+p.parent.name+'.json';write(root/name,out)
  items.append({'target':c['target'],'receipt':name,'parent_digest':parent['digest'],'scope':'derived from timestamp-verified parent; extension not separately prospectively sealed'})
 (root/'index.json').write_bytes(canon({'schema':SCHEMA,'records':items})+b'\n')
 print('PASS exact rational completeness, orthogonality, locking, fixture digest and tamper test;',len(items),'derived parent receipts')
if __name__=='__main__':
 if '--publish' in sys.argv:publish()
 else:
  p=demo() if len(sys.argv)==1 else json.loads(Path(sys.argv[1]).read_text());print(json.dumps(derive(p),indent=2))
