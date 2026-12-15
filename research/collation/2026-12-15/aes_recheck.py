"""Independent exhaustive recheck of the supplied AES graph-kernel monograph.
Uses GF(2) parity evaluation and integer Walsh-Hadamard coefficients.
"""
import numpy as np
from itertools import combinations
from collections import Counter
import json
from pathlib import Path

def mul(a,b):
    p=0
    while b:
        if b&1: p^=a
        a=(a<<1)^(0x11b if a&128 else 0)
        b>>=1
    return p

def s(x):
    a=next((j for j in range(256) if mul(x,j)==1),0)
    return a ^ (((a<<1)|(a>>7))&255) ^ (((a<<2)|(a>>6))&255) ^ (((a<<3)|(a>>5))&255) ^ (((a<<4)|(a>>4))&255) ^ 0x63

sb=np.array([s(x) for x in range(256)]); assert sb[0x53]==0xed
z=np.arange(65536,dtype=np.uint32)
b=((z[:,None]>>np.arange(16))&1).astype(np.uint8)
F=np.column_stack([np.ones(65536,dtype=np.uint8),b]+[b[:,i]&b[:,j] for i,j in combinations(range(16),2)])
graph=np.arange(256)+256*sb
M=F[graph].copy(); h=0; piv=[]
for j in range(137):
    r=np.flatnonzero(M[h:,j])
    if not len(r): continue
    r=r[0]+h; M[[h,r]]=M[[r,h]]
    ids=np.flatnonzero(M[:,j]); ids=ids[ids!=h]; M[ids]^=M[h]
    piv.append(j); h+=1
free=[j for j in range(137) if j not in piv]
E=np.zeros((137,len(free)),dtype=np.uint8); E[free,np.arange(len(free))]=1; E[piv,:]=M[:h,free]
H=(F@E%2).sum(1).astype(np.int64); W=H.copy()
for k in (2**i for i in range(16)):
    a=W.reshape(-1,2*k); l=a[:,:k].copy(); r=a[:,k:].copy(); a[:,:k]=l+r; a[:,k:]=l-r
assert h==98 and len(free)==39 and np.array_equal(np.flatnonzero(H==0),np.sort(graph)) and min(H[H>0])==7
result={'states':65536,'evaluation_matrix_rank':h,'constraints':len(free),'kernel_dimension':int(sum(H==0)),'gap':int(min(H[H>0])),'nonidentity_pauli_terms':int(np.count_nonzero(W[1:])),'maximum_pauli_weight':max(int(i).bit_count() for i in np.flatnonzero(W)),'energy_53_ed':int(H[0x53+256*0xed]),'energy_53_ec':int(H[0x53+256*0xec]),'energy_histogram':dict(sorted(Counter(H.tolist()).items())), 'pauli_count_by_weight':dict(sorted(Counter(int(i).bit_count() for i in np.flatnonzero(W)).items())), 'claimed_pauli_count':2412,'claimed_max_weight':4,'scope':'Independent exhaustive classical integer computation; no hardware, no formal compiler run.'}
Path(__file__).with_name('aes_recheck.json').write_text(json.dumps(result,indent=2)+'\n'); print(json.dumps(result,indent=2))
