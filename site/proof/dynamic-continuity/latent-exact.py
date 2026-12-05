"""Exact finite E47 certificate; no numerical proof claims."""
from collections import Counter
from fractions import Fraction as F
from pathlib import Path
import json
p=Path(__file__).resolve().parent
m=Counter(j for l in range(5) for j in range(abs(l-2),l+3))
c=[j*(j+1) for j in range(7)]
d=[(2*j+1)*m[j] for j in range(7)]
a=[((x-6)*(x-30))**2 for x in c]
rank=sum(w for w,x in zip(d,a) if x==0)
lo,hi=min(x for x in a if x),max(a)
tr=sum(x*w for x,w in zip(c,d)); tr2=sum(x*x*w for x,w in zip(c,d))
rho=max(abs(1-F(2,lo+hi)*x) for x in a if x)
assert (d,sum(d),rank,tr,tr2,lo,hi,rho)==([1,9,25,28,27,22,13],125,47,2250,58500,11664,186624,F(15,17))
assert F(tr2,125)-F(tr,125)**2==144
e=F(0); delta=F(1,100)
for n in range(1,221):
    e=rho*e+delta
    assert e==delta*(1-rho**n)/(1-rho)
assert delta/(1-rho)==F(17,200)
terms=[('carrier','1+9+25+28+27+22+13','125'),('rank','25+22','47'),('complement','47+78','125'),('casimir_trace','2*9+6*25+12*28+20*27+30*22+42*13','2250'),('casimir_trace_sq','2*2*9+6*6*25+12*12*28+20*20*27+30*30*22+42*42*13','58500'),('variance_cross','125*58500','2250*2250+144*125*125'),('optimal_denominator','11664+186624','2*99144'),('low_endpoint','17*(99144-11664)','15*99144'),('high_endpoint','17*(186624-99144)','15*99144'),('error_floor','17*2*100','200*17')]
for _,l,r in terms:
    assert eval(l,{'__builtins__':{}})==eval(r,{'__builtins__':{}})
(p/'ExactCertificate.lean').write_text('namespace LatentExact\n'+''.join(f'theorem {n} : ({l} : Nat) = {r} := by decide\n' for n,l,r in terms)+'end LatentExact\n')
(p/'ExactCertificate.v').write_text('From Coq Require Import NArith.\nOpen Scope N_scope.\n'+''.join(f'Theorem {n} : ({l})%N = ({r})%N.\nProof. reflexivity. Qed.\n' for n,l,r in terms))
result={'status':'PASS','scope':'finite arithmetic certificates; not general operator proofs','rank':rank,'trace':tr,'trace_squared':tr2,'variance':144,'gap':lo,'max':hi,'rho':str(rho),'recurrence_steps':220,'error_floor':str(delta/(1-rho)),'theorems_per_prover':len(terms)}
(p/'latent-exact-results.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
