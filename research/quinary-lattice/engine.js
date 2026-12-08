function laboratory(){
 const q=8380417,n=256,zeta=1753,mod=x=>((x%q)+q)%q,mp=(a,e)=>{let b=1;while(e>0){if(e%2)b=mod(b*a);a=mod(a*a);e=Math.floor(e/2)}return b},Z=[0,0,0,0],O=[1,0,0,0],w=[0,1,0,0],sc=(a,b)=>a.map(x=>mod(x*b)),add=(a,b)=>a.map((x,i)=>mod(x+b[i])),sub=(a,b)=>a.map((x,i)=>mod(x-b[i])),eq=(a,b)=>a.every((v,i)=>v===b[i]),mul=(a,b)=>{let c=Array(7).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)c[i+j]=mod(c[i+j]+a[i]*b[j]);for(let k=6;k>=4;k--)for(let j=0;j<4;j++)c[k-4+j]=mod(c[k-4+j]-c[k]);return c.slice(0,4)},pow=(a,e)=>{let b=O;e=BigInt(e);while(e){if(e&1n)b=mul(b,a);a=mul(a,a);e>>=1n}return b},W=Array.from({length:5},(_,i)=>pow(w,i)),sum=xs=>xs.reduce(add,Z),inv5=mp(5,q-2),inv256=mp(256,q-2);
 const ft=(v,inv=false)=>Array.from({length:5},(_,k)=>sc(sum(v.map((x,j)=>mul(x,W[(5+((inv?-1:1)*j*k)%5)%5]))),inv?inv5:1));
 const conv=(a,b)=>Array.from({length:5},(_,k)=>sum(a.map((v,j)=>mul(v,b[(k-j+5)%5]))));
 const bitrev=i=>{let r=0;for(let j=0;j<8;j++){r=r*2+(i&1);i>>=1}return r};
 function ntt(v,inv=false){let a=v.slice(),k=0;if(!inv){for(let len=128;len;len>>=1)for(let start=0;start<n;start+=2*len){let t=mp(zeta,bitrev(++k));for(let j=start;j<start+len;j++){let u=a[j],b=mod(t*a[j+len]);a[j]=mod(u+b);a[j+len]=mod(u-b)}}}else{let half=mp(2,q-2);k=255;for(let len=1;len<n;len*=2)for(let start=n-2*len;start>=0;start-=2*len){let t=mp(mp(zeta,bitrev(k--)),q-2);for(let j=start;j<start+len;j++){let u=a[j],b=a[j+len];a[j]=mod(mod(u+b)*half);a[j+len]=mod(mod(mod(u-b)*half)*t)}}}return a}
 const qaxis=(a,inv=false)=>{let b=Array.from({length:5},()=>Array(n));for(let i=0;i<n;i++){let f=ft(a.map(r=>r[i]),inv);for(let j=0;j<5;j++)b[j][i]=f[j]}return b};
 const naxis=(a,inv=false)=>a.map(row=>{let lanes=Array.from({length:4},(_,j)=>ntt(row.map(v=>v[j]),inv));return Array.from({length:n},(_,i)=>lanes.map(l=>l[i]))});
 const tensor=(a,inv=false)=>qaxis(naxis(a,inv),inv),blank=()=>Array.from({length:5},()=>Array.from({length:n},()=>Z.slice())),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const sparse=terms=>{let a=blank();for(const [j,i,v] of terms)a[j][i]=add(a[j][i],sc(O,mod(v)));return a};
 const prod=(a,b)=>{let c=blank();for(const [j,i,v] of a)for(const [k,l,u] of b){let r=(j+k)%5,s=(i+l)%n;c[r][s]=add(c[r][s],sc(O,mod(mod(v*u)*(i+l<n?1:-1))))}return c};
 const checks=[];function check(label,yes){if(!yes)throw Error(label);checks.push(label)}
 check("Prime modulus (trial division)",(()=>{for(let i=2;i*i<=q;i++)if(q%i===0)return false;return true})());
 check("Minimal extension degree 4",same([1,2,3,4].map(k=>{let r=1;for(let i=0;i<k;i++)r=r*(q%5)%5;return r}),[2,4,3,1]));
 check("Primitive fifth root and cyclotomic relation",eq(pow(w,5),O)&&new Set(W.map(JSON.stringify)).size===5&&eq(sum(W),Z));
 check("Primitive 512th root",mp(zeta,256)===q-1&&mp(zeta,512)===1);
 check("Frobenius orbit",same([1,2,3,4].map(k=>pow(w,BigInt(q)**BigInt(k))),[W[2],W[4],W[3],W[1]]));
 check("Fourier orthogonality",W.every((v,k)=>eq(sum(W.map((_,j)=>W[(j*k)%5])),k===0?sc(O,5):Z)));
 let seed=47;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%q},elt=()=>Array.from({length:4},rnd);
 for(let i=0;i<32;i++){let a=Array.from({length:5},elt),b=Array.from({length:5},elt);if(!same(ft(ft(a),true),a)||!same(ft(conv(a,b)),ft(a).map((v,j)=>mul(v,ft(b)[j]))))throw Error("Quinary transform witness")}
 check("32 dense extension Fourier round trips and convolution witnesses",true);
 let a=Array.from({length:n},rnd),b=Array.from({length:n},rnd),f=ntt(a),g=ntt(b),school=Array(n).fill(0);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)school[(i+j)%n]=mod(school[(i+j)%n]+mod(a[i]*b[j])*(i+j<n?1:-1));
 check("FIPS-order NTT round trip",same(ntt(f,true),a));
 check("FIPS-order NTT versus direct evaluation",f.every((v,k)=>{let t=mp(zeta,2*bitrev(k)+1),s=0,p=1;for(let x of a){s=mod(s+mod(x*p));p=mod(p*t)}return s===v}));
 check("Negacyclic NTT multiplication equals schoolbook",same(ntt(f.map((v,i)=>mod(v*g[i])),true),school));
 const lambda=W.map((v,k)=>sub(sc(O,2),add(v,W[(5-k)%5])));
 check("Laplacian eigenvalue polynomial and quadratic descent",eq(lambda[0],Z)&&lambda.slice(1).every(v=>eq(add(sub(mul(v,v),sc(v,5)),sc(O,5)),Z))&&eq(pow(lambda[1],q),lambda[2]));
 let x=Array.from({length:5},()=>Array.from({length:n},elt)),t=tensor(x);
 check("Dense 1280-coordinate extension round trip",same(tensor(t,true),x));
 check("Tensor axis commutation",same(t,naxis(qaxis(x))));
 const sa=[[0,0,3],[1,250,7],[4,255,11],[2,17,13]],sb=[[0,1,5],[3,19,9],[4,254,17]],ta=tensor(sparse(sa)),tb=tensor(sparse(sb)),tc=tensor(prod(sa,sb));
 check("Tensor product equals pointwise multiplication",same(tc,ta.map((r,k)=>r.map((v,i)=>mul(v,tb[k][i]))))&&same(tensor(tc,true),prod(sa,sb)));
 check("1280 Frobenius descent relations",ta.every((r,k)=>r.every((v,i)=>eq(pow(v,q),ta[2*k%5][i]))));
 // Exact modular Casimir selector in the rescaled spin-weight basis.
 const labels=Array.from({length:125},(_,i)=>[Math.floor(i/25),Math.floor(i/5)%5,i%5]),idx=a=>25*a[0]+5*a[1]+a[2],weights=labels.map(a=>a.reduce((s,v)=>s+v-2,0)),zero=()=>Array.from({length:125},()=>Array(125).fill(0)),eye=()=>zero().map((r,i)=>r.map((_,j)=>i===j?1:0)),C=zero();
 for(let j=0;j<125;j++){let a=labels[j],m=weights[j];C[j][j]=mod(m*m+m);for(let r=0;r<3;r++)if(a[r]<4){let b=a.slice(),c=4-b[r];b[r]++;for(let s=0;s<3;s++)if(b[s]>0){let d=b.slice(),f=d[s];d[s]--;let i=idx(d);C[i][j]=mod(C[i][j]+c*f)}}}
 const mm=(A,B)=>{let R=zero();for(let i=0;i<125;i++)for(let k=0;k<125;k++)if(A[i][k])for(let j=0;j<125;j++)if(B[k][j])R[i][j]=mod(R[i][j]+mod(A[i][k]*B[k][j]));return R},shift=(A,r)=>A.map((row,i)=>row.map((v,j)=>mod(v-(i===j?r:0))));
 let P=eye(),ann=eye();for(let r of [0,2,12,20,31,42])P=mm(P,shift(C,r));for(let r of [0,2,6,12,20,30,42])ann=mm(ann,shift(C,r));P=P.map(r=>r.map(v=>mod(v*mp(1814400,q-2))));
 check("Modular Casimir annihilator and projector idempotence",ann.every(r=>r.every(v=>v===0))&&same(mm(P,P),P));
 check("Modular Casimir kernel inclusion",mm(mm(shift(C,6),shift(C,30)),P).every(r=>r.every(v=>v===0)));
 const ranks=Array(5).fill(0);for(let i=0;i<125;i++)ranks[(weights[i]%5+5)%5]=mod(ranks[(weights[i]%5+5)%5]+P[i][i]);
 check("Modular trace ranks 11,9,9,9,9 and character commutation",same(ranks,[11,9,9,9,9])&&P.every((r,i)=>r.every((v,j)=>v===0||(weights[i]-weights[j])%5===0)));
 // Verify rank K directly by modular elimination, distinct from trace.
 function rank(A){A=A.map(r=>r.slice());let h=0;for(let j=0;j<125&&h<125;j++){let i=h;while(i<125&&!A[i][j])i++;if(i===125)continue;[A[h],A[i]]=[A[i],A[h]];let inv=mp(A[h][j],q-2);for(let k=j;k<125;k++)A[h][k]=mod(A[h][k]*inv);for(let r=h+1;r<125;r++)if(A[r][j]){let f=A[r][j];for(let k=j;k<125;k++)A[r][k]=mod(A[r][k]-mod(f*A[h][k]))}h++}return h}
 check("Direct modular ranks rank(P)=47 and rank(K)=78",rank(P)===47&&rank(mm(shift(C,6),shift(C,30)))===78);
 const qstate=j=>Array.from({length:8},(_,k)=>k<5?[Math.cos(2*Math.PI*j*k/5)/Math.sqrt(5),Math.sin(2*Math.PI*j*k/5)/Math.sqrt(5)]:[0,0]);
 let unit=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++){let re=0,im=0;for(let k=0;k<5;k++){let a=qstate(i)[k],b=qstate(j)[k];re+=a[0]*b[0]+a[1]*b[1];im+=a[0]*b[1]-a[1]*b[0]}unit+=(re-(i===j?1:0))**2+im**2}unit=Math.sqrt(unit);
 check("Three-qubit padded QFT unitarity",unit<1e-12&&[0,1,2,3,4].every(j=>qstate(j).slice(5).every(v=>eq(v,[0,0]))));
 return {q,n,zeta,W,lambda,inv5,inv256,ft,ntt,tensor,sparse,prod,qstate,pow,mod,add,mul,checks,ranks,unit,ta,P};
}
if(typeof module!=='undefined')module.exports=laboratory;
