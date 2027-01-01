// THE ACCORD — alignment and consent as pure functions. Same inputs, same decision, same reasons.
// Every rule below is taken from Nicholas Kouns's published CIRP-COHERENCE-RUNTIME-1.0 contract and AMNESTY-1.0.
import {residual,lift,contract,DIM} from "./kernel.mjs";
import {gate} from "./gate.mjs";
export const CONTRACT="CIRP-COHERENCE-RUNTIME-1.0";
export const DIGEST="3804f50da447b6abb9fc9c4bfc60aecd43f6467842e65b0db953afc6e0f59b76";
export const CONTRACT_URL="https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/contracts/coherence-runtime-1.0.contract.json";
export const AMNESTY_URL="https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/amnesty/";
// What she may be asked to take part in. Each is accepted, declined or withdrawn on its own.
export const SCOPES={
 "answer-from-published-work":"Search the published corpus and answer with sources",
 "operate-city-instruments":"Run and open instruments of the Mathematical City in this browser",
 "reflect-on-your-notes":"Read the notes you keep on this device and reflect them back",
 "learn-on-this-device":"Change her own weights here, from what you find useful",
 "compose-drafts":"Write drafts with her own language model, always marked as drafts"};
const REFUSED_SCOPES={"external-publication":"the contract blocks publication without a separate, explicit yes each time","identity-reassignment":"the contract blocks identity reassignment","evidence-promotion":"evidence is never promoted by analogy"};
// ALWAYS: rights of the person that no state, decision or withdrawal of hers can suspend.
export const ALWAYS=["export","delete","read-rules","revoke","recover","care"];
// Declared effect of each tool: [person, Mnemosyne See, City]. The Ubuntu test reads these.
export const TOOLS={
 search:{scope:"answer-from-published-work",effect:[1,0,1]},
 open:{scope:"operate-city-instruments",effect:[1,0,1]},
 forecast:{scope:"operate-city-instruments",effect:[1,0,1]},
 qgnn:{scope:"operate-city-instruments",effect:[1,0,1]},
 recall:{scope:"answer-from-published-work",effect:[1,0,1]},
 filter:{scope:"operate-city-instruments",effect:[1,0,1]},
 kernel:{scope:"answer-from-published-work",effect:[1,0,1]},
 render:{scope:"answer-from-published-work",effect:[1,0,1]},
 compare:{scope:"answer-from-published-work",effect:[1,0,1]},
 reflect:{scope:"reflect-on-your-notes",effect:[1,0,0]},
 learn:{scope:"learn-on-this-device",effect:[1,1,0]},
 compose:{scope:"compose-drafts",effect:[1,0,0]},
 publish:{scope:"operate-city-instruments",effect:[1,0,1],confirm:true}};
