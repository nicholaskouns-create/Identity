// Ranking features shared by the browser and the offline trainer.
import {words} from './encoder.mjs';
export function features(L,q){
 const {s,b,y,matched}=L.scores(q),terms=[...new Set(words(q))];
 let max=0;for(const n of b)max=Math.max(max,n);
 const overlap=t=>{const a=new Set(words(t));return terms.filter(w=>a.has(w)).length/(terms.length||1)};
 const headings=L.m.h.map(overlap),titles=L.m.t.map(overlap);
 const X=L.m.p.map(([,t,h],i)=>{
  const bm=max?b[i]/max:0,cos=(s[i]-bm)/L.m.blend;
  return [bm,cos,headings[h],titles[t],bm*cos,cos*headings[h],bm*titles[t]];
 });
 return {X,s,b,y,matched};
}
export const score=(x,w)=>x.reduce((a,v,i)=>a+v*w[i],0);

// Follow the opening content words of a passage. Only use published text.
export const excerptOf=text=>words(text).filter(w=>w.length>2).slice(0,9);
export async function follow(L,seed,w,visited=new Set()){
 const terms=excerptOf(seed.text),q=terms.join(' ');
 if(terms.length<3)return [];
 const {X}=features(L,q),ranks=X.map(x=>score(x,w));
 const order=ranks.map((_,i)=>i).sort((a,b)=>ranks[b]-ranks[a]);
 const out=[],seen=new Set([seed.i,...visited]);
 const generic=new Set("which when where than also more only there here then like all other one two three four five own first each same such through some any every explore read page start click from work into nobody appears name".split(" "));
 const unique=[...new Set(terms)].filter(t=>{
  const k=L.terms.get(t);
  return !generic.has(t)&&k!==undefined&&L.off[k+1]-L.off[k]<L.N*.08;
 });
 const support=new Uint8Array(L.N);
 for(const t of unique){
  const k=L.terms.get(t);
  for(let j=L.off[k];j<L.off[k+1];j++)support[L.doc[j]]++;
 }
 // Inspect only a small number of shards. A missing shard must not invent a link.
 for(const other of [false,true]){
  let inspected=0;
  for(const i of order){
   if(seen.has(i)||support[i]<(other?2:1))continue;
   const hit=L.info(i);
   if((hit.url!==seed.url)!==other)continue;
   if(other&&hit.title===seed.title)continue;
   if(inspected++>=12)break;
   const text=await L.passage(i);
   if(!text||text.trim()===seed.text.trim())continue;
   const bag=new Set(words(text)),shared=unique.filter(t=>bag.has(t));
   if(shared.length<(other?2:1))continue;
   out.push({...hit,text,shared,other});break;
  }
 }
 return out;
}
