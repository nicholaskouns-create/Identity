"""Exact finite witnesses plus exhaustive Bell-reference tag check."""
import json
from fractions import Fraction as F
from pathlib import Path
from collections import Counter
import numpy as np
from protocol import S1,S2,T1,T2
from exchange import pauli,clifford
from sympy import symbols,expand

def main():
    q=F(15,17); gram=[]
    for i in range(128):
        p=int(i<47);g1=int(i in S1);g2=int(i in S2)
        assert p+g1+g2==1
        gram.append(p+q*(1-p)+(1-q)*(g1+g2))
    assert all(v==1 for v in gram)
    assert len(set(T1))==len(T1) and len(set(T2))==len(T2)
    assert all(0<=v<47 for v in np.r_[T1,T2])
    a,b,x=symbols('a b x');assert expand(a*x+b*x-x).subs(b,1-a).expand()==0
    target=np.eye(2)/np.sqrt(2); counts=Counter(); maxerr=0.
    for t in range(16):
        encoded=np.zeros((32,2),complex);encoded[2*t:2*t+2]=target
        for u in range(1,1024):
            state=pauli(u)@encoded; accepted=state[2*t:2*t+2];prob=float(np.linalg.norm(accepted)**2)
            fid=float(abs(np.vdot(target,accepted))**2)
            cls='reject' if prob<.5 else 'harmless_accept' if fid>.5 else 'bad_accept';counts[cls]+=1
            maxerr=max(maxerr,abs(prob-round(prob)),abs(fid-round(fid)))
        assert maxerr<1e-13
    assert counts=={'reject':15360,'bad_accept':768,'harmless_accept':240}
    # Empirical Clifford uniformity witness: Pauli conjugates (not proof of sampler uniformity).
    rng=np.random.default_rng(47);attack=pauli(1);count=Counter();paulis=[pauli(i) for i in range(1024)]
    for _ in range(256):
        C=clifford(rng);Q=C.conj().T@attack@C; overlap=np.array([abs(np.vdot(P,Q))/32 for P in paulis]);u=int(np.argmax(overlap));assert u and abs(overlap[u]-1)<1e-12;count[u]+=1
    r={'schema':'mc.e47.exchange.exhaustive/1','exact_gram_entries':len(gram),'symbolic_recombination':'PASS','tag_bell_cases':sum(counts.values()),'counts':dict(counts),'max_probability_error':maxerr,'sampled_clifford_conjugates':256,'distinct_sampled_nonidentity_paulis':len(count),'scope':'CPU exhaustive Pauli/tag witness and seeded Clifford sample; not a composable security experiment'}
    Path('exhaustive-receipt.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(r,indent=2))
if __name__=='__main__':main()
