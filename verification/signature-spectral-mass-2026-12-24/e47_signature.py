"""E47 · signature and spectral mass — first-principles validation. Exact integers/rationals unless marked [mp]."""
from fractions import Fraction as F
from collections import Counter
import sympy as sp, mpmath as mp, sys
n_ok=0
def ok(name,c):
    global n_ok
    print(('PASS  ' if c else 'FAIL  ')+name)
    if not c: sys.exit(1)
    n_ok+=1
# §1 carrier: E e_k = k e_{k-1}, F e_k = (4-k) e_{k+1}, h e_k = (2-k) e_k ; three copies
S=[(a,b,c) for a in range(5) for b in range(5) for c in range(5)]
def act(f,v):
    o=Counter()
    for s,x in v.items():
        for t,y in f(s): o[t]+=x*y
    return {s:x for s,x in o.items() if x}
rep=lambda s,i,k:s[:i]+(k,)+s[i+1:]
E=lambda s:[(rep(s,i,s[i]-1),s[i]) for i in range(3) if s[i]]
Fm=lambda s:[(rep(s,i,s[i]+1),4-s[i]) for i in range(3) if s[i]<4]
h=lambda s:6-sum(s)
add=lambda u,v,k=1:{s:x for s in set(u)|set(v) if (x:=u.get(s,0)+k*v.get(s,0))}
def C(v): return add({s:h(s)*(h(s)+1)*x for s,x in v.items() if h(s)*(h(s)+1)},act(Fm,act(E,v)))
shift=lambda v,c:add(C(v),v,-c)
B=[{s:1} for s in S]; spec=[0,2,6,12,20,30,42]
ok('dim H = 125',len(S)==125)
ok('[E,F] = 2h on all 125 states',all(add(act(E,act(Fm,b)),act(Fm,act(E,b)),-1)=={s:2*h(s)*x for s,x in b.items() if h(s)} for b in B))
ok('[C,E] = [C,F] = 0 on all 125 states',all(C(act(f,b))==act(f,C(b)) for b in B for f in(E,Fm)))
def prod(v,cs):
    for c in cs: v=shift(v,c)
    return v
ok('prod_c (C - c) = 0',all(not prod(b,spec) for b in B))
dims=[]
for c in spec:
    r=[x for x in spec if x!=c]; den=1
    for x in r: den*=c-x
    dims.append(F(sum(prod(b,r).get(s,0) for s,b in zip(S,B)),den))
ok('dim ker(C - c) = 1,9,25,28,27,22,13',dims==[1,9,25,28,27,22,13])
D=43545600
def Q(v):
    a=prod(v,[0,2,12,20,30,42]);b=prod(v,[0,2,6,12,20,42]); return add({s:25*x for s,x in a.items()},b,-1)
QB=[Q(b) for b in B]
ok('P = Q/D: P^2 = P',all(Q(q)=={s:D*x for s,x in q.items()} for q in QB))
ok('K P = 0',all(not prod(q,[6,30]) for q in QB))
ok('tr P = 47',sum(q.get(s,0) for s,q in zip(S,QB))==47*D)
# §2 selector, contraction
mu=sum(F(c)*d for c,d in zip(spec,dims))/125; var=sum(d*(c-mu)**2 for c,d in zip(spec,dims))/125
ok('mu = 18, sigma^2 = 144, mu -+ sigma = 6, 30',(mu,var)==(18,144))
m=[((c-6)*(c-30))**2 for c in spec]; pos=[x for x in m if x]
eps=F(2,min(pos)+max(pos))
ok('eps* = 1/99144, rho* = 15/17',eps==F(1,99144) and max(abs(1-eps*x) for x in pos)==F(15,17))
# §3 metric
p,k=sp.symbols('p kappa',positive=True); pd=2*k*p*(1-p)
g00=(sp.diff(sp.sqrt(p),p)*pd)**2-(sp.diff(sp.sqrt(1-p),p)*pd)**2
ok('g00 = kappa^2 p(1-p)(1-2p) = p"/4',sp.simplify(g00-k**2*p*(1-p)*(1-2*p))==0 and sp.simplify(g00-sp.diff(pd,p)*pd/4)==0)
def spin(j):
    N=int(2*j+1); r=[j-i for i in range(N)]
    U=sp.zeros(N); 
    for i in range(N-1): U[i,i+1]=sp.sqrt(j*(j+1)-r[i+1]*(r[i+1]+1))
    return (U+U.T)/2,(U-U.T)/(2*sp.I),sp.diag(*r)
