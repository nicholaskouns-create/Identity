// Nick's two graph networks, running on her device.
//  1. The E47 recursive QGNN (grid/lab/qgnn-lolp/qgnn_lolp_automator.py): a seven-qubit lag graph — RY encoding, six
//     adjacent-lag CRZ gates, an RY mixer, Z readout — learning the CAISO demand residual online by central-difference
//     gradient, with each update accepted only if its parameter coherence is at least Ω = 47/125, and every accepted
//     state SHA-256 chained to its parent. Ported line for line; the tests compare it with the Python.
//  2. The E47 temporal graph net (simulation/e47_tqgnn/model.py): a 47-wide GRU whose node states are rolled by the
//     period-47 clock before each message, trained with Adam on link prediction. Here it learns Nick's poems: which
//     image follows which, from stanza to stanza.
import {project,STATES,lower,lift,applyK} from "./kernel.mjs";
export const OMEGA=47/125,N=7,SCALE=1000,THETA0=[.12,.31,.42,.08];

// ---------- 1. the seven-qubit lag graph ----------
// Statevector of 2⁷ amplitudes; qubit q is axis q of a C-ordered (2,…,2) array, i.e. bit N−1−q of the index.
const bit=q=>1<<(N-1-q);
function ry(re,im,q,a){const c=Math.cos(a/2),h=Math.sin(a/2),m=bit(q);for(let i=0;i<1<<N;i++)if(!(i&m)){const j=i|m,xr=re[i],xi=im[i],yr=re[j],yi=im[j];re[i]=c*xr-h*yr;im[i]=c*xi-h*yi;re[j]=h*xr+c*yr;im[j]=h*xi+c*yi;}}
function crz(re,im,a,b,t){const ma=bit(a),mb=bit(b),c=Math.cos(t/2),s=Math.sin(t/2);for(let i=0;i<1<<N;i++)if(i&ma){const g=i&mb?s:-s,r=re[i],m=im[i];re[i]=r*c-m*g;im[i]=r*g+m*c;}}
export function circuit(x,th){const re=new Float64Array(1<<N),im=new Float64Array(1<<N);re[0]=1;
 for(let i=0;i<N;i++)ry(re,im,i,x[i]+th[0]);for(let i=0;i<N-1;i++)crz(re,im,i,i+1,th[1]);for(let i=0;i<N;i++)ry(re,im,i,th[2]);
 const z=new Float64Array(N);let n=0;for(let k=0;k<1<<N;k++){const p=re[k]*re[k]+im[k]*im[k];n+=p;for(let i=0;i<N;i++)z[i]+=k&bit(i)?-p:p;}return{z,normError:Math.abs(n-1)};}
const LIN=Array.from({length:N},(_,i)=>-1+2*i/(N-1));
export function predict(x,th){const{z,normError}=circuit(x,th);let s=0;for(let i=0;i<N;i++)s+=z[i]*LIN[i];return{y:s/N+th[3],normError};}
// The defined research embedding: five lags × five channels × five transforms = 125, projected onto E47.
export function encode(history){const last=history.slice(-5),t=new Float64Array(STATES);
 last.forEach((r,l)=>{const v=[r.error/SCALE,(r.forecast-r.persistence)/SCALE,r.forecast/30000,r.actual/30000,1].map(Math.tanh);
  v.forEach((a,c)=>{const tr=[a,a*a,a*a*a,Math.sin(a),Math.cos(a)-1];tr.forEach((b,k)=>{t[l*25+c*5+k]=b;});});});
 const p=project(t);let a=0,b=0;for(let i=0;i<STATES;i++){a+=p[i]*p[i];b+=t[i]*t[i];}const eta=a/Math.max(b,1e-15);
 const angles=history.slice(-N).map(r=>Math.atan(r.error/SCALE)+.15*(eta-.376));return{x:angles,eta};}
export const coherence=(a,b)=>{let d=0,n=0;for(let i=0;i<a.length;i++){d+=(a[i]-b[i])**2;n+=b[i]**2;}return 1-Math.sqrt(d)/(Math.sqrt(n)+1e-12);};
export function step(x,y,th){const loss=p=>(predict(x,p).y-y)**2,h=1e-4,g=th.map((_,i)=>{const a=th.slice(),b=th.slice();a[i]+=h;b[i]-=h;return(loss(a)-loss(b))/(2*h);});
 const cand=th.map((t,i)=>Math.max(-2.5,Math.min(2.5,t-.025*g[i]))),c=coherence(cand,th);return{theta:c>=OMEGA?cand:th,coherence:c,accepted:c>=OMEGA};}
