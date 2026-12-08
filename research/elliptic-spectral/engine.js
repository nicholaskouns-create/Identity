function engine(){
const mod=(x,p=7)=>((x%p)+p)%p, eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), inv=x=>{for(let y=1;y<7;y++)if(mod(x*y)===1)return y;throw Error("noninvertible")};
function add(P,Q){if(P===null)return Q;if(Q===null)return P;const [x,y]=P,[X,Y]=Q;if(x===X&&mod(y+Y)===0)return null;const s=mod(eq(P,Q)?(3*x*x+1)*inv(2*y):(Y-y)*inv(X-x));const z=mod(s*s-x-X);return [z,mod(s*(x-z)-y)]}
const points=[null];for(let i=1;i<5;i++)points.push(add(points[i-1],[0,1]));
const all=[null];for(let x=0;x<7;x++)for(let y=0;y<7;y++)if(mod(y*y-x*x*x-x-1)===0)all.push([x,y]);
const checks=[];function check(name,ok){if(!ok)throw Error(name);checks.push(name)}
check("Nonsingular curve; complete order-five group",mod(31)!==0&&all.length===5&&points.every(p=>all.some(q=>eq(p,q)))&&add(points[4],points[1])===null);
let sum=true,assoc=true;for(let i=0;i<5;i++)for(let j=0;j<5;j++){sum&&=eq(add(points[i],points[j]),points[(i+j)%5]);for(let k=0;k<5;k++)assoc&&=eq(add(add(points[i],points[j]),points[k]),add(points[i],add(points[j],points[k])))}
check("25 group sums",sum);check("125 associativity triples",assoc);
const zero=n=>Array.from({length:n},()=>Array(n).fill(0n)),eye=n=>{const A=zero(n);for(let i=0;i<n;i++)A[i][i]=1n;return A},mul=(A,B)=>{const n=A.length,R=zero(n);for(let i=0;i<n;i++)for(let k=0;k<n;k++)if(A[i][k]!==0n)for(let j=0;j<n;j++)if(B[k][j]!==0n)R[i][j]+=A[i][k]*B[k][j];return R},shift=(A,r)=>A.map((row,i)=>row.map((v,j)=>v-(i===j?BigInt(r):0n))),same=(A,B)=>A.every((row,i)=>row.every((v,j)=>v===B[i][j])),iszero=A=>A.every(row=>row.every(v=>v===0n));
const U=zero(5);for(let j=0;j<5;j++)U[(j+1)%5][j]=1n;
let U5=eye(5);for(let i=0;i<5;i++)U5=mul(U5,U);check("U⁵=I",same(U5,eye(5)));
const L=eye(5).map((row,i)=>row.map((v,j)=>2n*v-U[i][j]-U[j][i])),J=zero(5).map(row=>row.map(()=>1n)),B=L.map((row,i)=>row.map((v,j)=>(i===j?5n:0n)-2n*v));
check("J²=5J; LJ=0",same(mul(J,J),J.map(row=>row.map(v=>5n*v)))&&iszero(mul(L,J)));
const L2=mul(L,L);check("L(L²−5L+5I)=0",iszero(mul(L,L2.map((row,i)=>row.map((v,j)=>v-5n*L[i][j]+(i===j?5n:0n))))));
check("B²=5I+4J",same(mul(B,B),J.map((row,i)=>row.map((v,j)=>4n*v+(i===j?5n:0n)))));
const labels=Array.from({length:125},(_,i)=>[Math.floor(i/25),Math.floor(i/5)%5,i%5]),index=a=>25*a[0]+5*a[1]+a[2],weight=labels.map(a=>a.reduce((s,v)=>s+v-2,0));
const C=zero(125);
for(let j=0;j<125;j++){const a=labels[j],m=weight[j];C[j][j]+=BigInt(m*m+m);for(let r=0;r<3;r++)if(a[r]<4){const b=a.slice(),c=4-b[r];b[r]++;for(let s=0;s<3;s++)if(b[s]>0){const d=b.slice(),f=d[s];d[s]--;C[index(d)][j]+=BigInt(c*f)}}}
let T=eye(125),ann=eye(125);for(const r of [0,2,12,20,31,42])T=mul(T,shift(C,r));for(const r of [0,2,6,12,20,30,42])ann=mul(ann,shift(C,r));
const D=1814400n, K=mul(shift(C,6),shift(C,30));check("Casimir annihilator",iszero(ann));check("Exact projector numerator T²=DT",same(mul(T,T),T.map(row=>row.map(v=>D*v))));check("K T=0",iszero(mul(K,T)));
const ranks=Array(5).fill(0n);for(let i=0;i<125;i++)ranks[mod(weight[i],5)]+=T[i][i];
check("Trace=47D; character ranks 11,9,9,9,9",ranks.every((v,i)=>v===D*BigInt(i===0?11:9)));
check("Diagonal elliptic translation commutes",T.every((row,i)=>row.every((v,j)=>v===0n||mod(weight[i]-weight[j],5)===0)));
const bin=[1,4,6,4,1],scale=labels.map(a=>1/Math.sqrt(a.reduce((x,y)=>x*bin[y],1))),P=T.map((row,i)=>row.map((v,j)=>Number(v)/Number(D)*scale[i]/scale[j]));
let sym=0;for(let i=0;i<125;i++)for(let j=0;j<125;j++)sym=Math.max(sym,Math.abs(P[i][j]-P[j][i]));check("Orthonormal projector symmetric (numeric)",sym<1e-12);
const A=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>i<5&&j<5?Number(B[i][j])/5:0)),S=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>i<5&&j<5?Math.sqrt(4/5)*((i===j?1:0)-.2):(i===j?1:0)));
const W=Array.from({length:16},(_,i)=>Array.from({length:16},(_,j)=>i<8&&j<8?A[i][j]:i<8?-S[i][j-8]:j<8?S[i-8][j]:A[i-8][j-8]));
let unit=0;for(let i=0;i<16;i++)for(let j=0;j<16;j++){let v=0;for(let k=0;k<16;k++)v+=W[k][i]*W[k][j];unit+=(v-(i===j?1:0))**2}unit=Math.sqrt(unit);check("4-qubit dilation unitary (numeric)",unit<1e-12);
const norm2=v=>v.reduce((s,x)=>s+x*x,0);
function simulate(label,steps){let v=Array(16).fill(0);v[label]=1;for(let s=0;s<steps;s++){v=W.map(row=>row.reduce((a,x,i)=>a+x*v[i],0));v.fill(0,8)}const prob=norm2(v);return {amplitudes:v.slice(0,8),prob,error:Math.sqrt(norm2(v.slice(0,5).map(x=>x-.2))),theory:Math.sqrt(.8)*5**(-steps/2),expectedProbability:.2+.8*5**(-steps)}}
function project(label){const x=Array(128).fill(0);x[label]=1;const y=P.map(row=>row.reduce((s,v,j)=>s+v*x[j],0));return {prob:norm2(y),amplitudes:y.concat([0,0,0])}}
function groupOrigin(){const x=Array(125).fill(1/Math.sqrt(125));const y=P.map(row=>row.reduce((s,v,j)=>s+v*x[j],0));return norm2(y)}
check("Seven-qubit group-origin projection probability",Math.abs(groupOrigin()-3/175)<1e-12);
check("20-step postselection witness",Math.abs(simulate(1,20).prob-(.2+.8*5**(-20)))<1e-12&&Math.abs(simulate(1,20).error-Math.sqrt(.8)*5**(-10))<1e-12);
return {points,add,checks,ranks:ranks.map(x=>Number(x/D)),P,T,simulate,project,groupOrigin,unit}
}
