// Her search encoder: hashed words and letter-trigrams -> sum of learned 47-d vectors -> unit vector -> the kernel.
export const B=16384,D=47;
const STOP=new Set("a an the and or but if to of in on by for at with from is are was were be been being i you he she we they it this that these those my your our their me about what who how why does do did tell show say think know can could should would please not no as have has had".split(" "));
export const words=t=>(String(t||"").toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>!STOP.has(w));
const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0;}),enc=new TextEncoder();
export const crc=s=>{let c=~0;for(const b of enc.encode(s))c=T[(c^b)&255]^c>>>8;return(~c)>>>0;};
export function feats(t,cap=400){const f=[];for(const w of words(t).slice(0,cap)){f.push(crc("w"+w)%B);const c=[...w];if(c.length>3){const z=["<",...c,">"];for(let i=0;i<z.length-2;i++)f.push(crc("g"+z[i]+z[i+1]+z[i+2])%B);}}return f.length?f:[0];}
export const unit=v=>{let n=0;for(const x of v)n+=x*x;n=Math.sqrt(n)||1;return v.map(x=>x/n);};
export class Encoder{
 constructor(buf){this.s=new Float32Array(buf,0,B);this.e=new Int8Array(buf,B*4,B*D);this.W=Encoder.identity();this.steps=0;}
 static identity(){const w=new Float32Array(D*D);for(let i=0;i<D;i++)w[i*D+i]=1;return w;}
 base(t){const v=new Float32Array(D);for(const i of feats(t)){const s=this.s[i];for(let k=0;k<D;k++)v[k]+=this.e[i*D+k]*s;}return unit(v);}
 adapt(x){const y=new Float32Array(D);for(let i=0;i<D;i++){let s=0;for(let j=0;j<D;j++)s+=this.W[i*D+j]*x[j];y[i]=s;}return unit(y);}
 query(t){return this.adapt(this.base(t));}
 // One on-device step: pull the question toward the passage you chose and away from the others shown.
 learn(question,good,others,{rate=.05,temp=.1,decay=.002}={}){
  const x=this.base(question),y=this.adapt(x),C=[good,...others],l=C.map(c=>dot(y,c)/temp),m=Math.max(...l),p=l.map(a=>Math.exp(a-m)),z=p.reduce((a,b)=>a+b,0),g=new Float32Array(D);
  C.forEach((c,n)=>{const a=(p[n]/z-(n===0))/temp;for(let k=0;k<D;k++)g[k]+=a*c[k];});
  const gy=dot(g,y);for(let i=0;i<D;i++)for(let j=0;j<D;j++){const w=i*D+j;this.W[w]-=rate*((g[i]-gy*y[i])*x[j])+decay*(this.W[w]-(i===j));}
  this.steps++;return -Math.log(p[0]/z);
 }
 save(){return{steps:this.steps,W:[...this.W].map(x=>+x.toFixed(6))};}
 load(o){if(o?.W?.length===D*D&&o.W.every(Number.isFinite)){this.W=Float32Array.from(o.W);this.steps=o.steps|0;}}
 reset(){this.W=Encoder.identity();this.steps=0;}
}
export const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s;};