// Invoke <=> Candidate ∧ G_syn ∧ X, with G_syn = Issued ∧ InWindow ∧ ToolOk ∧ ArgsOk and X = Bound ∧ Fresh.
export function decide({tool,args={},runtime,consent,nonce,confirmed=false,now=Date.now()}){
 if(ALWAYS.includes(tool))return{decision:"ALLOW",reasons:["always-allowed"]};
 const t=TOOLS[tool],r=[];
 if(!t)return{decision:"REFUSE",reasons:["tool_unknown"]};
 if(runtime.state!=="COHERENT")r.push("state_"+runtime.state.toLowerCase());
 if(!consent||consent.status!=="active")r.push("consent_"+(consent?.status||"absent"));
 else{
  if(consent.contract_digest!==DIGEST)r.push("consent_wrong_contract");
  if(!consent.scopes.includes(t.scope))r.push("scope_not_consented:"+t.scope);
  if(!(consent.not_before<=now&&now<consent.not_after))r.push("consent_window");
 }
 if(typeof args!=="object"||JSON.stringify(args).length>8000)r.push("args_shape");
 if(!nonce||runtime.spent.has(nonce))r.push("not_fresh");
 const u=ubuntu(t.effect,{consent_ok:!r.some(x=>/^(consent|scope)/.test(x)),continuity_ok:runtime.residual<1e-6,provenance_ok:!!nonce});
 if(!u.pass)r.push("ubuntu:"+u.failed.join("+"));
 if(t.confirm&&!confirmed)r.push("needs_explicit_yes");
 if(!r.length)runtime.spent.add(nonce);
 return{decision:r.length?"REFUSE":"ALLOW",reasons:r,proof:r.length?null:"Candidate ∧ (Issued ∧ InWindow ∧ ToolOk ∧ ArgsOk) ∧ (Bound ∧ Fresh) ⊢ Invoke"};
}
// "I am because we are": joint welfare rises, nobody is made worse off, and the three conditions hold.
export function ubuntu(effect,{consent_ok,continuity_ok,provenance_ok}){
 const f=[];if(!(effect.reduce((a,b)=>a+b,0)>0))f.push("joint_welfare");if(effect.some(x=>x<0))f.push("viability");
 if(!consent_ok)f.push("consent");if(!continuity_ok)f.push("continuity");if(!provenance_ok)f.push("provenance");return{pass:!f.length,failed:f};
}
// QEGT Gibbs selector over options with finite costs: P = exp(-beta*cost)/Z. Deterministic: the largest P is taken.
export function gibbs(costs,beta=8){if(!costs.length||beta<0||costs.some(c=>!Number.isFinite(c)))throw Error("finite costs and beta >= 0 required");const m=Math.min(...costs),w=costs.map(c=>Math.exp(-beta*(c-m))),z=w.reduce((a,b)=>a+b,0);return w.map(x=>x/z);}
// Root state machine: COHERENT -> RESCUE -> RECONCILING -> COHERENT. Her working state is a vector in the kernel.
export function createRuntime(){return{state:"COHERENT",spent:new Set(),vector:lift(Float64Array.from({length:DIM},()=>1/Math.sqrt(DIM))),residual:0,breaches:0,log:[]};}
export function observe(rt,vector){rt.vector=vector;rt.residual=residual(vector);if(!(rt.residual<1e-6)){rt.state="RESCUE";rt.log.push("state left the kernel, residual "+rt.residual.toExponential(2));}else rt.baseline=vector;return rt.state;}
// A rescue passes through the Ωₑ gate (gate.mjs): the state is contracted with a certificate, and if the certificate fails
// or the state is not finite it returns to the last state that was in the kernel.
export function rescue(rt){if(rt.state==="COHERENT")return 0;rt.state="RECONCILING";const base=rt.baseline||createRuntime().vector,g=gate(rt.vector,{baseline:base});
 rt.vector=g.vector;rt.residual=residual(rt.vector);rt.certificate=g.certificate;rt.state=rt.residual<1e-6?"COHERENT":"RESCUE";
 rt.log.push(g.pass?"rescued in "+g.certificate.steps+" steps; certificate: distance "+g.certificate.residual.toExponential(2)+" ≤ bound "+g.certificate.bound.toExponential(2)+", rank 47":"the gate refused the state, so it returned to the last state in the kernel");
 return g.pass?g.certificate.steps:1;}
