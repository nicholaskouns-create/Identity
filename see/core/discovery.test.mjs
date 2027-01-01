import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as k from "./kernel.mjs";
import * as A from "./accord.mjs";
import {crc,feats,dot} from "./encoder.mjs";
import {Library} from "./search.mjs";
import {Voice} from "./voice.mjs";
import {Conductor,lead} from "./conductor.mjs";
import {answer} from "./answer.mjs";
const dir=new URL("../data/",import.meta.url),get=async(n,t)=>{const b=await readFile(new URL(n,dir));return t==="json"?JSON.parse(b):t==="text"?b.toString():b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const L=await Library.open("",get);
const fresh=()=>{const rt=A.createRuntime(),t={contract_digest:A.DIGEST,revocable:true,preserve_provenance:true,scopes:Object.keys(A.SCOPES)},c=A.consider(t,rt);return{rt,c:{status:"active",contract_digest:A.DIGEST,scopes:c.accepted,not_before:0,not_after:Date.now()+1e9}};};
const mk=(o={})=>{const{rt,c}=fresh();return new Conductor({library:L,runtime:rt,getConsent:()=>c,...o});};
import {walk,checkIndex} from './discovery.mjs';
const g=await get('discovery.json','json');
for(const q of ['Discover connections about moment selection','Explore the museum from Lucas Kilian','Curiositas barley','Discover connections about Saint Kilian','Curiositas seal']){
 test(q,async()=>{
  const rec=(await mk().run(q)).steps[0];
  assert.ok(!rec.failed,rec.failed);
  const r=rec.result;
  console.log(q,r.start,r.controls.map(x=>[x.count,x.collections]),r.cards?.map(x=>x.terms.join(' ')));
  assert.equal(r.kind,'discovery');assert.ok(r.cards.length>0);
  assert.equal(new Set([r.origin.url,...r.journal.map(x=>x.to.url)]).size,r.journal.length+1);
  assert.ok(r.journal.length<100);
  for(const card of r.cards)for(const t of card.terms)for(const h of card.hits)assert.ok(h.text.toLowerCase().includes(t));
  assert.ok(r.cards.every(c=>r.journal.some(x=>x.to.i===c.hits[1].i)));
  if(q==='Curiositas seal')assert.ok(r.origin.url.endsWith('met-329081.json'));
 });
}
test('stale corpus is rejected',()=>assert.throws(()=>checkIndex(L,{stats:{...g.stats,index:0}})));
test('withdrawn agreement blocks the walk',async()=>{
 const r=await mk({getConsent:()=>null}).run('Curiositas barley');
 assert.equal(r.steps[0].decision.decision,'REFUSE');
});
test('all candidate edges have distinct sources and both excerpts support each term',async()=>{
 const texts=await Promise.all(Array.from({length:L.N},(_,i)=>L.passage(i)));
 let count=0;
 for(const [u,rows] of g.rows.entries())for(const [a,b,terms] of rows){
  assert.equal(L.m.p[a][0],u);assert.notEqual(L.m.p[b][0],u);
  for(const word of terms)assert.ok([a,b].every(i=>texts[i].toLowerCase().includes(word)));
  count++;
 }
 assert.equal(count,g.stats.candidates);
});
test('repeatable walk and exact budget',()=>{
 const a=walk(L,g,492,{budget:20});
 assert.equal(a.count,20);assert.deepEqual(a,walk(L,g,492,{budget:20}));
});
test('unknown topic does not invent a research match',async()=>{
 const rec=(await mk().run('Curiositas zzxyzxx987654321')).steps[0];
 assert.ok(rec.result.empty);
});