J2=spin(sp.Integer(2))
ok('tr(J_i J_j)/5 = 2 delta_ij on V2',all(sp.simplify((J2[i]*J2[j]).trace()/5-2*(i==j))==0 for i in range(3) for j in range(3)))
import numpy as np
rng=np.random.default_rng(47); jx,jy,jz=[np.array(x.evalf().tolist(),complex) for x in J2]; I=np.eye(5)
T=[np.kron(np.kron(a,I),I)+np.kron(np.kron(I,a),I)+np.kron(np.kron(I,I),a) for a in(jx,jy,jz)]
w,V=np.linalg.eigh(sum(t@t for t in T)); w=np.round(w); z=(w-6)*(w-30); Pn=V[:,z==0]@V[:,z==0].conj().T; A=(V*z**2)@V.conj().T; eta=2*Pn-np.eye(125)
N=4000
lam=np.array([11664,12544,19600,32400,186624.])
def mk(q,sup=None):
    r=rng.normal(size=125)+1j*rng.normal(size=125)
    if sup is not None: r=Pn@r+sum(V[:,z**2==x]@(V[:,z**2==x].conj().T@r) for x in sup)
    u=Pn@r; u/=np.linalg.norm(u); v=r-Pn@r; v/=np.linalg.norm(v); return np.sqrt(1-q)*u+np.sqrt(q)*v,u
def metric(s):
    a=np.vdot(s,A@s).real; d=[-(A@s-a*s)/99144]+[1j*(t@s) for t in T]
    return np.array([[np.vdot(x,eta@y).real for y in d] for x in d]),a
gram=lambda u:np.array([[np.vdot(x@u,y@u).real for y in T] for x in T])
e1=e2=e3=0; bad=0
for n in range(N):
    q=rng.uniform(1e-6,1-1e-6) if n%2 else 10**rng.uniform(-6,-.31); sup=None if n%3 else [rng.choice(lam)]
    s,u=mk(q,sup); g,a=metric(s); y=s-Pn@s; w=(np.vdot(A@y,A@y)/q-(np.vdot(y,A@y)/q)**2).real
    e1=max(e1,abs(g[0,0]+(q*w+a*a*(1-q)*(1-2*q)/q)/99144**2)); e2=max(e2,abs(g[0,1:]).max())
    if q<.5: bad+=g[0,0]>=0
    g0=np.linalg.eigvalsh(gram(u))[0]
    if 1-q>max(.5,36/(36+g0)): bad+=not(g[0,0]<0 and np.linalg.eigvalsh(g[1:,1:])[0]>0)
ok(f'[float] g00 = -eps*^2 [ q Var_Q(A) + a^2 p(2p-1)/q ], {N} random states, 0<q<1',e1<1e-9)
ok('[float] g0k = 0',e2<1e-9)
ok('[float] p > 1/2 => g00 < 0 ; p > max(1/2, 36/(36+g0)) => (3,1)',bad==0)
bad=0; Lm=np.eye(125)-A/99144
for _ in range(60):
    s,u=mk(rng.uniform(.01,.999)); g0=np.linalg.eigvalsh(gram(u))[0]; p=np.vdot(s,Pn@s).real
    n0=max(0,int(np.floor(np.log(max(1,36/g0)*(1-p)/p)/(2*np.log(17/15))))+1)
    for n in range(n0+12):
        if n>=n0: g,_a=metric(s); bad+=not(g[0,0]<0 and np.linalg.eigvalsh(g[1:,1:])[0]>0)
        s=Lm@s; s/=np.linalg.norm(s)
