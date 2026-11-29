"""Exact GF(2) AES S-box quadratic compiler; no dependencies."""
from itertools import combinations
from pathlib import Path

def mul(a,b):
    r=0
    while b:
        if b&1:r^=a
        a=(a<<1)^(0x11b if a&128 else 0)
        b>>=1
    return r

def sbox(x):
    y=1
    for _ in range(254):y=mul(y,x)
    rot=lambda k:((y<<k)|(y>>(8-k)))&255
    return y^rot(1)^rot(2)^rot(3)^rot(4)^0x63

M=[0]+[1<<i for i in range(16)]+[(1<<i)|(1<<j) for i,j in combinations(range(16),2)]
row=lambda z:sum(1<<i for i,m in enumerate(M) if z&m==m)
valid={x|(sbox(x)<<8) for x in range(256)}
assert sbox(0)==0x63 and sbox(0x53)==0xed
R=[row(z) for z in sorted(valid)];piv=[];k=0
for j in range(len(M)):
    p=next((i for i in range(k,len(R)) if R[i]>>j&1),None)
    if p is None:continue
    R[k],R[p]=R[p],R[k]
    for i in range(len(R)):
        if i!=k and R[i]>>j&1:R[i]^=R[k]
    piv.append(j);k+=1
basis=[]
for j in range(len(M)):
    if j not in piv:basis.append((1<<j)|sum(1<<p for i,p in enumerate(piv) if R[i]>>j&1))
solutions={z for z in range(65536) if all((row(z)&q).bit_count()%2==0 for q in basis)}
assert len(basis)==39 and k==98 and solutions==valid
names=[f'{a}{i}' for a in 'xy' for i in range(8)]
term=lambda m:'*'.join(names[i] for i in range(16) if m>>i&1) or '1'
lines=[' + '.join(term(m) for i,m in enumerate(M) if q>>i&1)+' = 0' for q in basis]
Path(__file__).with_name('aes_sbox_mq.txt').write_text('\n'.join(lines)+'\n')
print('verified: rank 98, kernel 39, 256 valid, 65280 rejected')