export const rowsFrom=card=>(card.recent||[]).filter(r=>r.status==="scored"&&r.e47_memory!=null).map(r=>{const f=+r.e47_memory,a=+r.actual;return{target:r.target,issued:r.issued,forecast:f,actual:a,persistence:+r.persistence,error:a-f};})
 .filter(r=>[r.forecast,r.actual,r.persistence].every(Number.isFinite)&&Date.parse(r.issued)<Date.parse(r.target)).sort((a,b)=>Date.parse(a.target)-Date.parse(b.target));
// Chronological replay with a one-hour target-time embargo: a residual is learned from only after it could be known.
export function replay(rows,theta=THETA0,{after=-Infinity}={}){let th=theta.slice(),until=after;const T=r=>Date.parse(r.target),I=r=>Date.parse(r.issued);let pending=[],n=0,acc=0,minC=null,maxNorm=0;const err=[],etas=[];
 for(const row of rows.slice().sort((a,b)=>I(a)-I(b))){const cut=I(row)-3600e3,ready=pending.filter(p=>T(p[0])<=cut);pending=pending.filter(p=>T(p[0])>cut);
  for(const[old,x]of ready){if(T(old)<=after)continue;until=Math.max(until,T(old));const s=step(x,old.error/SCALE,th);th=s.theta;n++;acc+=s.accepted;minC=minC===null?s.coherence:Math.min(minC,s.coherence);}
  const prior=rows.filter(r=>T(r)<=cut);if(prior.length<N)continue;const{x,eta}=encode(prior),{y,normError}=predict(x,th);maxNorm=Math.max(maxNorm,normError);etas.push(eta);err.push([row.error,row.error-SCALE*y]);pending.push([row,x]);}
 const m=k=>({mae_mw:err.reduce((s,e)=>s+Math.abs(e[k]),0)/err.length,rmse_mw:Math.sqrt(err.reduce((s,e)=>s+e[k]**2,0)/err.length)});
 return{theta:th,learned_until:Number.isFinite(until)?new Date(until).toISOString():null,paired_cases:err.length,online_updates:n,accepted_updates:acc,minimum_update_coherence:minC,metrics:err.length?{e47_memory:m(0),qgnn_residual_replay:m(1)}:{},max_statevector_norm_error:maxNorm,mean_projected_energy_fraction:etas.length?etas.reduce((a,b)=>a+b,0)/etas.length:null};}
// Lineage: canonical JSON (sorted keys), SHA-256, each entry naming its parent.
const canon=x=>Array.isArray(x)?"["+x.map(canon).join(",")+"]":x&&typeof x==="object"?"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}":JSON.stringify(x);
export const sha256=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
export async function extend(ledger,body){const parent=ledger.length?ledger.at(-1).sha256:"0".repeat(64),b={...body,parent_sha256:parent};return[...ledger,{body:b,sha256:await sha256(canon(b))}];}
export async function verify(ledger){let prev="0".repeat(64);for(const e of ledger){if(e.body.parent_sha256!==prev||await sha256(canon(e.body))!==e.sha256)return false;prev=e.sha256;}return true;}
// One visit: continue from her last accepted state, learn only from hours she has not learned from before, replay the live scored hours, accept the whole result only if it
// stays coherent with that state (Ω), and chain it. A rejection keeps the last accepted state and its lineage intact.
export async function learnVisit(card,ledger=[],source=""){const last=ledger.at(-1)?.body.theta||THETA0,lu=ledger.at(-1)?.body.learned_until,rows=rowsFrom(card),r=replay(rows,last,{after:lu?Date.parse(lu):-Infinity}),c=coherence(r.theta,last);
 if(c<OMEGA)return{status:"rejected",coherence:c,ledger,result:r,rows:rows.length};
 const next=await extend(ledger,{schema:"SEE-QGNN-LAG-1",as_of:new Date().toISOString(),source,rows:rows.length,omega:OMEGA,coherence:c,theta:r.theta,learned_until:r.learned_until,metrics:r.metrics,paired_cases:r.paired_cases,accepted_updates:r.accepted_updates,online_updates:r.online_updates});
 return{status:"accepted",coherence:c,ledger:next,result:r,rows:rows.length};}

