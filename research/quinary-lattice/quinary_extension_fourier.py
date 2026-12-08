import json, random
import numpy as np
import sympy as sp
from pathlib import Path
q=8380417; n=256; z=1753
assert sp.isprime(q)
assert [pow(q,k,5) for k in range(1,5)]==[2,4,3,1]
assert pow(z,256,q)==q-1 and pow(z,512,q)==1
Z=(0,0,0,0); O=(1,0,0,0); w=(0,1,0,0)
def add(a,b):return tuple((x+y)%q for x,y in zip(a,b))
def sub(a,b):return tuple((x-y)%q for x,y in zip(a,b))
def sc(a,s):return tuple(x*s%q for x in a)
def mul(a,b):
    c=[0]*7
    for i,x in enumerate(a):
        for j,y in enumerate(b):c[i+j]+=x*y
    for k in range(6,3,-1):
        for j in range(4):c[k-4+j]-=c[k]
    return tuple(x%q for x in c[:4])
def power(a,k):
    b=O
    while k:
        if k&1:b=mul(b,a)
        a=mul(a,a);k//=2
    return b
def sm(xs):
    t=Z
    for x in xs:t=add(t,x)
    return t
W=[power(w,k) for k in range(5)]
assert len(set(W))==5 and power(w,5)==O and sm(W)==Z
assert [power(w,q**k) for k in range(1,5)]==[W[2],W[4],W[3],W[1]]
assert all(power(W[k],5)==O for k in range(5))
def ft(v,inv=False):
    return [sc(sm(mul(v[j],W[((-1 if inv else 1)*j*k)%5]) for j in range(5)),pow(5,-1,q) if inv else 1) for k in range(5)]
def conv(a,b):return [sm(mul(a[j],b[(i-j)%5]) for j in range(5)) for i in range(5)]
assert all(sm(W[(j*k)%5] for j in range(5))==(sc(O,5) if k==0 else Z) for k in range(5))
rng=random.Random(47)
def elt():return tuple(rng.randrange(q) for _ in range(4))
for _ in range(128):
    a,b=([elt() for _ in range(5)] for _ in range(2))
    assert ft(ft(a),True)==a
    assert ft(conv(a,b))==[mul(x,y) for x,y in zip(ft(a),ft(b))]
    assert all(power(x,q**4)==x for x in a)
I=np.eye(5,dtype=object); U=np.roll(I,1,axis=0); J=np.ones((5,5),dtype=object); L=2*I-U-U.T; B=5*I-2*L
assert np.array_equal(B@B,5*I+4*J)
lam=[sub(sc(O,2),add(W[k],W[-k%5])) for k in range(5)]
assert lam[0]==Z and all(add(sub(mul(x,x),sc(x,5)),sc(O,5))==Z for x in lam[1:])
assert power(lam[1],q)==lam[2]
roots=[pow(z,2*k+1,q) for k in range(n)]
A=[[pow(r,j,q) for j in range(n)] for r in roots]
Ai=[[pow(r,-j,q)*pow(n,-1,q)%q for r in roots] for j in range(n)]
def mv(M,v):return [sum(a*b for a,b in zip(row,v))%q for row in M]
def nt(v,inv=False):return mv(Ai if inv else A,v)
def school(a,b):
    c=[0]*n
    for i,x in enumerate(a):
        for j,y in enumerate(b):
            k=i+j;c[k%n]+=(1 if k<n else -1)*x*y
    return [x%q for x in c]
def bitrev(i):return int(f'{i:08b}'[::-1],2)
def fips_nt(a):
    a=a[:];k=0;length=128
    while length:
        for start in range(0,n,2*length):
            k+=1;t=pow(z,bitrev(k),q)
            for j in range(start,start+length):
                v=t*a[j+length]%q; a[j+length]=(a[j]-v)%q;a[j]=(a[j]+v)%q
        length//=2
    return a
for _ in range(12):
    a,b=([rng.randrange(q) for _ in range(n)] for _ in range(2));f=nt(a);g=nt(b)
    assert nt(f,True)==a
    assert fips_nt(a)==[f[bitrev(i)] for i in range(n)]
    assert nt([x*y%q for x,y in zip(f,g)],True)==school(a,b)
