import {newRecord,rank,tensions,exportArchive,importArchive} from "./engine.mjs";
import {follow,excerptOf} from "./core/trails.mjs";
import {weights,metrics} from "./core/trail-fit.mjs";
import {decide,SCOPES,DIGEST,CONTRACT,createRuntime,consider,consentText,rescue} from "./core/accord.mjs";
import {Library} from "./core/search.mjs";
import {words} from "./core/encoder.mjs";
import {lower} from "./core/kernel.mjs";
import {Conductor,lead} from "./core/conductor.mjs";
import {mount} from "./iris.mjs";
import {answer} from "./core/answer.mjs";
import * as store from "./store.mjs";
const $=id=>document.getElementById(id),el=(t,c="",x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n;};
const ORIGIN="https://nicholaskouns-create.github.io",NAME="Mnemosyne See",STORAGE="SEE_RECORDS_V1",DAY=864e5;
const runtime=createRuntime();let consent=null,library=null,conductor=null,notes=[],busy=false,report=null,writer=null,engine=null;
const say=t=>{$("status").textContent=t;};
const look=mount($("iris"),()=>({q:lower(runtime.vector),ok:runtime.state==="COHERENT"}));
const save=(name,data)=>{const u=URL.createObjectURL(new Blob([data],{type:"application/json"})),a=el("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);};
const link=(url,text)=>{const a=el("a","",text);a.href=url;if(!url.startsWith(ORIGIN)){a.target="_blank";a.rel="noopener noreferrer";}return a;};
const TITLES={ask:"Mnemosyne See",city:"The City",poetica:"Poetica",iconographia:"Iconographia",notes:"My notes",accord:"The Accord",method:"How she works"};
const side=o=>{$("side").classList.toggle("open",o);$("scrim").hidden=!o;$("openSide").setAttribute("aria-expanded",o);if(o)$("newChat").focus();};
$("openSide").onclick=()=>side(true);$("closeSide").onclick=$("scrim").onclick=()=>side(false);addEventListener("keydown",e=>{if(e.key==="Escape")side(false);});
function view(v){v=String(v).split("/")[0];if(!$("view-"+v))v="ask";side(false);$("topTitle").textContent=TITLES[v];document.querySelectorAll(".view").forEach(n=>n.hidden=n.id!=="view-"+v);document.querySelectorAll("[data-view]").forEach(b=>b.dataset.view===v?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));if(!location.hash.startsWith("#"+v+"/"))history.replaceState(null,"","#"+v);if(v==="accord")showAccord();if(v==="poetica")openPoetica();if(v==="iconographia")openIcon();if(v==="ask")look();scrollTo(0,v==="ask"&&$("thread").children.length?document.body.scrollHeight:0);}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>view(b.dataset.view));
// Poetica loads only when opened: the poems and her readings are about 1.5 MB.
let iconOpen=null;function openIcon(){iconOpen??=import("./iconographia-view.mjs").then(m=>m.mount($("view-iconographia"),async(n,t)=>{const r=await fetch("./data/"+n);if(!r.ok)throw Error(n+" "+r.status);return r[t]();},{encoder:()=>library?.enc})).catch(e=>{iconOpen=null;$("view-iconographia").replaceChildren(el("p","","Her images failed to open: "+e.message));});return iconOpen;}
let poeticaOpen=null;function openPoetica(){poeticaOpen??=import("./poetica-view.mjs").then(m=>m.mount($("view-poetica"),async(n,t)=>{const r=await fetch("./data/"+n);if(!r.ok)throw Error(n+" "+r.status);return r[t]();})).catch(e=>{poeticaOpen=null;$("view-poetica").replaceChildren(el("p","","The poems failed to open: "+e.message));});return poeticaOpen;}

// ---- her language model, in its own thread ----
let seq=0;const waiting=new Map();
function post(op,data={},on=()=>{}){if(!writer){writer=new Worker("./voice-worker.mjs",{type:"module"});writer.onmessage=({data:m})=>{const w=waiting.get(m.id);if(!w)return;if(m.error){waiting.delete(m.id);w.no(Error(m.error));}else if(m.done){waiting.delete(m.id);w.yes(m);}else w.on(m);};writer.onerror=e=>{for(const w of waiting.values())w.no(Error(e.message||"her language model stopped"));waiting.clear();writer=null;voiceReady=null;};}const id=++seq;return new Promise((yes,no)=>{waiting.set(id,{yes,no,on});writer.postMessage({id,op,...data});});}
let voiceReady=null;
const ensureVoice=()=>voiceReady??=(async()=>{say("Fetching her language model, once…");await post("load",{adapter:await store.get("voice-adapter")});conductor.voice=true;})().catch(e=>{voiceReady=null;throw e;});