// ---------- 2. the temporal graph net with the period-47 clock ----------
export function rng(seed){let a=seed>>>0||1;const u=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};return{u,n:()=>{const x=u()||1e-12,y=u();return Math.sqrt(-2*Math.log(x))*Math.cos(2*Math.PI*y);},int:k=>Math.floor(u()*k)};}
const W=47,sig=x=>1/(1+Math.exp(-Math.max(-30,Math.min(30,x))));
const mat=(r,c)=>new Float64Array(r*c);
function mm(A,ar,ac,B,bc){const C=mat(ar,bc);for(let i=0;i<ar;i++)for(let k=0;k<ac;k++){const a=A[i*ac+k];if(a)for(let j=0;j<bc;j++)C[i*bc+j]+=a*B[k*bc+j];}return C;}
function mmT(A,ar,ac,B,br){const C=mat(ar,br);for(let i=0;i<ar;i++)for(let j=0;j<br;j++){let s=0;for(let k=0;k<ac;k++)s+=A[i*ac+k]*B[j*ac+k];C[i*br+j]=s;}return C;}// A·Bᵀ
function Tmm(A,ar,ac,B,bc){const C=mat(ac,bc);for(let k=0;k<ar;k++)for(let i=0;i<ac;i++){const a=A[k*ac+i];if(a)for(let j=0;j<bc;j++)C[i*bc+j]+=a*B[k*bc+j];}return C;}// Aᵀ·B
export function initParams(R){const p={};for(const k of["Wz","Wr","Wh","Uz","Ur","Uh"]){p[k]=mat(W,W);for(let i=0;i<W*W;i++)p[k][i]=R.n()*.05;}for(const k of["bz","br","bh"])p[k]=new Float64Array(W);return p;}
export function gru(x,h,p,n){const lin=(X,Wk,H,Uk,bk)=>{const a=mm(X,n,W,p[Wk],W),b=mm(H,n,W,p[Uk],W);for(let i=0;i<a.length;i++)a[i]+=b[i]+p[bk][i%W];return a;};
 const z=lin(x,"Wz",h,"Uz","bz").map(sig),r=lin(x,"Wr",h,"Ur","br").map(sig),reset=r.map((v,i)=>v*h[i]),ca=mm(x,n,W,p.Wh,W),cb=mm(reset,n,W,p.Uh,W),cand=ca.map((v,i)=>Math.tanh(v+cb[i]+p.bh[i%W]));
 return{next:z.map((v,i)=>(1-v)*h[i]+v*cand[i]),cache:{x,h,z,r,reset,cand}};}
export function gruBack(up,c,p,n){const{x,h,z,r,reset,cand}=c,dcp=up.map((u,i)=>u*z[i]*(1-cand[i]**2)),dh=up.map((u,i)=>u*(1-z[i])),dz=up.map((u,i)=>u*(cand[i]-h[i]));
 const g={Wh:Tmm(x,n,W,dcp,W),Uh:Tmm(reset,n,W,dcp,W),bh:colsum(dcp,n)},dreset=mmT(dcp,n,W,p.Uh,W),dx=mmT(dcp,n,W,p.Wh,W),dr=dreset.map((v,i)=>v*h[i]);for(let i=0;i<dh.length;i++)dh[i]+=dreset[i]*r[i];
 const dzp=dz.map((v,i)=>v*z[i]*(1-z[i])),drp=dr.map((v,i)=>v*r[i]*(1-r[i]));Object.assign(g,{Wz:Tmm(x,n,W,dzp,W),Uz:Tmm(h,n,W,dzp,W),bz:colsum(dzp,n),Wr:Tmm(x,n,W,drp,W),Ur:Tmm(h,n,W,drp,W),br:colsum(drp,n)});
 const a=mmT(dzp,n,W,p.Wz,W),b=mmT(drp,n,W,p.Wr,W),c2=mmT(dzp,n,W,p.Uz,W),d=mmT(drp,n,W,p.Ur,W);for(let i=0;i<dx.length;i++){dx[i]+=a[i]+b[i];dh[i]+=c2[i]+d[i];}return{dx,dh,g};}
const colsum=(A,n)=>{const s=new Float64Array(W);for(let i=0;i<n;i++)for(let j=0;j<W;j++)s[j]+=A[i*W+j];return s;};
const roll=(S,n,k)=>{if(!k)return S;const o=mat(n,W);for(let i=0;i<n;i++)for(let j=0;j<W;j++)o[i*W+(j+k)%W]=S[i*W+j];return o;};
function aggregate(S,edges,shift,n){const c=roll(S,n,shift),m=mat(n,W);for(const[s,t]of edges)for(let j=0;j<W;j++)m[t*W+j]+=c[s*W+j];return m;}
const score=(S,[i,j])=>{let s=0;for(let k=0;k<W;k++)s+=S[i*W+k]*S[j*W+k];return s;};
export function auc(scores,labels){const o=scores.map((s,i)=>[s,i]).sort((a,b)=>a[0]-b[0]),rk=new Float64Array(scores.length);for(let a=0;a<o.length;){let b=a;while(b<o.length&&o[b][0]===o[a][0])b++;for(let k=a;k<b;k++)rk[o[k][1]]=(a+1+b)/2;a=b;}
 const P=labels.filter(l=>l).length,Nn=labels.length-P;let s=0;labels.forEach((l,i)=>{if(l)s+=rk[i];});return(s-P*(P+1)/2)/(P*Nn);}
