"""Exact finite-field determinant certificate for geometric cube action.
The rational similarity basis removes square roots; no floating elimination.
"""
import numpy as np, itertools, json
def main():
    p=1009; d=125; I=np.eye(5,dtype=np.int64); A=np.zeros((5,5),dtype=np.int64); B=A.copy()
    for i,m in enumerate(range(-2,3)):
        if m<2:A[i+1,i]=2-m
        if m>-2:B[i-1,i]=2+m
    Z=np.diag(np.arange(-2,3)); total=lambda a:np.kron(np.kron(a,I),I)+np.kron(np.kron(I,a),I)+np.kron(np.kron(I,I),a)
    A,B,Z=map(total,[A,B,Z]); AB=A@B+B@A
    assert np.all(AB%2==0)
    C=Z@Z+AB//2; E=np.eye(d,dtype=np.int64); P=E.copy()
    for c in [0,2,12,20,31,42]:P=P@(C-c*E)%p
    P=P*pow(1814400,-1,p)%p; Q=(E-P)%p
    assert np.array_equal(P@P%p,P) and np.trace(P)%p==47
    coords=list(itertools.product(range(-2,3),repeat=3)); lookup={q:i for i,q in enumerate(coords)}
    H=np.zeros((d,d),dtype=np.int64); count=0
    for perm in itertools.permutations(range(3)):
        for signs in itertools.product([-1,1],repeat=3):
            g=np.zeros((3,3),dtype=int)
            for i,j in enumerate(perm):g[i,j]=signs[i]
            if round(np.linalg.det(g))==1:
                idx=np.array([lookup[tuple(g@q)] for q in coords]); inv=np.argsort(idx)
                H=(H+Q[np.ix_(inv,inv)])%p;count+=1
    assert count==24
    M=H.copy();det=1;rank=0
    for k in range(d):
        pos=np.flatnonzero(M[k:,k])
        if not len(pos):break
        j=k+pos[0]
        if j!=k:M[[j,k]]=M[[k,j]];det=-det
        pivot=int(M[k,k]);det=det*pivot%p
        M[k]=(M[k]*pow(pivot,-1,p))%p
        M[k+1:]=(M[k+1:]-M[k+1:,k,None]*M[k])%p;rank+=1
    out=dict(prime=p,rank=rank,det_sum_Q_mod_p=int(det%p),group_order=count,selector_denominator_mod_p=1814400%p,syndrome_packing_bound=125//47)
    assert rank==125 and det%p==163
    print(json.dumps(out,indent=2))
if __name__=='__main__':main()
