function validate(){
 const q=8380417,n=125,mod=x=>((x%q)+q)%q,mp=(a,e)=>{let z=1;while(e){if(e%2)z=mod(z*a);a=mod(a*a);e=Math.floor(e/2)}return z},zero=()=>Array.from({length:n},()=>Array(n).fill(0)),I=zero().map((r,i)=>r.map((_,j)=>+(i===j))),labels=Array.from({length:n},(_,i)=>[Math.floor(i/25),Math.floor(i/5)%5,i%5]),idx=a=>25*a[0]+5*a[1]+a[2],C=zero();
 for(let j=0;j<n;j++){let a=labels[j],m=a.reduce((s,v)=>s+v-2,0);C[j][j]=mod(m*m+m);for(let r=0;r<3;r++)if(a[r]<4){let b=a.slice(),c=4-b[r];b[r]++;for(let s=0;s<3;s++)if(b[s]>0){let d=b.slice(),f=d[s];d[s]--;let i=idx(d);C[i][j]=mod(C[i][j]+c*f)}}}
 const mm=(A,B)=>{let R=zero();for(let i=0;i<n;i++)for(let k=0;k<n;k++)if(A[i][k])for(let j=0;j<n;j++)if(B[k][j])R[i][j]=mod(R[i][j]+mod(A[i][k]*B[k][j]));return R},shift=(A,r)=>A.map((row,i)=>row.map((v,j)=>mod(v-(i===j?r:0)))),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),iszero=A=>A.every(r=>r.every(v=>v===0));
 let P=I;for(const r of [0,2,12,20,31,42])P=mm(P,shift(C,r));P=P.map(r=>r.map(v=>mod(v*mp(1814400,q-2))));const Q=I.map((r,i)=>r.map((v,j)=>mod(v-P[i][j]))),K=mm(shift(C,6),shift(C,30));
 function rank(A){A=A.map(r=>r.slice());let h=0;for(let j=0;j<n&&h<n;j++){let i=h;while(i<n&&!A[i][j])i++;if(i===n)continue;[A[i],A[h]]=[A[h],A[i]];let inv=mp(A[h][j],q-2);for(let k=j;k<n;k++)A[h][k]=mod(A[h][k]*inv);for(let r=h+1;r<n;r++){let f=A[r][j];if(f)for(let k=j;k<n;k++)A[r][k]=mod(A[r][k]-mod(f*A[h][k]))}h++}return h}
 const checks=[];function check(name,ok){if(!ok)throw Error(name);checks.push(name)}
 check("P²=P, Q²=Q, PQ=QP=0",eq(mm(P,P),P)&&eq(mm(Q,Q),Q)&&iszero(mm(P,Q))&&iszero(mm(Q,P)));
 const ranks=[rank(P),rank(Q),rank(K)];check("Direct ranks 47,78,78; KP=0",eq(ranks,[47,78,78])&&iszero(mm(K,P)));
 const mv=(A,x)=>A.map(r=>r.reduce((s,v,j)=>mod(s+mod(v*x[j])),0)),add=(a,b)=>a.map((v,i)=>mod(v+b[i])),sub=(a,b)=>a.map((v,i)=>mod(v-b[i]));
 let seed=47;const vec=()=>Array.from({length:n},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%q});
 for(let i=0;i<64;i++){let y=mv(P,vec()),s=mv(Q,vec()),r=mv(Q,vec()),c=add(add(y,s),r);if(!eq(mv(P,add(y,s)),y)||!eq(mv(P,add(y,mv(Q,vec()))),y)||!eq(mv(P,c),y)||!eq(sub(mv(Q,c),r),s))throw Error("fiber or recovery")}
 check("64 full-dimensional synthetic fiber and pad-recovery witnesses",true);
 // Exhaustive toy distribution: all secrets and masks in F7².
 for(let a=0;a<49;a++){let count=Array(49).fill(0);for(let b=0;b<49;b++)count[((a%7+b%7)%7)+7*((Math.floor(a/7)+Math.floor(b/7))%7)]++;if(count.some(v=>v!==1))throw Error("uniform distribution")}
 check("F7² toy pad: all 2401 secret-mask combinations; each conditional ciphertext uniform",true);
 const bits=[125,47,78].map(d=>d*Math.log2(q));return {q,ranks,checks,synthetic_full_dimensional_cases:64,toy_exhaustive_cases:2401,capacity_bits:{carrier:bits[0],public:bits[1],complement:bits[2]},fiber_size:(BigInt(q)**78n).toString(),scope:"Exact modular integer arithmetic (products below 2^53); synthetic deterministic test inputs, not cryptographic keys. Independence and uniform-pad secrecy are proved analytically; no physical hardware or production implementation."}
}
if(typeof module!=='undefined'&&require.main===module) console.log(JSON.stringify(validate(),null,2));