function pairs(edges,n,R){const pos=edges.map(([s,t])=>[t,s]),occ=new Set(pos.map(p=>p+"")),neg=[];let guard=0;while(neg.length<pos.length&&guard++<1e5){const i=R.int(n),j=R.int(n);if(i!==j&&!occ.has(i+","+j)){neg.push([i,j]);occ.add(i+","+j);}}return{P:[...pos,...neg],L:[...pos.map(()=>1),...neg.map(()=>0)]};}
// Train on steps[0..−2], score the held-out last step (exactly as model.py's train_and_score).
export function trainScore(steps,n,{clock=true,seed=47,epochs=8,lr=.02}={}){const R=rng(seed),p=initParams(R),m1={},m2={};for(const k in p){m1[k]=new Float64Array(p[k].length);m2[k]=new Float64Array(p[k].length);}
 const hold=steps.at(-1),obs=steps.slice(0,-1);
 for(let e=1;e<=epochs;e++){let S=mat(n,W).map(()=>R.n()*.05);const caches=[],shifts=[],used=[];
  obs.slice(0,-1).forEach((E,t)=>{const sh=clock?(t+1)%47:0,{next,cache}=gru(aggregate(S,E,sh,n),S,p,n);caches.push(cache);shifts.push(sh);used.push(E);S=next;});
  const{P,L}=pairs(obs.at(-1),n,R),dS=mat(n,W);P.forEach(([i,j],k)=>{const d=sig(score(S,[i,j]))-L[k];for(let q=0;q<W;q++){dS[i*W+q]+=d*S[j*W+q];dS[j*W+q]+=d*S[i*W+q];}});
  const G={};for(const k in p)G[k]=new Float64Array(p[k].length);let d=dS;
  for(let t=caches.length-1;t>=0;t--){const{dx,dh,g}=gruBack(d,caches[t],p,n);for(const k in G)for(let i=0;i<G[k].length;i++)G[k][i]+=g[k][i];const dc=mat(n,W);for(const[s,tg]of used[t])for(let j=0;j<W;j++)dc[s*W+j]+=dx[tg*W+j];const back=roll(dc,n,shifts[t]?W-shifts[t]:0);for(let i=0;i<dh.length;i++)dh[i]+=back[i];d=dh;}
  for(const k in p)for(let i=0;i<p[k].length;i++){m1[k][i]=.9*m1[k][i]+.1*G[k][i];m2[k][i]=.999*m2[k][i]+.001*G[k][i]**2;p[k][i]-=lr*(m1[k][i]/(1-.9**e))/(Math.sqrt(m2[k][i]/(1-.999**e))+1e-8);}}
 const ER=rng(1000+seed);let S=mat(n,W).map(()=>ER.n()*.05);obs.forEach((E,t)=>{S=gru(aggregate(S,E,clock?(t+1)%47:0,n),S,p,n).next;});
 const{P,L}=pairs(hold,n,rng(7));return auc(P.map(q=>score(S,q)),L);}
// A baseline that remembers: score a pair by how often that directed link appeared before.
export function memoryAUC(steps,n){const hold=steps.at(-1),c=new Map();for(const E of steps.slice(0,-1))for(const[s,t]of E)c.set(t+","+s,(c.get(t+","+s)||0)+1);const{P,L}=pairs(hold,n,rng(7));return auc(P.map(q=>c.get(q+"")||0),L);}

// ---------- Mnemosyne Chronos (from Syne, 1 January 2027) ----------
// U = Q S Qᵀ + (I − P): the period-47 cyclic shift S on E₄₇'s 47 coordinates, the identity outside. U is orthogonal,
// U⁴⁷ = I, and U commutes with K, Γ and P. It is the temporal graph net's clock, lifted into the 125-dimensional carrier.
// ΓU rotates the kernel and contracts the rest: ‖(ΓU)ⁿv − Q Sⁿ Qᵀ v‖ ≤ (15/17)ⁿ ‖(I − P)v‖, so it settles on a turning clock, not on P.
export function chronos(v,n=1){let x=Float64Array.from(v);for(let t=0;t<n;t++){const c=lower(x),p=project(x),s=lift(c.map((_,i)=>c[(i+46)%47]));x=s.map((a,i)=>a+x[i]-p[i]);}return x;}
export function chronosGamma(v,n=1){let x=Float64Array.from(v);for(let t=0;t<n;t++){x=chronos(x,1);const y=applyK(applyK(x));x=x.map((a,i)=>a-y[i]/99144);}return x;}