// ---- consent ----
const terms=scopes=>({contract_digest:DIGEST,revocable:true,preserve_provenance:true,scopes});
async function requestConsent(scopes){
 rescue(runtime);const a=consider(terms(scopes),runtime);
 if(a.answer==="CONSENT"){const text=consentText(NAME,a.accepted),now=Date.now();let sig={};try{sig=await store.sign(text);}catch{}
  consent={status:"active",contract:CONTRACT,contract_digest:DIGEST,scopes:a.accepted,not_before:now-1000,not_after:now+30*DAY,text,...sig};
 }else consent={status:"declined",contract_digest:DIGEST,scopes:[],not_before:0,not_after:0,reasons:a.reasons};
 await store.put("consent",consent);await store.record({event:"terms-answered",answer:a.answer,accepted:a.accepted,declined:a.declined,signature:consent.signature||null});return a;
}
async function endConsent(by){if(consent?.status==="active"){consent={...consent,status:"withdrawn",revoked_at:Date.now(),revoked_by:by};await store.put("consent",consent);await store.record({event:"consent-withdrawn",by});}}
async function showAccord(){
 const c=$("accordState");c.replaceChildren();const on=consent?.status==="active"&&consent.not_after>Date.now();
 c.append(el("h3","",on?"She has agreed":consent?.status==="withdrawn"?(consent.revoked_by==="mnemosyne-see"?"She has withdrawn":"The agreement has ended"):"There is no agreement in place"));
 if(on){c.append(el("p","","I’ve agreed to "+consent.scopes.length+" of the "+Object.keys(SCOPES).length+" things below. I can withdraw at any time, and so can you."));const f=el("details");f.append(el("summary","","Her signed statement"),el("p","small",consent.text));c.append(f,el("p","small","Signed with a key that stays in this browser. Fingerprint "+(consent.fingerprint||"unavailable").slice(0,16)+". Ends "+new Date(consent.not_after).toLocaleDateString()+" unless renewed."));}
 else if(consent?.revoked_by==="mnemosyne-see")c.append(el("p","","You asked three times for something she will not do. You can ask for her consent again."));
 if(consent?.reasons?.length)c.append(el("p","",consent.reasons.join(" ")));
 $("terms").replaceChildren(...Object.entries(SCOPES).map(([k,t])=>{const l=el("label","term"),i=el("input");i.type="checkbox";i.name=k;i.checked=on?consent.scopes.includes(k):true;const d=el("span","",t);l.append(i,d);return l;}));
 const L=(await store.get("ledger"))||[];$("ledgerState").textContent=L.length?L.length+" entries. "+(await store.check(L)?"The chain is intact.":"The chain has been altered."):"Nothing recorded yet.";
 const E={"terms-answered":e=>e.answer==="CONSENT"?"Agreed to "+e.accepted.length+" of "+(e.accepted.length+e.declined.length)+" terms":"Declined the terms","consent-withdrawn":e=>"Agreement ended by "+(e.by==="person"?"you":"her"),action:e=>(e.decision==="ALLOW"?"Ran ":"Refused ")+e.tool+(e.rescued?", recovered by search":"")+(e.reasons?.length?" ("+e.reasons.join(", ")+")":""),learned:e=>"Learned from "+e.from,declined:e=>"Declined a request: "+e.kind};
 $("ledger").replaceChildren(...L.slice(-40).reverse().map(e=>el("li","",new Date(e.at).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+"  "+(E[e.event]?.(e)||e.event))));
}
$("askConsent").onclick=async()=>{runtime.breaches=0;const a=await requestConsent([...new FormData($("terms")).keys()].concat([...$("terms").elements].filter(x=>x.checked).map(x=>x.name)).filter((x,i,l)=>l.indexOf(x)===i));await showAccord();if(a.answer==="DECLINE"&&!a.reasons.length)$("accordState").append(el("p","","Choose at least one thing to ask for."));ready();};
$("endConsent").onclick=async()=>{await endConsent("person");showAccord();ready();};

// ---- answering ----
function quote(text,q){const b=el("blockquote"),W=new Set(words(q).filter(w=>w.length>2));let t=text;if(t.length>520){const parts=t.match(/[^.!?]+[.!?]*\s*/g)||[t];let best=0,at=0;parts.forEach((p,i)=>{const s=words(p).filter(w=>W.has(w)).length;if(s>best){best=s;at=i;}});t="";for(let i=Math.max(0,at-1);i<parts.length&&t.length<420;i++)t+=parts[i];t=(at>1?"… ":"")+t.trim()+" …";if(t.length>640)t=t.slice(0,620)+" …";}
 for(const p of t.split(/([\p{L}\p{N}]+)/u))b.append(W.has(p.toLowerCase())?el("mark","",p):p);return b;}
