import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Library} from './search.mjs';
import {follow,excerptOf} from './trails.mjs';
import {weights} from './trail-fit.mjs';
import {words} from './encoder.mjs';
const L=await Library.open('',async(n,t)=>{
 const a=await readFile(new URL('../data/'+n,import.meta.url));
 return t==='json'?JSON.parse(a):t==='text'?a.toString():a.buffer.slice(a.byteOffset,a.byteOffset+a.length);
});
for(const q of ['Why do 6 and 30 come from the mean and the spread?','Who was Saint Kilian?','How does the quantum clock work?']){
 test(q,async()=>{
 const {hits}=await L.search(q);
 let count=0;
 for(const h of hits.slice(0,3)){
  const results=await follow(L,h,weights);
  for(const x of results){
   console.log(h.title,'=>',x.title,x.shared);
   assert.notEqual(x.i,h.i);
   assert.equal(x.other,x.url!==h.url);
   assert.ok(x.shared.length>=(x.other?2:1));
   assert.ok(x.shared.every(t=>excerptOf(h.text).includes(t)&&words(x.text).includes(t)));
   const next=await follow(L,x,weights,[h.i]);
   assert.ok(next.every(y=>y.i!==h.i&&y.i!==x.i));
   count++;
  }
 }
 assert.ok(count);
 });
}
test('short passage stops',async()=>assert.deepEqual(await follow(L,{text:'47'},weights),[]));
