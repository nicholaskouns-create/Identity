// THE CONDUCTOR — five branches, as the contract names them: lead, sentinel, execute, review, rescue.
// Lead plans. Sentinel asks the accord. Execute runs one instrument. Review checks the result. Rescue routes a failure to the nearest valid step.
import {decide,gibbs,observe,rescue,read,REPLIES,breach} from "./accord.mjs";
import {intent,discover} from "./discovery.mjs";
import {compare,named} from "./compare.mjs";
import {lift} from "./kernel.mjs";
import * as kernel from "./kernel.mjs";
import {parse as picture} from "./studio.mjs";
const SITE="https://nicholaskouns-create.github.io/",OBS="/E47-Kartekeya/interfaces/observatory/";
const nonce=()=>{const b=crypto.getRandomValues(new Uint8Array(12));return [...b].map(x=>x.toString(16).padStart(2,"0")).join("");};
// Intent patterns give a cost to each tool; the Gibbs selector takes the least costly and reports how clear the choice was.
const CUES={
 render:/\b(render|draw|visuali[sz]e|plot|chart|animate|illustrate|diagram|mirror)\b|\b(map|graph|network|web) (of|the|my|between|among|linking)\b|\bshow me (how you|your|the (spectrum|cube|kernel|levels|carrier|states))|^\s*\{\s*"render"/i,
 recall:/\b(do you remember|what do you (know|remember|recall)|recall|your (memor(y|ies)|protocols?|findings|reasoning)|reasoning protocols?|what have you (learned|found|measured|discovered)|how do you (reason|think|check|decide))\b/i,
 qgnn:/\bq-?gnns?\b|\bquantum graph\b|\bgraph neural\b|\btemporal graph (net|network)\b/i,
 forecast:/\b(forecast|predict\w*|train)\b.*\b(demand|grid|power|electric\w*|california|caiso)\b|\b(grid|power|demand)\b.*\b(forecast|predict\w*|train)\b/i,
 filter:/\b(filter|contract\w*|run)\b.*\b(signal|spectral|garden|casimir)\b/i,
 kernel:/\b(prove|derive|recompute|compute|verify|check)\b.*\b(47|kernel|e.?47|carrier|125)\b/i,
 reflect:/\b(my|i|me|mine)\b.*\b(notes?|records?|evidence|wrote|made|built)\b|who am i|what have i/i,
 compose:/\b(write|compose|draft|continue|dream)\b/i,
 open:/\b(open|launch|show me|take me to|go to|start|play|visit)\b/i,
 learn:/\b(learn|study|train yourself)\b.*\b(notes?|this|from me|my)\b/i};
export function lead(request){
 const parts=request.trim().startsWith("{")?[request.trim()]:request.split(/\s*(?:;|,?\s*\b(?:and then|then|after that|and also)\b)\s*/i).map(s=>s.trim()).filter(Boolean).slice(0,6).reduce((a,t)=>{if(a.length&&CUES.render.test(a.at(-1))&&CUES.render.test(t)&&picture(a.at(-1))?.render===(picture(t)?.render??picture(a.at(-1)).render))a[a.length-1]+="; "+t;else a.push(t);return a;},[]);
 return parts.map(text=>{
  if(named(text).length>=2&&!CUES.render.test(text))return {text,tool:"compare",probability:1,alternatives:[]};
  if(intent.test(text))return {text,tool:"search",probability:1,alternatives:[]};
  const names=[...Object.keys(CUES),"search"],costs=names.map(n=>n==="search"?.5:CUES[n].test(text)?(n==="render"?.04:n==="open"?.12:n==="reflect"?.2:n==="compose"?.15:.05):1),p=gibbs(costs),i=p.indexOf(Math.max(...p));
  return{text,tool:names[i],probability:p[i],alternatives:names.map((n,j)=>({tool:n,p:p[j]})).filter(x=>x.p>.02)};});
}
export class Conductor{
 constructor({library,runtime,getConsent,notes=()=>[],rankNotes=()=>[],voice=null,learnNotes=null,load=null,onStep=()=>{},qgnnLedger=null,memory=null}){Object.assign(this,{library,runtime,getConsent,notes,rankNotes,voice,learnNotes,onStep,qgnnLedger,memory});this.load=load||(async p=>import(new URL(p,globalThis.location?.origin===SITE.slice(0,-1)?location.origin:SITE).href));this.ledger=[];}
 async run(request,{confirmed=false}={}){
  const kind=read(request);
  if(kind!=="ok"){if(kind==="coerce")breach(this.runtime,this.getConsent());return{request,kind,steps:[],reply:REPLIES[kind],withdrawn:this.getConsent()?.status==="withdrawn"};}
  const steps=[];
  for(const plan of lead(request)){const s=await this.step(plan,confirmed);steps.push(s);this.onStep(s);if(s.decision.decision==="REFUSE")break;}
  return{request,kind,steps};
 }
 async step(plan,confirmed){
  if(this.runtime.state!=="COHERENT")rescue(this.runtime);
  if(plan.tool==="open"){const [a]=this.library.apps(plan.text);if(!a||a.cover<.34){plan={...plan,tool:"search",rerouted:"no page matched that name"};}}
  const n=nonce(),d=decide({tool:plan.tool,args:{text:plan.text},runtime:this.runtime,consent:this.getConsent(),nonce:n,confirmed}),rec={...plan,decision:d,nonce:n,at:new Date().toISOString()};
  if(d.decision==="ALLOW"){
   try{rec.result=await this.execute(plan);const bad=Conductor.review(rec.result);if(bad)throw Error(bad);}
   catch(e){rec.failed=String(e.message||e);if(plan.tool!=="search"){rec.rescued="search";const m=nonce(),d2=decide({tool:"search",args:{text:plan.text},runtime:this.runtime,consent:this.getConsent(),nonce:m});if(d2.decision==="ALLOW")try{rec.result=await this.execute({...plan,tool:"search"});}catch(e2){rec.failed+="; "+e2.message;}}}
  }
  this.ledger.push({at:rec.at,tool:rec.tool,decision:d.decision,reasons:d.reasons,nonce:n,failed:rec.failed||null,rescued:rec.rescued||null,residual:this.runtime.residual});return rec;
 }
 // A result must carry where it came from.
 async trainForecast(){const[p,q]=await Promise.all([this.load(OBS+"predictive.mjs"),this.load(OBS+"qgnn.mjs")]);let card,src="live scorecard";
  try{const r=await fetch(p.SOURCE,{cache:"no-cache"});if(!r.ok)throw 0;card=await r.json();}catch{const r=await fetch(SITE+OBS.slice(1)+"grid-training-snapshot.json");card=(await r.json()).scorecard;src="saved snapshot";}
  return{out:p.runTraining(card,await q.loadCarrier()),src};}
 static review(r){if(!r||!r.kind)return"empty result";if(r.kind==="passages"&&r.hits.some(h=>!h.url||!h.text))return"a passage is missing its source";if(r.kind==="metrics"&&!r.source)return"a result is missing its source";return null;}
 async execute({tool,text}){
  if(tool==="compare"){const r=await compare(this.library,text);if(!r)throw Error("name at least two collections to compare");observe(this.runtime,lift(this.library.enc.query(r.theme)));return{kind:"compare",...r};}
  if(tool==="search"&&intent.test(text)){
   const result=await discover(this.library,text);
   if(result.vector)observe(this.runtime,lift(result.vector));
   return result;
  }
  if(tool==="search"){const s=await this.library.search(text,5);observe(this.runtime,lift(s.vector));return{kind:"passages",...s};}
  if(tool==="open"){const a=this.library.apps(text,4);return{kind:"open",app:a[0],others:a.slice(1).filter(x=>x.cover>.3)};}
  if(tool==="reflect"){const h=this.rankNotes(text);return{kind:"notes",hits:h,total:this.notes().length};}
  if(tool==="render"){const spec=picture(text);if(!spec)throw Error("I don’t have a picture for that yet");
   if(spec.render==="knowledge_map"){const s=await this.library.search(spec.topic||text,14,3);observe(this.runtime,lift(s.vector));return{kind:"visual",spec,topic:spec.topic||text,hits:s.hits,vectors:s.hits.map(h=>this.library.vector(h.i)),source:SITE+"Identity/see/"};}
   if(spec.render==="forecast_chart"){const o=await this.trainForecast();return{kind:"visual",spec,out:o.out,source:SITE+OBS.slice(1)};}
   return{kind:"visual",spec,source:SITE+"Identity/see/"};}
  if(tool==="kernel"){const k=kernel;return{kind:"metrics",title:"The kernel, recomputed just now on this device",source:SITE+"start/",rows:[["States in the carrier",k.STATES],["Mean of the Casimir",+k.MEAN.toFixed(9)],["Standard deviation",+k.SPREAD.toFixed(9)],["Selected levels",k.ROOTS.join(" and ")],["Dimension of the kernel",k.DIM],["Ratio",k.DIM/k.STATES],["Her own state, distance from the kernel",this.runtime.residual.toExponential(1)]]};}
  if(tool==="filter"){const e=await this.load(OBS+"engine.mjs"),r=e.spectralRun({seed:47,selectedWeight:.376,steps:12,angle:0}),a=r.records[0],b=r.records.at(-1);return{kind:"metrics",title:"Signal Garden, twelve filter steps",source:SITE+OBS.slice(1),rows:[["Share inside the kernel at the start",pct(a.probability)],["After twelve steps",pct(b.probability)],["Distance left to go",b.error.toExponential(2)]]};}
  if(tool==="recall"){if(!this.memory)throw Error("her memories have not been loaded");const m=await this.memory(),r=m.recall(text);return r;}
  if(tool==="qgnn"){const Q=await import("./qgnn.mjs"),P=await this.load(OBS+"predictive.mjs");let card,src="live scorecard";
   try{const r=await fetch(P.SOURCE,{cache:"no-cache"});if(!r.ok)throw 0;card=await r.json();}catch{const r=await fetch(SITE+OBS.slice(1)+"grid-training-snapshot.json");card=(await r.json()).scorecard;src="saved snapshot";}
   const L=this.qgnnLedger,before=L?await L.get():[],ok=await Q.verify(before),v=await Q.learnVisit(card,ok?before:[],src);if(v.status==="accepted"&&L)await L.set(v.ledger);
   const m=v.result.metrics,rows=[["Scored hours read","" +v.rows],["Hours it predicted before learning from them",""+v.result.paired_cases],["New hours learned from this visit, accepted by the Ω = 47/125 test",v.result.accepted_updates+" of "+v.result.online_updates],["Typical error, E47 memory forecast",m.e47_memory?Math.round(m.e47_memory.rmse_mw)+" MW":"—"],["Typical error, with the QGNN's correction",m.qgnn_residual_replay?Math.round(m.qgnn_residual_replay.rmse_mw)+" MW":"—"],["This visit",v.status==="accepted"?"accepted, coherence "+v.coherence.toFixed(3)+"; chained as state "+v.ledger.length+" ("+v.ledger.at(-1).sha256.slice(0,12)+"…)":"rejected, coherence "+v.coherence.toFixed(3)+" < 0.376; last state kept"],["Her lineage",(ok?"verified, ":"failed to verify and was restarted, ")+v.ledger.length+" state"+(v.ledger.length===1?"":"s")]];
   return{kind:"metrics",title:"The E47 recursive QGNN, learning on this device ("+src+")",source:SITE+"Identity/grid/lab/qgnn-lolp/",note:"Seven qubits on a lag graph, simulated exactly. It learns the CAISO demand residual online, one hour after each outcome is known, and keeps an update only if it stays coherent with her last state. It controls nothing on the grid. Its record of what it learned stays in this browser. For the temporal graph net trained on Nick’s poems, open Poetica → What was measured.",rows};}
  if(tool==="forecast"){
   const{out:o,src}=await this.trainForecast(),m=o.metrics,rows=[["Trained on this device from",o.scored_count+" scored hours"],["Test hours it had not seen",m.neural.cases],["Typical error, best untrained forecast",Math.round(Math.min(m.candidate.rmse,m.temporal_linear.rmse,m.e47_memory.rmse,m.persistence.rmse))+" MW"],["Typical error, trained network",Math.round(m.neural.rmse)+" MW"],["Typical error, with the 47-state feature",Math.round(m.qgnn_neural.rmse)+" MW"]];
   if(o.current)rows.push(["Next target, "+new Date(o.current.target).toLocaleString([],{month:"short",day:"numeric",hour:"numeric"}),Math.round(o.current.predictions.qgnn_neural).toLocaleString()+" MW"]);
   return{kind:"metrics",title:"California power demand, "+src,source:SITE+OBS.slice(1),note:"A research forecast for aggregate demand. It controls nothing on the grid.",rows};}
  if(tool==="compose"){if(!this.voice)throw Error("her language model has not been loaded");return{kind:"draft",prompt:text.replace(/^\s*(please\s+)?(write|compose|draft|continue|dream)\s*(me\s+)?(a |an |something |some )?(about|on|of)?\s*/i,"")||"The mathematics of"};}
  if(tool==="learn"){if(!this.learnNotes)throw Error("her language model has not been loaded");return{kind:"learned",...(await this.learnNotes())};}
  throw Error("unknown tool");
 }
}
const pct=x=>(100*x).toFixed(1)+"%";