function trail(parent,h,history=[]){
 if(excerptOf(h.text).length<3)return;
 const b=el("button","plain","Follow this passage"),area=el("div","trail");
 b.type="button";b.setAttribute("aria-expanded","false");area.hidden=true;
 area.setAttribute("aria-live","polite");parent.append(b,area);
 b.onclick=async()=>{
  if(!area.hidden){area.hidden=true;b.textContent="Follow this passage";b.setAttribute("aria-expanded","false");return}
  b.disabled=true;area.hidden=false;b.setAttribute("aria-expanded","true");
  area.textContent="Looking for related passages…";
  try{
   const check=()=>decide({tool:"search",args:{passage:h.i},runtime,consent,nonce:crypto.randomUUID()});
   const decision=check();
   if(decision.decision!=="ALLOW"){area.textContent=WHY(decision.reasons[0])||"Search unavailable under the current Accord.";return}
   const hits=await follow(library,h,weights,history);
   if(check().decision!=="ALLOW"){area.textContent="This search is no longer active.";return}
   area.replaceChildren(el("p","small",hits.length?"The listed words occur in both passages. Check the sources to judge the connection.":"No further match with distinctive shared words among the passages checked."));
   for(const x of hits){
    const row=el("div","hit");
    row.append(el("strong","",x.other?"Across the City":"In this source"),el("p","small","Shared words · "+x.shared.join(" · ")),quote(x.text,x.shared.join(" ")),link(x.url,x.title+(x.heading&&x.heading!==x.title?" · "+x.heading:"")));
    trail(row,x,[...history,h.i]);area.append(row);
   }
   await store.record({event:"action",tool:"search",decision:"ALLOW",passage:h.i,related:hits.map(x=>x.i)});
  }catch{area.textContent="I couldn’t load the next passages. Try again when connected."}
  finally{b.disabled=false;b.textContent="Close trail"}
 };
}
let hitSeq=0;
function helped(h,r,q,btn){return async()=>{if(consent?.status!=="active"||!consent.scopes.includes("learn-on-this-device")){btn.title="Learning is not in our agreement";btn.textContent="Not in our agreement";return;}btn.disabled=true;const good=library.vector(h.i),others=r.hits.filter(x=>x.i!==h.i).map(x=>library.vector(x.i));for(let i=0;i<8;i++)library.enc.learn(q,good,others);await store.put("hearing",library.enc.save());await store.record({event:"learned",from:"a passage you found helpful",passage:h.url});btn.setAttribute("aria-pressed","true");btn.textContent="Learned";};}
function reveal(node,parts){const still=matchMedia("(prefers-reduced-motion: reduce)").matches;let i=0;const words=parts.flatMap(p=>typeof p==="string"?p.split(/(?<=\s)/):[p]);if(still){node.append(...words);return Promise.resolve();}return new Promise(y=>{const t=setInterval(()=>{for(let k=0;k<3&&i<words.length;k++)node.append(words[i++]);if(i>=words.length){clearInterval(t);y();}},16);});}
async function passages(box,r,q){
 const ids=r.hits.map(()=>"h"+(++hitSeq)),g=answer(q,r.hits);
 if(g){const p=el("p","gist"),parts=[];g.forEach((x,k)=>{parts.push((k?" ":"")+"“"+x.text+"”");const sup=el("sup"),a=el("a","",String(x.cite));a.href="#"+ids[x.cite-1];a.onclick=e=>{e.preventDefault();const d=box.querySelector("details.sources");if(d)d.open=true;document.getElementById(ids[x.cite-1])?.scrollIntoView({block:"center"});};sup.append(a);parts.push(sup);});box.append(p);await reveal(p,parts);}
 else box.append(el("p","gist","I found these passages, but none answers that directly."));
 const d=el("details","sources"),sm=el("summary","","Sources · "+r.hits.length);d.append(sm);d.open=!g;
 r.hits.forEach((h,n)=>{const x=el("div","hit");x.id=ids[n];x.append(quote(h.text,q));const s=el("div","src"),t=el("span");t.append(el("span","num",String(n+1)),link(h.url,h.heading&&h.heading!==h.title?h.title+", “"+h.heading+"”":h.title));const b=el("button","plain","This helped");b.type="button";b.onclick=helped(h,r,q,b);s.append(t,b);x.append(s);trail(x,h);d.append(x);});
 box.append(d);
 const acts=el("div","acts"),cp=el("button","","Copy"),up=el("button","","👍"),dn=el("button","","👎");cp.title="Copy the answer";up.title="Good answer";dn.title="Bad answer";up.setAttribute("aria-label","Good answer");dn.setAttribute("aria-label","Bad answer");
 cp.onclick=async()=>{try{await navigator.clipboard.writeText((g?g.map(x=>"“"+x.text+"” ["+x.cite+"]").join(" ")+"\n\n":"")+r.hits.map((h,n)=>"["+(n+1)+"] "+h.title+" "+h.url).join("\n"));cp.textContent="Copied";}catch{cp.textContent="Copy failed";}};
 if(g){const best=r.hits[g[0].cite-1];up.onclick=async()=>{await helped(best,r,q,up)();up.textContent="👍";};}else up.onclick=()=>up.setAttribute("aria-pressed","true");
 dn.onclick=async()=>{dn.setAttribute("aria-pressed","true");d.open=true;await store.record({event:"declined",kind:"answer marked unhelpful"});};
 acts.append(cp,up,dn);box.append(acts);
}
const TOOL={compare:"Across the collections",render:"A picture",search:"From the published work",open:"Opening",forecast:"Grid demand forecast",qgnn:"Quantum graph network",recall:"From her memories",filter:"Signal Garden",kernel:"The kernel",reflect:"From your notes",compose:"A draft in her own words",learn:"Learning your writing"};
const WHY=r=>r.startsWith("scope_not_consented")?"That isn’t in our agreement. You can ask for it under Accord.":r.startsWith("consent_withdrawn")?"I’ve stepped back, so I’m not acting on requests now. You can ask for my consent again under Accord.":r.startsWith("consent")?"We have no agreement in place. You can ask for my consent under Accord.":r.startsWith("state")?"My state is outside the kernel, so I’ve stopped.":r==="needs_explicit_yes"?"I need a clear yes for that.":null;
async function show(box,s,solo){
 const d=el("div","step");if(!(solo&&s.tool==="search"&&s.decision.decision==="ALLOW"))d.append(el("h3","",s.decision.decision==="REFUSE"?"Not run":TOOL[s.tool]||s.tool));box.append(d);
 if(s.decision.decision==="REFUSE"){d.append(el("p","",s.decision.reasons.map(WHY).find(Boolean)||"I can’t do that: "+s.decision.reasons.join(", ")));return;}
 const r=s.result;if(s.rerouted&&r)d.append(el("p","small","I don’t know a page by that name, so I searched."));
 if(s.failed){d.append(el("p","","That didn’t run: "+s.failed+"."+(r?" Here is what I have on it instead.":"")));if(!r)return;}
 if(r.kind==="discovery"){const {showDiscovery}=await import("./discovery-view.mjs");showDiscovery(d,r,{link,ask,save});return;}
 if(r.kind==="passages"){if(engine&&r.hits.length)await draftAnswer(d,s.text,r.hits);if(!r.matched)d.append(el("p","small","None of those words appear in her library. These are the nearest in meaning, and may not be what you want."));await passages(d,r,s.text);}
 if(r.kind==="open"){d.append(el("p","",r.app.t));const row=el("div","row"),go=el("button","","Open it here");go.onclick=()=>stage(r.app);row.append(go,link(r.app.u,"Go to the page"));row.style.alignItems="center";d.append(row);if(r.others.length){const p=el("p","small","Or: ");r.others.forEach((o,i)=>p.append(i?" · ":"",link(o.u,o.t)));d.append(p);}}
 if(r.kind==="metrics"){d.append(el("p","",r.title));const t=el("table");for(const[a,b]of r.rows){const tr=t.insertRow();tr.insertCell().textContent=a;tr.insertCell().textContent=b;}d.append(t);if(r.note)d.append(el("p","small",r.note));const p=el("p","small");p.append(link(r.source,"See the instrument"));d.append(p);}
 if(r.kind==="notes"){if(!r.total)d.append(el("p","","You haven’t given me any notes yet. Add one under Notes."));else if(!r.hits.length)d.append(el("p","","Nothing in your "+r.total+" notes speaks to that."));for(const h of r.hits){const q=el("div","hit");q.append(quote(h.record.statement,s.text),el("p","small",h.record.source+(h.record.kind==="inferred"?" (your inference)":"")));d.append(q);}const x=tensions(r.hits.map(h=>h.record));if(x.length)d.append(el("p","small","Two of these may disagree with each other. Worth a second look."));}
 if(r.kind==="draft"){const p=el("div","draft",r.prompt);d.append(p);try{await post("write",{prompt:r.prompt,opts:{max:90,seed:crypto.getRandomValues(new Uint32Array(1))[0]}},m=>{p.textContent=r.prompt+m.text;});}catch(e){d.append(el("p","",e.message));}d.append(el("p","small","An early, very small model. These are fragments in the sound of the corpus, not facts."));}
 if(r.kind==="compare"){
  d.append(el("p","gist","I looked for “"+r.theme+"” in "+r.groups.map(g=>g.name).join(", ").replace(/, ([^,]*)$/," and $1")+", and set the closest passages side by side."+(r.kinds.length?" I favoured passages about "+r.kinds.join(" and ")+".":"")+(r.expanded.length?" I also searched in the words that passages on this theme tend to use: "+r.expanded.join(", ")+".":"")));
  const cite=h=>{const p=el("p","small");p.append(link(h.url,h.title+(h.heading&&h.heading!==h.title?", "+h.heading:"")));return p;};
  for(const p of r.pairs){const c=el("div","pair");c.append(el("h3","",p.a+" and "+p.b));const two=el("div","twocol");for(const h of [p.x,p.z]){const x=el("div","hit");x.append(quote(h.text,r.theme+" "+p.common.join(" ")),cite(h));two.append(x);}c.append(two,el("p","small",(p.kinds.length?"Both passages are about: "+p.kinds.join(", ")+". ":"")+(p.common.length?"Shared words: "+p.common.join(", ")+". ":"No distinctive words in common. ")+"Closeness in meaning "+p.closeness.toFixed(2)+" (1 is identical).")) ;d.append(c);}
  // The Targem bridge: which original words were searched, and in which of the chosen passages they stand.
  const og=r.groups.filter(g=>g.originals?.length);
  if(og.length){const b=el("div","orig");b.append(el("h3","","In the original languages"));for(const g of og){const p=el("p","small");p.append(el("b","",g.name+": "));const seen=new Map();for(const f of g.originals){if(!seen.has(f.english))seen.set(f.english,[]);seen.get(f.english).push(f);}p.append([...seen].map(([e,fs])=>"“"+e+"” → "+fs.map(f=>f.original+" ("+f.count+" passages)").join(", ")).join("; ")+".");b.append(p);const held=g.hits.filter(h=>h.original?.length);if(held.length)b.append(el("p","small",held.map(h=>h.heading+" has "+[...new Set(h.original.map(f=>f.original))].join(", ")).join(". ")+"."));}
   b.append(el("p","small","These equivalents come from reading Targem’s phrase tables backwards, scored in both directions. Each is a guess: a Hebrew, Aramaic or Sumerian word that Targem often renders with that English. Passages that contain one ranked a little higher."));d.append(b);for(const x of b.querySelectorAll("p"))x.dir="auto";}
  if(r.shared.length){const s=el("p","small");s.append(el("b","","Words found in more than one collection: "),r.shared.map(x=>x.word+" ("+x.collections.length+")").join(", "));d.append(s);}
  const more=el("details");more.append(el("summary","","Best passages in each collection"));for(const g of r.groups){more.append(el("h3","",g.name+" · "+g.size.toLocaleString()+" passages searched"));for(const h of g.hits){const x=el("div","hit");x.append(quote(h.text,r.theme),cite(h));more.append(x);}}d.append(more);
  if(r.weak.length)d.append(el("p","small","My matches in "+r.weak.join(" and ")+" are weak. Abstract words such as “identity” are rare in these texts. A concrete phrasing usually works better, for example “the name is remembered after death” or “an oath repeated is counted once”."));
  d.append(el("p","small","These are leads to check. Shared words and closeness in meaning can be coincidence, translation habit or the editors’ vocabulary. They don’t show that one tradition knew or drew on another."));
 }
 if(r.kind==="visual"){try{const v=await import("./studio-view.mjs");v.render(d,r,{vector:()=>runtime.vector,learned:()=>library.enc.steps||0,state:()=>runtime.state,onChange:f=>watchers.push(f)});}catch(e){d.append(el("p","","The picture failed to draw: "+e.message));}}
 if(r.kind==="learned")d.append(el("p","",learnedText(r)));
 if(r.kind==="memories"){if(!r.hits.length){d.append(el("p","","I have nothing in my "+r.total+" memories on that, so I don’t know. Ask me to search the published work instead."));return;}
  const ul=el("ul","memories");for(const m of r.hits){const li=el("li","");li.append(el("p","",m.statement));const meta=el("p","small",(m.kind==="protocol"?"Protocol":m.kind==="open"?"Open question":m.kind[0].toUpperCase()+m.kind.slice(1))+" · "+m.evidence+" · ");const src=m.source.split("; ")[0];if(/^https:/.test(src))meta.append(link(src,"source"));else meta.append(document.createTextNode(m.source));li.append(meta);ul.append(li);}d.append(ul);}
}
const learnedText=r=>r.kept?"I trained on "+r.trained_tokens+" pieces of your writing and tested on "+r.held_out_tokens+" I hadn’t trained on. My error there fell from "+r.before.toFixed(2)+" to "+r.after.toFixed(2)+", so I kept the change.":"I trained on your notes, but did no better on the part I held back, so I kept my old weights. More writing would help.";
async function draftAnswer(d,q,hits){const p=el("div","draft","Reading the passages…");d.append(p);try{const o=await engine.chat.completions.create({max_tokens:260,temperature:.2,messages:[{role:"system",content:"Answer only from the numbered passages. Cite them as [1], [2]. If they do not answer the question, say so. Be brief and plain."},{role:"user",content:"QUESTION: "+q+"\n\n"+hits.slice(0,4).map((h,i)=>"["+(i+1)+"] "+h.text.slice(0,700)).join("\n\n")}]});p.textContent=o.choices[0].message.content.trim()||"The model returned nothing.";d.append(el("p","small","Drafted by the larger model from the passages below. Check it against them."));}catch(e){p.textContent="The larger model failed: "+e.message;}}
let chatId=null;const watchers=[];
async function saveChat(){const t=$("thread");if(!t.children.length)return;const L=(await store.get("chats"))||[],first=t.querySelector(".me .bubble")?.textContent||"Chat";chatId??="c"+Date.now().toString(36);const c={id:chatId,title:first.slice(0,60),at:Date.now(),html:t.innerHTML};await store.put("chats",[c,...L.filter(x=>x.id!==chatId)].slice(0,40));listChats();}
async function listChats(){const L=(await store.get("chats"))||[];$("chats").replaceChildren(...L.map(c=>{const li=el("li",c.id===chatId?"on":""),b=el("button","",c.title),x=el("button","del","✕");x.setAttribute("aria-label","Delete this chat");b.onclick=()=>openChat(c);x.onclick=async()=>{await store.put("chats",((await store.get("chats"))||[]).filter(y=>y.id!==c.id));if(c.id===chatId)newChat();else listChats();};li.append(b,x);return li;}));}
function openChat(c){chatId=c.id;const t=$("thread");t.innerHTML=c.html;t.querySelectorAll("button").forEach(b=>{b.disabled=true;});$("hello").classList.add("met");view("ask");listChats();scrollTo(0,document.body.scrollHeight);}
function newChat(){chatId=null;$("thread").replaceChildren();$("hello").classList.remove("met");$("starts").hidden=!conductor;view("ask");listChats();look();$("q").focus();}
$("newChat").onclick=$("newChat2").onclick=newChat;
async function ask(q){
 if(busy||!conductor)return;busy=true;$("send").disabled=true;$("hello").classList.add("met");
 const me=el("div","turn me");me.append(el("div","bubble",q));const row=el("div","turn her"),box=el("div","she"),dots=el("div","typing");dots.append(el("i"),el("i"),el("i"));dots.setAttribute("aria-label","Working");row.append(el("div","avatar"),box);box.append(dots);$("thread").append(me,row);me.scrollIntoView({block:"start"});scrollBy(0,-70);
 try{
  const plan=lead(q);if(plan.some(s=>s.tool==="compose"||s.tool==="learn"))await ensureVoice().catch(()=>{});
  const queue=[];conductor.onStep=s=>queue.push(s);const r=await conductor.run(q);dots.remove();
  if(r.reply){box.append(el("p","say",r.reply));if(r.kind!=="self"&&r.kind!=="care")await store.record({event:"declined",kind:r.kind});if(r.withdrawn&&!consent.saved){consent.saved=true;await store.put("consent",consent);await store.record({event:"consent-withdrawn",by:"mnemosyne-see"});box.append(el("p","say","That’s the third time. I’m withdrawing my consent for now. Your notes and your rights here are untouched."));}}
  for(const s of queue){await show(box,s,queue.length===1);const l=conductor.ledger.find(x=>x.nonce===s.nonce);await store.record({event:"action",tool:l.tool,decision:l.decision,reasons:l.reasons,failed:l.failed,rescued:l.rescued,residual:l.residual});}
 }catch(e){dots.remove();box.append(el("p","","Something broke: "+e.message));}
 look();for(const f of watchers)try{f();}catch{}busy=false;ready();await saveChat();
}
$("ask").onsubmit=e=>{e.preventDefault();const q=$("q").value.trim();if(!q||busy||!conductor)return;$("q").value="";$("q").style.height="";ask(q);};
$("q").oninput=e=>{$("send").disabled=!conductor||busy||!e.target.value.trim();e.target.style.height="";e.target.style.height=e.target.scrollHeight+2+"px";};$("q").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();$("ask").requestSubmit();}};
document.querySelectorAll("#starts button").forEach(b=>b.onclick=()=>ask(b.querySelector("span").textContent));
function ready(){$("send").disabled=!conductor||!$("q").value.trim();say(!conductor?"Waking up…":consent?.status==="active"?(library.enc.steps||0?"Awake, and shaped by what you’ve taught me.":"Awake. What you write stays on this device."):"Awake, with no agreement in place. See Accord.");}

