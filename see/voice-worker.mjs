import {Voice} from "./core/voice.mjs";
let V=null;
onmessage=async({data:m})=>{const out=x=>postMessage({id:m.id,...x});
 try{
  if(m.op==="load"){const[b,t]=await Promise.all([fetch("./data/voice.bin"),fetch("./data/voice.json")]);if(!b.ok||!t.ok)throw Error("her language model could not be downloaded");V=new Voice(await b.arrayBuffer(),await t.json());if(m.adapter)V.load(m.adapter);return out({done:true,steps:V.steps});}
  if(!V)throw Error("her language model is not loaded");
  if(m.op==="write"){let text="";const it=V.write(m.prompt,m.opts);for(const t of it){text=t;out({text});}return out({done:true,text});}
  if(m.op==="learn"){const r=V.learn(m.text,{progress:p=>out({progress:p})});return out({done:true,result:r,adapter:V.save()});}
  if(m.op==="reset"){V.resetAdapter();return out({done:true});}
 }catch(e){out({error:String(e.message||e)});}};
