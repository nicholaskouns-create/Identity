"""Exact 16-qubit diagonal AES constraint spectrum. Run in same folder as aes_sbox_mq.txt."""
from pathlib import Path
from collections import Counter
from fractions import Fraction
names=[f'{a}{i}' for a in 'xy' for i in range(8)]
lines=Path(__file__).with_name('aes_sbox_mq.txt').read_text().splitlines()
qs=[[sum(1<<names.index(bit) for bit in t.split('*')) if t!='1' else 0 for t in line.split(' =')[0].split(' + ')] for line in lines]
mults=Counter()
for z in range(1<<16):
    e=sum(sum((z&m)==m for m in terms)%2 for terms in qs)
    mults[e]+=1
assert len(qs)==39 and mults[0]==256 and sum(mults.values())==65536
positive=sorted(v for v in mults if v)
assert positive==list(range(7,35))
Delta,L=positive[0],positive[-1]
print('spectrum:',sorted(mults.items()))
print('gap:',Delta,'maximum:',L,'epsilon:',Fraction(2,Delta+L),'ratio:',Fraction(L-Delta,L+Delta))
print('exact projector: product(I-H/k for k=7,...,34), degree',len(positive))
