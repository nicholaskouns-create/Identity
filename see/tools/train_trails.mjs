// node see/tools/train_trails.mjs > see/core/trail-fit.mjs
// Predict a sibling passage from a short excerpt, excluding the excerpt's own passage.
// Split by source URL for this fit. The base encoder was trained separately.
import {readFile} from 'node:fs/promises';
import {Library} from '../core/search.mjs';
import {crc} from '../core/encoder.mjs';
import {features,score,excerptOf} from '../core/trails.mjs';
const L=await Library.open('',async(n,t)=>{
 const a=await readFile(new URL('../data/'+n,import.meta.url));
 return t==='json'?JSON.parse(a):t==='text'?a.toString():a.buffer.slice(a.byteOffset,a.byteOffset+a.length);
});
const groups=new Map();
L.m.p.forEach(([u,,h],i)=>{const k=u+'/'+h;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)});
const pairs=[],test=[],train=[];
for(const ids of groups.values()){
 if(ids.length<2)continue;
 const i=ids[0],url=L.info(i).url,held=crc(url)%5===1;
 const excerpt=excerptOf(await L.passage(i));
 if(excerpt.length<6)continue;
 const q=excerpt.join(' '),{X,s,b}=features(L,q);
 const pool=X.map((_,j)=>j).filter(j=>j!==i&&(held||crc(L.info(j).url)%5!==1));
 if(held){test.push({ids,X,s,b,pool});continue}
 train.push(url);
 const top=f=>pool.slice().sort((a,b)=>f[b]-f[a]).slice(0,5);
 const neg=[...new Set([...top(s),...top(b),...pool.filter((_,n)=>n%127===0)])].filter(j=>!ids.includes(j));
 for(const j of neg)for(const p of ids.slice(1,4))pairs.push(X[p].map((v,k)=>v-X[j][k]));
}
const w=Array(7).fill(0);
for(let epoch=0;epoch<140;epoch++){
 const g=w.map(v=>-.001*v*pairs.length);
 for(const x of pairs){const a=1/(1+Math.exp(score(x,w)));for(let k=0;k<w.length;k++)g[k]+=a*x[k]}
 for(let k=0;k<w.length;k++)w[k]=Math.max(0,w[k]+12*g[k]/pairs.length);
}
const stats={queries:train.length,sources:new Set(train).size,pairs:pairs.length,test:test.length,baseline:0,trained:0,keyword:0};
for(const {ids,X,s,b,pool} of test){
 for(const [key,v] of Object.entries({baseline:s,trained:X.map(x=>score(x,w)),keyword:b})){
  if(pool.slice().sort((a,b)=>v[b]-v[a]).slice(0,10).some(j=>ids.includes(j)))stats[key]++;
 }
}
console.log('export const weights='+JSON.stringify(w)+', metrics='+JSON.stringify(stats)+';');