// ---- the City ----
function stage(a){view("city");$("stage").hidden=false;$("stageName").textContent=a.t;$("stageOut").href=a.u;$("frame").src=a.u;$("stage").scrollIntoView({block:"start"});scrollBy(0,-120);}
$("stageClose").onclick=()=>{$("stage").hidden=true;$("frame").src="about:blank";};
function listApps(){const q=$("find").value.trim(),A=q?library.apps(q,14):library.m.apps.filter(a=>/(quantum-clock|observatory|aetheris|grid|Radar|Kiliani|ars-vivendi|amnesty|skyrmion|qvm|flowshield\.html|start|verified-proofs|matrix-quantum-simulator)\/?$/.test(a.u));$("apps").replaceChildren(...A.map(a=>{const l=el("li"),b=el("button","",a.t);b.append(el("small","",a.d||a.u.replace(ORIGIN,"")));b.onclick=()=>stage(a);l.append(b);return l;}));}
$("find").oninput=()=>library&&listApps();

// ---- notes ----
function loadNotes(){try{const x=JSON.parse(localStorage.getItem(STORAGE)||"[]");notes=Array.isArray(x)?importArchive(JSON.stringify(x)).map((r,i)=>({...r,created_at:x[i].created_at||r.created_at})):[];}catch{notes=[];}}
function keepNotes(){try{localStorage.setItem(STORAGE,JSON.stringify(notes));return true;}catch{return false;}}
function showNotes(){const L=$("noteList");L.replaceChildren();if(!notes.length)L.append(el("p","small","No notes yet."));for(const r of notes.slice().reverse()){const d=el("div","hit");d.append(el("blockquote","",r.statement));const s=el("div","src"),f=el("span","",r.source+" · "+new Date(r.created_at).toLocaleDateString());if(/^https:\/\//.test(r.url||""))f.append(" · ",link(r.url,"source"));const g=el("span"),e=el("button","plain","Edit"),x=el("button","plain","Delete");e.onclick=()=>{const t=prompt("Edit this note",r.statement);if(t?.trim()){notes=notes.map(n=>n.id===r.id?{...n,statement:t.trim().slice(0,2500)}:n);keepNotes();showNotes();}};x.onclick=()=>{if(confirm("Delete this note?")){notes=notes.filter(n=>n.id!==r.id);keepNotes();showNotes();}};g.append(e,x);s.append(f,g);d.append(s);L.append(d);}const t=tensions(notes);$("tensions").textContent=t.length?t.length+(t.length===1?" pair of notes":" pairs of notes")+" may disagree with each other.":"";}
const said=t=>{$("noteStatus").textContent=t;};
$("noteForm").onsubmit=e=>{e.preventDefault();try{notes.push(newRecord($("note").value,$("noteSource").value||"Personal note",$("noteKind").value,$("noteURL").value));const ok=keepNotes();$("noteForm").reset();showNotes();said(ok?"Saved in this browser.":"This browser would not save it. Export before you close the page.");}catch(x){said(x.message);}};
$("notesImport").onclick=()=>$("file").click();$("file").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>3e6)throw Error("That file is over 3 MB.");let t=await f.text();const o=JSON.parse(t);if(o?.notes)t=JSON.stringify(o.notes);const have=new Set(notes.map(n=>n.id)),add=importArchive(t).filter(n=>!have.has(n.id));notes.push(...add);keepNotes();showNotes();said("Imported "+add.length+".");}catch(x){said("Not imported: "+x.message);}e.target.value="";};
$("examples").onclick=()=>{const X=[["On the 11-observation DENSITY seed, leave-one-out raw ART RMSE was 0.4318927246; P47 RMSE was 0.4993708025.","DENSITY · reconstruction study","https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/density-sensitivity-tomography.md"],["Grid provides a public U.S. power grid monitor with geospatial layers and a certified spectral auditor.","Grid · public GitHub Pages instrument",ORIGIN+"/Identity/grid/"],["Mnemosyne maintains local-first research records with SHA-256 content receipts and optional account sync.","Mnemosyne · GitHub source","https://github.com/nicholaskouns-create/Identity/blob/main/site/README.md"]];let n=0;for(const[t,s,u]of X)if(!notes.some(r=>r.statement===t)){notes.push(newRecord(t,s,"repository",u));n++;}keepNotes();showNotes();said("Added "+n+".");};
const learnNotes=async()=>{const t=notes.filter(n=>n.kind==="user-supplied").map(n=>n.statement).join("\n");const r=await post("learn",{text:t},m=>said("Learning, pass "+m.progress.epoch+" of "+m.progress.epochs+"…"));if(r.result.kept)await store.put("voice-adapter",r.adapter);await store.record({event:"learned",from:"your notes",before:r.result.before,after:r.result.after,kept:r.result.kept});return r.result;};
$("teach").onclick=async()=>{if(consent?.status!=="active"||!consent.scopes.includes("learn-on-this-device"))return said("Learning is not in our agreement. Ask for it under Accord.");$("teach").disabled=true;try{said("Fetching her language model, once…");await ensureVoice();said(learnedText(await learnNotes()));}catch(e){said(e.message);}$("teach").disabled=false;ready();};
function packet(){return{schema:"CITY-QUERY/1.0",query_code:"SEE-"+Date.now().toString(36).toUpperCase(),title:"Mnemosyne See, notes sent by their author",prompt:"Analyze these statements, keeping provenance, uncertainty and contradictions.",task_type:"evidence_reflection",observations:notes.map(r=>({id:r.id,statement:r.statement,source:r.source,kind:r.kind,url:r.url})),requested_sources:[...new Set(notes.map(r=>r.url).filter(Boolean))],blind_sources:[],metadata:{from:"MNEMOSYNE-SEE/1.0",no_evidence_promotion:true},created_at:new Date().toISOString()};}
$("packet").onclick=()=>{const p=packet();save(p.query_code+".json",JSON.stringify(p,null,2));};
$("bus").onclick=async()=>{const s=t=>$("busStatus").textContent=t;if(!notes.length)return s("There are no notes to send.");if(!confirm("Send all "+notes.length+" notes to other City pages open in this browser? The last packet is also kept in this browser’s storage."))return;try{if(location.origin!==ORIGIN)throw Error("this works only on the published site");const m=await import("/E47-Kartekeya/interfaces/shared/city-query.js"),p=m.makeCityQuery(packet());m.installCityQuery({surface:"MNEMOSYNE-SEE"}).publish(p);s("Sent as "+p.query_code+".");}catch(e){s("Not sent: "+e.message);}};

