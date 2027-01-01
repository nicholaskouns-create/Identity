// Recall: she answers from her memories, each with its evidence class and source, and says so when none fits.
// A memory must share a word with the question (or the question must ask how she reasons); her encoder's closeness then orders them.
const STOP=new Set("about anything know learned learn found memory memories recall remember something tell us we a an and are as at be by can do does for from has have how i in is it its me my of on or she that the this to was what when where which who why with you your".split(" "));
export const words=t=>(String(t).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").match(/[\p{L}\p{N}₀-₉]+/gu)||[]).filter(w=>w.length>1&&!STOP.has(w));
export class Memory{
 constructor(data,enc=null){this.items=data.memories;this.classes=data.classes;this.enc=enc;this.vec=enc?this.items.map(m=>enc.query(m.statement+" "+m.tags.join(" "))):null;}
 static async open(get,enc=null){return new Memory(await get("memories.json","json"),enc);}
 recall(text,{k=5,kind=null}={}){const q=new Set(words(text)),qv=this.enc?this.enc.query(text):null,wantsRules=/\bprotocols?\b|\bhow (do|does) (you|she) (reason|think|check|decide)|\brules?\b/i.test(text);
  const scored=this.items.map((m,i)=>{const w=words(m.statement),t=m.tags.flatMap(words);let s=0;for(const x of new Set([...w,...t]))if(q.has(x))s+=t.includes(x)?2:1;
   const shared=s;if(wantsRules&&m.kind==="protocol")s+=4;if(s>0&&qv){let d=0;for(let j=0;j<qv.length;j++)d+=qv[j]*this.vec[i][j];s+=3*Math.max(0,d);}return{m,s:shared||wantsRules&&m.kind==="protocol"?s:0};}).filter(x=>(!kind||x.m.kind===kind)&&x.s>0).sort((a,b)=>b.s-a.s);
  const best=scored[0]?.s||0,hits=scored.filter(x=>x.s>=Math.max(1,best*.5)).slice(0,wantsRules?13:k).map(x=>x.m);if(wantsRules&&hits.every(m=>m.kind==="protocol"))hits.sort((a,b)=>a.id<b.id?-1:1);
  return{kind:"memories",query:text,hits,total:this.items.length,protocols:this.items.filter(m=>m.kind==="protocol").length};}
}
