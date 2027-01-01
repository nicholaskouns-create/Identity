// The 125-state carrier and its 47-dimensional kernel, built from spin-2 operators at start-up.
// Nothing is stored: 6, 30 and 47 are computed here from the mean and spread of the Casimir itself.
const N=125,LEVELS=[0,2,6,12,20,30,42];
const C=new Float64Array(N*N);
{ // J+ on |m1,m2,m3>, m = 2-digit; C = J-J+ + Jz^2 + Jz
  const Jp=new Float64Array(N*N),pw=[25,5,1];
  for(let i=0;i<N;i++){const d=[i/25|0,(i/5|0)%5,i%5];for(let k=0;k<3;k++)if(d[k]>0){const m=2-d[k];Jp[(i-pw[k])*N+i]+=Math.sqrt(6-m*(m+1));}}
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){let s=0;for(let k=0;k<N;k++)s+=Jp[k*N+a]*Jp[k*N+b];C[a*N+b]=s;}
  for(let i=0;i<N;i++){const m=6-((i/25|0)+((i/5|0)%5)+i%5);C[i*N+i]+=m*m+m;}
}
const mul=v=>{const o=new Float64Array(N);for(let i=0;i<N;i++){let s=0;for(let j=0;j<N;j++)s+=C[i*N+j]*v[j];o[i]=s;}return o;};
const shift=(v,l)=>{const o=mul(v);for(let i=0;i<N;i++)o[i]-=l*v[i];return o;};
export const norm=v=>Math.sqrt(v.reduce((s,x)=>s+x*x,0));
let t1=0,t2=0;for(let i=0;i<N;i++){t1+=C[i*N+i];for(let j=0;j<N;j++)t2+=C[i*N+j]*C[i*N+j];}
export const MEAN=t1/N, SPREAD=Math.sqrt(t2/N-MEAN*MEAN), ROOTS=[Math.round(MEAN-SPREAD),Math.round(MEAN+SPREAD)];
export const applyK=v=>shift(shift(v,ROOTS[1]),ROOTS[0]);
export function project(v){const out=new Float64Array(N);for(const r of ROOTS){let w=Float64Array.from(v);for(const l of LEVELS)if(l!==r){w=shift(w,l);for(let i=0;i<N;i++)w[i]/=r-l;}for(let i=0;i<N;i++)out[i]+=w[i];}return out;}
// Orthonormal basis of ker K, by Gram-Schmidt on projected coordinate vectors in order.
export const BASIS=(()=>{const B=[];for(let e=0;e<N&&B.length<N;e++){const x=new Float64Array(N);x[e]=1;let p=project(x);for(let r=0;r<2;r++)for(const b of B){let s=0;for(let i=0;i<N;i++)s+=b[i]*p[i];for(let i=0;i<N;i++)p[i]-=s*b[i];}const n=norm(p);if(n>1e-6)B.push(p.map(x=>x/n));}return B;})();
export const DIM=BASIS.length, STATES=N;
export function lift(q){const v=new Float64Array(N);for(let k=0;k<DIM;k++)for(let i=0;i<N;i++)v[i]+=q[k]*BASIS[k][i];return v;}
export function lower(v){return Float64Array.from(BASIS,b=>{let s=0;for(let i=0;i<N;i++)s+=b[i]*v[i];return s;});}
// 0 inside the kernel. 108 is the smallest nonzero |eigenvalue| of K, so a part e outside gives at least |e|.
export const residual=v=>{const n=norm(v);return n?norm(applyK(v))/(108*n):Infinity;};
export const STEP=1/99144, RATE=15/17;
export function contract(v,tol=1e-9,max=400){let x=Float64Array.from(v),n=0;while(residual(x)>tol&&n<max){const y=applyK(applyK(x));for(let i=0;i<N;i++)x[i]-=STEP*y[i];n++;}return{vector:x,steps:n,residual:residual(x)};}
// Projection onto any one level of the Casimir, and the multiplicity of every level counted from the spin states.
export const LEVEL_VALUES=LEVELS;
export function sector(v,r){let w=Float64Array.from(v);for(const l of LEVELS)if(l!==r){w=shift(w,l);for(let i=0;i<N;i++)w[i]/=r-l;}return w;}
export function census(){const n={};for(let i=0;i<N;i++){const M=6-((i/25|0)+((i/5|0)%5)+i%5);n[M]=(n[M]||0)+1;}return LEVELS.map((l,J)=>({J,level:l,copies:(n[J]||0)-(n[J+1]||0),dim:((n[J]||0)-(n[J+1]||0))*(2*J+1),K:(l-ROOTS[0])*(l-ROOTS[1])}));}
let DIAG=null;export function kernelShare(){if(!DIAG){DIAG=new Float64Array(N);for(const b of BASIS)for(let i=0;i<N;i++)DIAG[i]+=b[i]*b[i];}return DIAG;}