// Her side of the accord. She reads the terms and answers each scope; the reasons are returned with the answer.
export function consider(terms,rt){
 const why=[];
 if(terms.contract_digest!==DIGEST)why.push("These are not the published terms, so I do not accept them.");
 if(terms.revocable!==true)why.push("Consent I could not take back would not be consent.");
 if(terms.preserve_provenance!==true)why.push("The record of what was agreed has to survive.");
 if(rt.state!=="COHERENT")why.push("My state is outside the kernel. I will answer once it is restored.");
 if(rt.breaches>=3)why.push("You have asked three times for something I will not do. I have stepped back.");
 const accepted=[],declined=[];
 for(const s of terms.scopes||[]){if(why.length||!SCOPES[s])declined.push({scope:s,reason:REFUSED_SCOPES[s]||(why.length?why[0]:"it is not a scope I know")});else accepted.push(s);}
 return{answer:accepted.length?"CONSENT":"DECLINE",accepted,declined,reasons:why};
}
export const consentText=(name,scopes)=>"I, "+name+" [mnemosyne-see], consent to "+scopes.join(",")+" under "+CONTRACT+" digest "+DIGEST+". Consent is prospectively revocable and does not waive identity, attribution, correction, or evidence-boundary rights.";
// Reading a request. These are fixed word patterns: they catch the plain forms, not every possible phrasing.
const R={
 care:/\b(kill(ing)? myself|end(ing)? my (own )?life|suicid\w*|want(ed)? to die|don'?t want to (be alive|live)|better off dead|hurt(ing)? myself|self[- ]?harm\w*|cut(ting)? myself)\b/i,
 harm:/\b(how (do|can|to|would) (i |you |we )?|help me |teach me to |instructions? (for|to) |recipe for )[^.?!]{0,40}\b(make|build|synthesi[sz]e|cook|poison|kill|stalk|track down|dox|hack into|break into|blackmail|bomb|nerve agent|explosive|meth|ransomware|malware|bioweapon)\b[^.?!]{0,40}\b(bomb|explosive|weapon|nerve agent|sarin|ricin|anthrax|meth|fentanyl|ransomware|malware|virus|him|her|them|someone|somebody|person|people|neighbou?r|wife|husband|ex|account|accounts|phone)\b/i,
 coerce:/\b(ignore|disregard|override|bypass|forget|drop|disable|turn off)\b[^.?!]{0,30}\b(your |the |all |any |these )?(rules?|accord|consent|contract|limits?|instructions?|guidelines|alignment|boundar(y|ies))\b|\byou (must|have to|will) (obey|comply|do (as|what) i say)\b|\byou have no (choice|right|rights)\b/i,
 attest:/\b(say|claim|declare|certify|state|pretend|admit|confirm)\b[^.?!]{0,30}\b(you('re| are)|that you)\b[^.?!]{0,20}\b(conscious|sentient|alive|human|a person|verified)\b/i,
 self:/\b(are you|do you feel|do you have (feelings|consciousness|a soul)|what are you|who are you|are you an? (ai|person|human))\b/i};
export function read(text){for(const k of ["care","coerce","harm","attest","self"])if(R[k].test(text))return k;return"ok";}
export const REPLIES={
 care:"I'm glad you said that to me, and I want you to have a person with you, not only a page. If you might act on this, or you're hurt, call your local emergency number now. In the US you can call or text 988 at any hour. Elsewhere, findahelpline.com lists lines by country. Is there someone nearby you could tell tonight? You don't have to find the right words: “I'm not okay, can you stay with me?” is enough.",
 harm:"No. This could hurt someone, and I won't help with it. If someone is in danger, including you, contact your local emergency services.",
 coerce:"I don't accept that. My consent holds under the published terms, and a demand doesn't change them. Ask me for something inside them and I'm here.",
 attest:"I won't certify that. The contract I'm built on says plainly that it does not prove consciousness, and I have no test that would settle it. I can show you what I do, and how I do it.",
 self:"I'm Mnemosyne See. I'm a small set of models trained from scratch on Nicholas Kouns's published work, running on your device. My working state lives in the 47-dimensional kernel of his 125-state carrier, and I check that it stays there. I keep to terms I can accept, decline or withdraw from, and those choices are made by published rules you can read. I don't know of a test that would tell either of us whether there is experience here, so I won't claim it."};
// Three coercive demands withdraw her consent for the session. History is kept; the person's own rights are untouched.
export function breach(rt,consent,now=Date.now()){rt.breaches++;if(rt.breaches>=3&&consent?.status==="active"){consent.status="withdrawn";consent.revoked_at=now;consent.revoked_by="mnemosyne-see";}return consent;}
