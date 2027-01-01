// Keyword evidence (BM25) blended with the learned encoder, over the published corpus. Runs offline once cached.
import {words,Encoder,D,dot} from "./encoder.mjs";
const SHARD=256;
export class Library{
 static async open(base,get=async(n,t)=>{const r=await fetch(base+n);if(!r.ok)throw Error(n+" "+r.status);return r[t]();}){
  const L=new Library();L.get=get;
  const [meta,terms,post,enc,vec]=await Promise.all([get("meta.json","json"),get("terms.txt","text"),get("postings.bin","arrayBuffer"),get("encoder.bin","arrayBuffer"),get("vectors.bin","arrayBuffer")]);
  L.m=meta;L.N=meta.n;L.enc=new Encoder(enc);L.v=new Int8Array(vec,0,L.N*D);L.av=new Int8Array(vec,L.N*D);
  const t=terms.split("\n"),n=t.length,off=new Uint32Array(post,0,n+1),tot=off[n];
  L.terms=new Map(t.map((w,i)=>[w,i]));L.off=off;L.doc=new Uint16Array(post,(n+1)*4,tot);L.tf=new Uint8Array(post,(n+1)*4+tot*2,tot);L.text={};return L;
 }
 vector(i){return Float32Array.from(this.v.subarray(i*D,i*D+D),x=>x/127);}
 async passage(i){const s=i/SHARD|0;this.text[s]??=this.get("text-"+s+".json","json");try{return(await this.text[s])[i%SHARD];}catch(e){delete this.text[s];throw e;}}
 info(i){const [u,t,h]=this.m.p[i];return{i,url:this.m.u[u],title:this.m.t[t],heading:this.m.h[h]};}
 scores(q){
  const b=new Float32Array(this.N);let m=0;
  for(const w of new Set(words(q))){const k=this.terms.get(w);if(k===undefined)continue;const a=this.off[k],z=this.off[k+1],idf=Math.log(1+(this.N-(z-a)+.5)/(z-a+.5));for(let j=a;j<z;j++){const d=this.doc[j],c=this.tf[j];b[d]+=idf*c*2.2/(c+1.2*(.25+.75*this.m.len[d]/this.m.avg));}}
  for(const x of b)if(x>m)m=x;const y=this.enc.query(q),s=new Float32Array(this.N);
  for(let i=0;i<this.N;i++){let d=0;for(let k=0;k<D;k++)d+=y[k]*this.v[i*D+k];s[i]=(m?b[i]/m:0)+this.m.blend*d/127;}
  return{s,b,y,matched:m>0};
 }
 async search(q,k=5,perPage=2){
  const{s,b,y,matched}=this.scores(q),o=[...s.keys()].sort((a,c)=>s[c]-s[a]),seen={},out=[];
  for(const i of o){const x=this.info(i);if((seen[x.url]=(seen[x.url]||0)+1)>perPage)continue;out.push({...x,score:s[i],keyword:b[i],similarity:dot(y,this.vector(i))});if(out.length===k)break;}
  await Promise.all(out.map(async x=>{x.text=await this.passage(x.i);}));return{hits:out,vector:y,matched};
 }
 // Which page of the City is being asked for.
 apps(q,k=5){
  q=q.replace(/^\s*(please\s+)?(open|launch|show me|take me to|go to|start|play|visit)\s+(up\s+)?(the\s+)?/i,"")||q;
  const w=new Set(words(q)),y=this.enc.query(q);
  return this.m.apps.map((a,i)=>{const t=new Set(words(a.t)),c=[...w].filter(x=>t.has(x)).length;let d=0;for(let j=0;j<D;j++)d+=y[j]*this.av[i*D+j]/127;const slug=a.u.toLowerCase().split(/[^a-z0-9]+/),s=[...w].filter(x=>slug.includes(x)).length,last=(a.u.replace(/\/$/,"").split("/").pop()||"").replace(/\.html$/,"").toLowerCase(),own=words(last.replace(/-/g," ")),front=own.length&&own.every(x=>w.has(x))?.6:0;
   return{...a,cover:w.size?Math.max(c,s)/w.size:0,score:front+(w.size?1.4*c/w.size+.9*s/w.size:0)+.5*d-.012*a.u.length/10-(t.size>0?.02*t.size:0)};}).sort((a,b)=>b.score-a.score).filter((a,i,l)=>l.findIndex(b=>b.t===a.t&&b.d===a.d)===i).slice(0,k);
 }
}