def qaxis(a,inv=False):
    out=[ft([a[j][i] for j in range(5)],inv) for i in range(n)]
    return [[out[i][j] for i in range(n)] for j in range(5)]
def naxis(a,inv=False):
    out=[]
    for row in a:
        lanes=[nt([v[c] for v in row],inv) for c in range(4)]
        out.append(list(zip(*lanes)))
    return out
x=[[elt() for i in range(n)] for j in range(5)]
t=qaxis(naxis(x));assert t==naxis(qaxis(x));assert naxis(qaxis(t,True),True)==x
a=[[Z]*n for _ in range(5)]; b=[[Z]*n for _ in range(5)]
sa=[(0,0,3),(1,250,7),(4,255,11),(2,17,13)];sb=[(0,1,5),(3,19,9),(4,254,17)]
for j,i,v in sa:a[j][i]=sc(O,v)
for j,i,v in sb:b[j][i]=sc(O,v)
c=[[Z]*n for _ in range(5)]
for j,i,v in sa:
    for k,l,u in sb:
        jj=(j+k)%5;ii=(i+l)%n;c[jj][ii]=add(c[jj][ii],sc(O,v*u*(1 if i+l<n else -1)))
ta=qaxis(naxis(a));tb=qaxis(naxis(b));tc=qaxis(naxis(c));assert tc==[[mul(v,u) for v,u in zip(r,s)] for r,s in zip(ta,tb)]
assert naxis(qaxis(tc,True),True)==c
for k in range(5):
    for j in range(n):assert power(ta[k][j],q)==ta[2*k%5][j]
F=np.exp(2j*np.pi*np.outer(np.arange(5),np.arange(5))/5)/np.sqrt(5)
F8=np.eye(8,dtype=complex);F8[:5,:5]=F
U8=np.eye(8,dtype=complex);U8[:5,:5]=np.asarray(U,dtype=float)
D=F8@U8@F8.conj().T;target=np.diag(np.r_[np.exp(2j*np.pi*np.arange(5)/5),[1,1,1]])
unit=float(np.linalg.norm(F8.conj().T@F8-np.eye(8)));diag=float(np.linalg.norm(D-target));assert unit<1e-12 and diag<1e-12
R=np.eye(8,dtype=complex);R[:5,:5]=0
for k in range(5):R[2*k%5,k]=1
assert np.array_equal(np.linalg.matrix_power(R,4),np.eye(8))
LC=np.asarray(L,dtype=float);lc=4*np.sin(np.pi*np.arange(5)/5)**2
spect=float(np.linalg.norm(F@LC@F.conj().T-np.diag(lc)));assert spect<1e-12
state=np.zeros(8,complex);state[1]=1;fourier=F8@state
assert np.allclose(abs(fourier[:5])**2,.2) and not np.any(fourier[5:])
F125=np.kron(np.kron(F,F),F);F128=np.eye(128,dtype=complex);F128[:125,:125]=F125
err125=float(np.linalg.norm(F128.conj().T@F128-np.eye(128)));assert err125<1e-12
ranks=[5*sum(m%5==k for m in range(-2,3))+2*sum(m%5==k for m in range(-5,6)) for k in range(5)]
assert ranks==[11,9,9,9,9]
r={'q':q,'q4':q**4,'zeta256':pow(z,256,q),'zeta512':pow(z,512,q),'inv5':pow(5,-1,q),'inv256':pow(256,-1,q),'field_element_tests':640,'quinary_roundtrips':128,'quinary_convolutions':128,'ntt_roundtrips':12,'ntt_fips_order_checks':12,'ntt_schoolbook_products':12,'tensor_dimensions':[5,256],'tensor_full_extension_roundtrip':True,'tensor_axis_commutation':True,'tensor_sparse_multiplication':True,'frobenius_descent_checks':1280,'quantum_unitarity_residual':unit,'quantum_shift_diagonalization_residual':diag,'quantum_laplacian_residual':spect,'quantum_basis_probabilities':(abs(fourier)**2).tolist(),'packed_7qubit_unitarity_residual':err125,'E47_character_ranks':ranks,'finite_field_laplacian_eigenvalues':lam}
print(json.dumps(r,indent=2))
Path(__file__).with_name('python-replay.json').write_text(json.dumps(r,indent=2)+'\n')
