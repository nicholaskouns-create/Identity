"""Replay scalar receipts through explicit incidence and joint Cayley energy."""
import json, sys
from fractions import Fraction as F
from graph_agents import decode, G, RHO, ETA, ANCHORS, norm, dot, inverse

def mv(a,v): return [dot(r,v) for r in a]
def tr(a): return list(zip(*a))
def mm(a,b): return [[dot(r,c) for c in tr(b)] for r in a]

def audit(path):
    r=json.load(open(path)); N=len(r['citizens']); E=r['edges']; T=len(r['history'])
    B=[[F(int(k==j)-int(k==i)) for k in range(N)] for i,j in E]
    L=mm(tr(B),B); I=[[F(i==j) for j in range(N)] for i in range(N)]
    W=[[I[i][j]-ETA*L[i][j] for j in range(N)] for i in range(N)]
    assert all(sum(row)==0 for row in L) and all(sum(row)==1 for row in W)
    # Exact rank: connected graph iff one-dimensional kernel; a reduced minor is invertible.
    inverse([row[:-1] for row in L[:-1]])
    H=[]
    for g in G:
        plus=[[I[i][j]+g*W[i][j] for j in range(N)] for i in range(N)]
        minus=[[I[i][j]-g*W[i][j] for j in range(N)] for i in range(N)]
        H.append(mm(minus,inverse(plus)))
    previous=None; checks=0
    for n in range(T):
        obs=r['observations'][n*N:(n+1)*N]; dec=[decode(m) for m in obs]
        x=[[ [dec[i][1][k][a] for i in range(N)] for a in range(ANCHORS[k])] for k in range(6)]
        priv=[[dec[i][0][k]-norm(dec[i][1][k]) for i in range(N)] for k in range(6)]
        rr=[F(m['intermediate_weight']) for m in obs]
        e=sum(dot(v,mv(H[k],v)) for k in range(6) for v in x[k])+sum((1-g)/(1+g)*sum(priv[k]) for k,g in enumerate(G))+(1-RHO)/(1+RHO)*sum(rr)
        edge_energy=sum(norm(mv(B,v)) for group in x for v in group)
        lap_energy=sum(dot(v,mv(L,v)) for group in x for v in group)
        assert edge_energy==lap_energy
        assert abs(float(edge_energy)-r['history'][n]['graph_dirichlet'])<=1e-13*max(float(edge_energy),1e-300)
        if previous is not None:
            xp,pp,rp,ep=previous
            step=sum(norm([a-b for a,b in zip(v,u)]) for group,old in zip(x,xp) for v,u in zip(group,old))+sum((1-g)**2*sum(pp[k]) for k,g in enumerate(G))+(1-RHO)**2*sum(rp)
            assert ep-e==step
            checks+=1
        previous=x,priv,rr,e
    return {'incidence_shape':[len(B),N],'laplacian_rank':N-1,'snapshots':T,'exact_joint_cayley_dissipation_checks':checks,'status':'PASS'}

if __name__=='__main__': print(json.dumps(audit(sys.argv[1]),indent=2))