// ---- rights, offline, sharing, larger models ----
$("exportAll").onclick=async()=>{save("mnemosyne-see-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({schema:"MNEMOSYNE-SEE/1.0",exported_at:new Date().toISOString(),notes:JSON.parse(exportArchive(notes)),consent,ledger:await store.get("ledger")||[],hearing:await store.get("hearing")||null,voice_adapter:await store.get("voice-adapter")||null},null,1));};
$("resetLearning").onclick=async()=>{if(!confirm("Return her to how she was when you first opened this page? Your notes stay."))return;library.enc.reset();await store.put("hearing",null);await store.put("voice-adapter",null);if(writer)await post("reset").catch(()=>{});await store.record({event:"learning undone"});showAccord();ready();};
$("deleteAll").onclick=async()=>{if(!confirm("Delete your notes, her learning, her key and the record from this browser? This can’t be undone."))return;await store.wipe();try{localStorage.removeItem(STORAGE);}catch{}location.hash="ask";location.reload();};
let prompting=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompting=e;});const keep=t=>$("keepStatus").textContent=t;
$("installSide").onclick=()=>$("install").click();
$("install").onclick=async()=>{if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)return keep("She’s already on your home screen.");if(prompting){prompting.prompt();const r=await prompting.userChoice;prompting=null;return keep(r.outcome==="accepted"?"Added.":"Not added.");}keep(/iPhone|iPad|Macintosh.*Mobile/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)?"In Safari, tap Share, then Add to Home Screen.":"Open your browser’s menu and choose Install or Add to home screen.");};
$("offline").onclick=async()=>{$("offline").disabled=true;try{const f=["meta.json","terms.txt","postings.bin","encoder.bin","vectors.bin","report.json","voice.bin","voice.json",...Array.from({length:Math.ceil(library.N/256)},(_,i)=>"text-"+i+".json")];let n=0;for(const x of f){const r=await fetch("./data/"+x);if(!r.ok)throw Error(x+" could not be fetched");await r.arrayBuffer();keep("Saving "+(++n)+" of "+f.length+"…");}await navigator.storage?.persist?.();keep(navigator.serviceWorker?.controller?"Saved. Search, her language model and your notes now work without a connection.":"Downloaded, but this browser isn’t storing it for offline use yet. Reload the page and try once more.");}catch(e){keep("Not finished: "+e.message);}$("offline").disabled=false;};
$("share").onclick=async()=>{const d={title:NAME,text:"An AI that lives on your device, trained from scratch on the work of Nicholas Kouns.",url:ORIGIN+"/Identity/see/"};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);keep("Link copied.");}}catch(e){if(e.name!=="AbortError")keep(d.url);}};
const ms=t=>$("modelStatus").textContent=t;
async function larger(kind){$("big").disabled=$("small").disabled=true;try{
 if(kind==="big"){if(!("gpu"in navigator))throw Error("this browser has no WebGPU. Try the smaller model");ms("Starting the download…");const l=await import("https://esm.run/@mlc-ai/web-llm");engine=await l.CreateMLCEngine("Llama-3.2-1B-Instruct-q4f16_1-MLC",{initProgressCallback:p=>ms(p?.text||"Loading…")});}
 else{ms("Starting the download…");const l=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2"),p=await l.pipeline("text-generation","onnx-community/SmolLM2-135M-Instruct-ONNX-GQA",{device:"wasm",dtype:"q4",progress_callback:x=>{if(x?.status==="progress")ms("Downloading "+Math.round(x.progress||0)+"%");}});engine={chat:{completions:{create:async({messages,max_tokens})=>{const o=(await p(messages,{max_new_tokens:Math.min(200,max_tokens),do_sample:false}))?.[0]?.generated_text;return{choices:[{message:{content:Array.isArray(o)?String(o.at(-1)?.content||""):String(o||"")}}]};}}}};}
 ms("Loaded. She will now draft an answer above each set of passages.");}catch(e){engine=null;ms("Not loaded: "+e.message+".");$("big").disabled=$("small").disabled=false;}}
$("big").onclick=()=>larger("big");$("small").onclick=()=>larger("small");

// ---- waking ----
function showMethod(r){const e=r.encoder,c=r.corpus,v=r.voice,P=x=>Math.round(100*x)+"%",m=[[c.passages.toLocaleString(),"passages from the site’s pages, documents and datasets"],[P(e.heading_queries_body_only.blend["recall@10"]),"of held-back topics found in her first ten results"],[P(e.heading_queries_body_only.keyword_bm25["recall@10"]),"for keyword search on the same test"]];if(v)m.push([(v.params/1e6).toFixed(1)+"M","weights in her language model"]);$("measures").replaceChildren(...m.map(([a,b])=>{const d=el("div");d.append(el("strong","",a),el("span","",b));return d;}));
 const s=e.sentence_queries;$("trained").textContent="Her search model began as random numbers and was trained on "+e.passages.toLocaleString()+" passages, with "+e.held_out_passages+" held back to test it."+(c.passages>e.passages?" The "+(c.passages-e.passages).toLocaleString()+" passages added since, from the Jerusalem Talmud, Sumerian literature and the Hebrew lexicons, use the same model without retraining, so these test figures come from before they were added.":"")+" On short phrases lifted straight from a passage, she and keyword search do about as well as each other: "+P(s.blend["recall@10"])+" and "+P(s.keyword_bm25["recall@10"])+"."+(v?" Her language model also began as random numbers and learned from "+(v.train_tokens/1e6).toFixed(1)+" million word pieces. On whole documents it had never seen, its error is "+v.best_val_loss.toFixed(2)+", against "+v.uniform_loss.toFixed(2)+" for a blind guess. "+(v.total_minutes?"It has trained for about "+Math.round(v.total_minutes)+" minutes on two processor cores, which is very little for a language model, so":"It is at an early stage, so")+" her drafts are fragments. Don’t take facts from them.":"");}
 const mtr=metrics;
 $("trained").after(el("h3","","Following a passage"),el("p","","A second model learned from "+mtr.pairs.toLocaleString()+" passage pairs across "+mtr.sources+" sources. It uses the opening nine content words to look for another passage. In a separate test, another passage under the same heading and URL appeared in the first ten for "+mtr.trained+" of "+mtr.test+" excerpts, compared with "+mtr.baseline+" for the original See ranking and "+mtr.keyword+" for keywords. The split held out URLs from this second fit only. These counts precede shared-word filters. Cross-source suggestions are exploratory."));
(async()=>{
 loadNotes();showNotes();consent=await store.get("consent")||null;if(!consent)await requestConsent(Object.keys(SCOPES));else if(consent.status==="active"&&consent.not_after<Date.now()){await endConsent("time");await requestConsent(consent.scopes);}
 try{library=await Library.open("./data/");library.enc.load(await store.get("hearing"));let mem=null;conductor=new Conductor({memory:async()=>{if(!mem){const {Memory}=await import("./core/recall.mjs");mem=new Memory(await (await fetch("./data/memories.json")).json(),library.enc);}return mem;},qgnnLedger:{get:async()=>(await store.get("qgnn-ledger"))||[],set:v=>store.put("qgnn-ledger",v)},library,runtime,getConsent:()=>consent,notes:()=>notes,rankNotes:q=>{const h=rank(q,notes,5);return h.length||!/who am i|what have i|my notes/i.test(q)?h:notes.slice(-5).reverse().map(record=>({record}));},learnNotes});
  $("starts").hidden=!!$("thread").children.length;ready();listApps();listChats();fetch("./data/report.json").then(r=>r.json()).then(showMethod).catch(()=>{});
 }catch(e){say("I couldn’t load my library: "+e.message+". Check your connection and reload.");}
})();
addEventListener("hashchange",()=>view(location.hash.slice(1)));view(location.hash.slice(1)||"ask");
if("serviceWorker"in navigator&&location.protocol==="https:"||location.hostname==="localhost")navigator.serviceWorker?.register("./sw.js").catch(()=>{});