ok('[float] (3,1) for every n >= n0, 60 random starts, explicit n0',bad==0)
wz,Vz=np.linalg.eigh(Pn@(T[2]@T[2])@Pn+100*(np.eye(125)-Pn)); u=Vz[:,0]; s=np.sqrt(.9)*u+np.sqrt(.1)*mk(.5)[0]*0
v=rng.normal(size=125)+0j; v-=Pn@v; v/=np.linalg.norm(v); s=np.sqrt(.9)*u+np.sqrt(.1)*v; hit=0
for n in range(60): g,_a=metric(s); hit+=np.linalg.eigvalsh(g[1:,1:])[0]>1e-12; s=Lm@s; s/=np.linalg.norm(s)
ok('[float] J_n P Psi = 0 for one axis n => never (3,1)',abs(wz[0])<1e-9 and hit==0)
# §4 flow
f=lambda p:p/(p+(1-p)*F(225,289)); x=F(47,125); tr=[x]
for _ in range(3): x=f(x); tr.append(x)
ok('47/125 -> 13583/31133 -> 3925487/7874237 -> 1134465743/2022934493',tr[1:]==[F(13583,31133),F(3925487,7874237),F(1134465743,2022934493)] and tr[2]<F(1,2)<tr[3])
# §5 spectral mass
S2=sum(d*x for d,x in zip(dims,m)); S4=sum(d*x*x for d,x in zip(dims,m))
ok('S2 = 3427200, S4 = 469418342400',(S2,S4)==(3427200,469418342400))
ok('S4/S2^2 = 145529/3641400 ; half = 145529/7282800',S4/S2**2==F(145529,3641400) and S4/S2**2/2==F(145529,7282800))
ok('18 S4/S2^2 = 145529/202300',18*S4/S2**2==F(145529,202300))
mp.mp.dps=40
def I_(n,M,d): return d**(1-n)/(n-1) if M==0 else M**(n-1)*mp.gammainc(1-n,M*d)
def LG(d):
    a=sum(int(x)*I_(3,int(M),d) for x,M in zip(dims,m))/(32*mp.pi**2); b=sum(int(x)*I_(2,int(M),d) for x,M in zip(dims,m))/(192*mp.pi**2)
    return -a/(32*mp.pi*b*b)
v=[LG(mp.mpf(10)**-e) for e in(6,8,12,16)]; lim=-18*mp.pi/125
for e,y in zip((6,8,12,16),v): print('      Lambda_UV^2 = 1e%-2d   Lambda*G = %s'%(e,mp.nstr(y,14)))
ok('[mp] Lambda*G varies with the cutoff; limit = -18 pi/125 = '+mp.nstr(lim,14),abs(v[0]-v[1])>1e-3 and abs(v[3]-lim)<1e-8)
d=mp.mpf(10)**-14; e=max(abs(I_(3,M,d)-(1/(2*d*d)-M/d+mp.mpf(M)**2/2*(mp.log(1/(M*d))+1.5-mp.euler))) for M in pos); e2=max(abs(I_(2,M,d)-(1/d-M*(mp.log(1/(M*d))+1-mp.euler))) for M in pos)
ok('[mp] heat-kernel expansions, powers and logs',e<100 and e2<1e-3)
Lg=lambda e:[e*mp.log(10)-mp.log(M) if M else 0 for M in m]
def LL(e):
    l=Lg(e); a=sum(int(x)*mp.mpf(int(M))**2*y for x,M,y in zip(dims,m,l)); b=sum(int(x)*int(M)*y for x,M,y in zip(dims,m,l)); return -18*mp.pi*a/b**2*e*mp.log(10)
g1=lambda e:-18*mp.pi/125*(1+2*mp.mpf(10)**-e/125*(int(S1_)*(e*mp.log(10)-mp.euler)-sum(int(x)*int(M)*mp.log(int(M)) for x,M in zip(dims,m) if M)))
S1_=S2
ok('[mp] first correction to -18 pi/125',all(abs(LG(mp.mpf(10)**-e)-g1(e))<mp.mpf(10)**(-2*e+17) for e in(10,12,14)))
t=-145529*mp.pi/202300
ok('[mp] L (Lambda G)|log -> -145529 pi/202300 = '+mp.nstr(t,14),abs(LL(10**12)-t)<1e-9 and abs(LL(10**6)-t)<abs(LL(10**4)-t))
print(f'\n{n_ok}/{n_ok} PASS')
