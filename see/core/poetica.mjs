// Mnemosyne Poetica: Nick Kouns's poems as a corpus of their own.
// The poems live in data/poetica/source.json and are never changed. Everything this module derives is a machine
// reading, kept apart from what Nick supplied (titles, epigraphs, prefaces, forewords) and stored in learned.json.
// Each reading carries the lines it rests on, so it can be checked against the poem.
import {words,dot,crc} from "./encoder.mjs";
import {project,STATES,BASIS,DIM} from "./kernel.mjs";

// ---- units: word, line, stanza, poem, book, collection ----
export function units(S){
 const poems=[];
 for(const c of S.collections){const books=c.books||[{key:c.id,part:c.title,poems:c.poems}];
  for(const b of books)for(const p of b.poems)poems.push({...p,collection:c.id,bookTitle:b.part||c.title,subtitle:b.subtitle||null});}
 const stanzas=[],lines=[];
 for(const p of poems)p.stanzas.forEach((s,k)=>{const id=p.id+".s"+(k+1);stanzas.push({id,poem:p.id,book:p.book,k,lines:s,text:s.join("\n"),last:k===p.stanzas.length-1});
  s.forEach((l,j)=>lines.push({id:id+".l"+(j+1),stanza:id,poem:p.id,text:l}));});
 return{poems,stanzas,lines,byId:new Map(poems.map(p=>[p.id,p]))};
}

// ---- words: a light lemma, so "shadows" and "shadow" count together; nothing cleverer than that ----
const MORE_STOP=new Set("its where through into like something everything nothing anything between once upon out over under off away back down toward towards beneath behind around without within across along more most much very what when which while whose there here then than so too just only even each every all one own yet s t ve ll re d m won don isn didn couldn can’t i’ve it’s there’s that’s".split(" "));
const KEEP_S=new Set("this is was has his its us less glass grass always across perhaps kindness stillness darkness witness nothing".split(" "));
export const lemma=w=>{w=w.replace(/[’']s$/,"").replace(/[’']$/,"");if(w.length>4&&w.endsWith("ies"))return w.slice(0,-3)+"y";if(w.length>5&&/(ch|sh|ss|x|z)es$/.test(w))return w.slice(0,-2);if(w.length>3&&w.endsWith("s")&&!w.endsWith("ss")&&!KEEP_S.has(w)&&!w.endsWith("ness"))return w.slice(0,-1);return w;};
export const content=t=>words(t).map(lemma).filter(w=>w.length>2&&!MORE_STOP.has(w)&&!/^\d+$/.test(w));

// ---- recurring motifs: words that come back across poems and books ----
export function motifs(U,{min=4,top=60}={}){
 const inPoem=new Map(),inBook=new Map(),count=new Map();
 for(const s of U.stanzas)for(const w of content(s.text)){count.set(w,(count.get(w)||0)+1);if(!inPoem.has(w)){inPoem.set(w,new Set());inBook.set(w,new Set());}inPoem.get(w).add(s.poem);inBook.get(w).add(s.book);}
 const N=U.poems.length;
 return[...inPoem].filter(([w,p])=>p.size>=min).map(([w,p])=>({word:w,poems:p.size,books:[...inBook.get(w)],count:count.get(w),spread:inBook.get(w).size,score:p.size/N*Math.log(1+inBook.get(w).size)}))
  .sort((a,b)=>b.score-a.score).slice(0,top);
}

// ---- metaphor: figurative predications, each with its line. The literal line is kept beside the mapping. ----
// Patterns (all machine-derived except the title, which is Nick's own form "This X, My Y"):
//  title      This X, My Y            X is named as Y           (author-supplied)
//  copula     X is (a) Y              X said to be Y
//  simile     X ... like (a) Y / as A as Y
//  apposition X, a Y                  Y set beside X
//  becoming   X becomes / turns to / turns into Y
const ART="(?:a|an|the|my|your|our|its|his|her|their)\\s+";
const PAT=[
 ["copula",new RegExp(`\\b([a-z’]+)\\s+(?:is|was|are|were)\\s+(?:not\\s+)?(?:${ART})?(?:[a-z]+\\s+)?([a-z’]+)`,"gi")],
 ["simile",new RegExp(`\\b([a-z’]+)[^.;—]{0,40}?\\blike\\s+(?:${ART})?(?:[a-z]+\\s+)?([a-z’]+)`,"gi")],
 ["simile",new RegExp(`\\bas\\s+([a-z]+)\\s+as\\s+(?:${ART})?([a-z’]+)`,"gi")],
 ["apposition",new RegExp(`\\b([a-z’]+),\\s+(?:a|an)\\s+(?:[a-z]+\\s+)?([a-z’]+)`,"gi")],
 ["becoming",new RegExp(`\\b([a-z’]+)\\s+(?:becomes?|became|turns?\\s+(?:to|into)|turned\\s+(?:to|into))\\s+(?:${ART})?(?:[a-z]+\\s+)?([a-z’]+)`,"gi")]];
const OK=w=>{const l=lemma(w.toLowerCase());return l.length>2&&!MORE_STOP.has(l)&&content(l).length>0;};
export function metaphors(U){
 const edges=[];
 for(const p of U.poems){const m=p.title.match(/^This ([^,]+), My (.+)$/);if(m)edges.push({type:"title",from:lemma(m[1].toLowerCase()),to:lemma(m[2].toLowerCase().split(" ").pop()),poem:p.id,line:p.title,source:"author"});}
 for(const s of U.stanzas){const sentence=s.lines.join(" ");
  for(const[type,re]of PAT){re.lastIndex=0;let m;while((m=re.exec(sentence))){const a=m[1],b=m[2];if(!OK(a)||!OK(b)||lemma(a.toLowerCase())===lemma(b.toLowerCase()))continue;
   const line=s.lines.find(l=>l.toLowerCase().includes(b.toLowerCase()))||s.lines[0];
   edges.push({type,from:lemma(a.toLowerCase()),to:lemma(b.toLowerCase()),poem:s.poem,stanza:s.id,line,literal:sentence.slice(Math.max(0,m.index-20),m.index+m[0].length+20).trim(),source:"machine"});}}}
 return edges;
}
// The graph: nodes are words, edges grouped by pair with every line that supports them.
export function graph(edges){const g=new Map();for(const e of edges){const k=e.from+"→"+e.to;if(!g.has(k))g.set(k,{from:e.from,to:e.to,types:new Set(),author:false,evidence:[]});const x=g.get(k);x.types.add(e.type);x.author||=e.source==="author";x.evidence.push({poem:e.poem,line:e.line,type:e.type});}
 return[...g.values()].map(x=>({...x,types:[...x.types],weight:x.evidence.length}));}

// ---- transitions: how a poem moves from stanza to stanza. Named dimensions, each with the words that drive it.
// This is not sentiment: it counts what the poem is made of (light, dark, loss, holding, motion, person, tense, turns).
export const LEX={
 light:"light glow flame fire dawn morning sun star lantern ember spark bright shine radiance gold golden candle beam flicker".split(" "),
 dark:"dark darkness shadow night dusk gloom smoke shroud black".split(" "),
 loss:"lost loss grief mourning gone absence empty fade faded vanish death dust forgotten forget slipped couldn stilled".split(" "),
 holding:"hold held holding carry carried keep kept gather stay remain endure root rooted tether thread whole bound".split(" "),
 motion:"walk step move run rise fall drift turn reach follow stretch flow journey path road".split(" "),
 breath:"breath breathe breathing inhale exhale lung air".split(" "),
 silence:"silence silent quiet still stillness hush hum".split(" ")};
const LEXS=Object.fromEntries(Object.entries(LEX).map(([k,v])=>[k,new Set(v.map(lemma))]));
const TURN=/^(but|still|yet|and yet|now|even|though|instead|and in|in this|in that|there)\b/i;
export function profile(text){const w=content(text),n=w.length||1,d={};for(const k in LEXS){const hit=w.filter(x=>LEXS[k].has(x));d[k]={share:hit.length/n,words:[...new Set(hit)]};}
 const raw=words(text);d.person={i:raw.filter(x=>x==="i"||x==="me"||x==="my").length,we:(text.match(/\b(we|us|our)\b/gi)||[]).length,you:(text.match(/\b(you|your)\b/gi)||[]).length,they:(text.match(/\b(they|them|their)\b/gi)||[]).length};
 d.past=(text.match(/\b(was|were|had|did|\w+ed)\b/gi)||[]).length;d.turn=(text.trim().match(TURN)||[null])[0];return d;}
export function transitions(U,poemId){const p=U.byId.get(poemId),st=U.stanzas.filter(s=>s.poem===poemId),P=st.map(s=>profile(s.text)),steps=[];
 for(let i=1;i<P.length;i++){const ch=[];for(const k in LEX){const d=P[i][k].share-P[i-1][k].share;if(Math.abs(d)>=.05)ch.push({dimension:k,change:+d.toFixed(2),words:d>0?P[i][k].words:P[i-1][k].words});}
  steps.push({from:st[i-1].id,to:st[i].id,turn:P[i].turn,changes:ch.sort((a,b)=>Math.abs(b.change)-Math.abs(a.change))});}
 return{poem:p.id,title:p.title,stanzas:st.map((s,i)=>({id:s.id,turn:P[i].turn,...Object.fromEntries(Object.keys(LEX).map(k=>[k,+P[i][k].share.toFixed(3)]))})),steps};}

// ---- structure: the invariant grammar Σ → Γ → Λ → Ψ → Ωₑ → α read as stanza roles. A machine reading, with its cues.
// Σ aggregate: the opening image. Ψ evolve: a stanza that turns ("But", "Still", "Yet", "Now").
// Ωₑ resolve: a closing that names what the poem has found ("In this …", "And in that …", "there is …").
// α reinitialize: a close that opens again ("begin", "again", "new", "forward", "next", "dawn").
// Γ and Λ (normalize, contract) have no cue word; they are not assigned, rather than guessed.
const RESOLVE=/^(and )?(in (this|that|these|its|their|the)\b|there(’s| is| was)\b|and in\b|for in\b)/i, REOPEN=/\b(begin|beginning|again|new|forward|next|dawn|step|becoming|return)\b/i;
export function structure(U,poemId){const st=U.stanzas.filter(s=>s.poem===poemId);
 return st.map((s,i)=>{const first=s.lines[0],roles=[],cues=[];
  if(i===0){roles.push("Σ");cues.push("opening stanza");}
  const t=first.match(TURN);if(i>0&&t&&!RESOLVE.test(first)){roles.push("Ψ");cues.push("turns on “"+t[0]+"”");}
  if(i===st.length-1&&st.length>1&&RESOLVE.test(first)){roles.push("Ωₑ");cues.push("resolves: “"+first+"”");}
  if(i===st.length-1){const m=s.text.match(REOPEN);if(m){roles.push("α");cues.push("opens again on “"+m[0]+"”");}}
  return{id:s.id,roles,cues};});}

// ---- relations across poems, in her 47-dimensional search space ----
export function vectors(U,enc){return new Map(U.poems.map(p=>[p.id,enc.query(p.title+"\n"+p.text)]));}
export function relations(U,V,{top=40,across=true}={}){const P=U.poems,out=[],cw=new Map(P.map(p=>[p.id,new Set(content(p.text))]));
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){if(across&&P[i].book===P[j].book)continue;const s=dot(V.get(P[i].id),V.get(P[j].id)),A=cw.get(P[i].id),shared=[...cw.get(P[j].id)].filter(w=>A.has(w));out.push({a:P[i].id,b:P[j].id,closeness:s,shared});}
 return out.sort((x,y)=>y.closeness-x.closeness).slice(0,top);}

// ---- spectral contraction on the motif graph (the anchored step from mnemosyne-semantic-run.cjs) ----
// ρ₍ₙ₊₁₎ = (1−κ)(I−εL)ρₙ + κρ₀, ε = min(0.15, 0.5/d_max). κ = 0 is Mnemosyne's original step.
export function spectral(state,edges,{steps=32,keep=.2}={}){const nodes=new Set(state.keys());for(const e of edges){nodes.add(e.a);nodes.add(e.b);}
 let r=new Map([...nodes].map(k=>[k,state.get(k)||0]));const deg=new Map([...nodes].map(k=>[k,0]));for(const{a,b,weight}of edges){deg.set(a,deg.get(a)+weight);deg.set(b,deg.get(b)+weight);}
 const dm=Math.max(0,...deg.values()),eps=dm?Math.min(.15,.5/dm):0;
 for(let n=0;n<steps;n++){const x=new Map(r);for(const{a,b,weight}of edges){const f=eps*weight*(r.get(a)-r.get(b));x.set(a,x.get(a)-f);x.set(b,x.get(b)+f);}if(keep>0)for(const k of nodes)x.set(k,(1-keep)*x.get(k)+keep*(state.get(k)||0));r=x;}
 return{state:r,epsilon:eps,keep};}

// ---- the E47 carrier, used explicitly ----
// Encoding: a stanza x ∈ ℝ¹²⁵. Each content word w adds idf(w) to coordinate crc("p"+w) mod 125 of the product basis
// |m₁,m₂,m₃⟩ (index 25(2−m₁)+5(2−m₂)+(2−m₃)). P is the orthogonal projector onto E₄₇ = ker K. What survives is Px;
// the share that survives is ‖Px‖²/‖x‖². A word's own share depends only on which basis state it hashes to.
export const slot=w=>crc("p"+w)%STATES;
export function carrier(text,idf){const x=new Float64Array(STATES);for(const w of content(text))x[slot(w)]+=idf?.(w)??1;return x;}
export function survives(x){const p=project(x);let a=0,b=0;for(let i=0;i<STATES;i++){a+=p[i]*p[i];b+=x[i]*x[i];}return{kept:b?a/b:0,projected:p};}


// ---- word-family placement: the E47 carrier built so that projection keeps meaning ----
// 47 families of the poems' own words, one for each orthonormal direction of E₄₇ (BASIS[k]). Every other word goes to
// one of the 78 orthonormal directions outside E₄₇ (COMPLEMENT), chosen by hash. P then keeps exactly the family part.
export const COMPLEMENT=(()=>{const C=[],all=[...BASIS];for(let e=0;e<STATES&&C.length<STATES-DIM;e++){const x=new Float64Array(STATES);x[e]=1;const p=project(x);for(let i=0;i<STATES;i++)x[i]-=p[i];
 for(let r=0;r<2;r++)for(const b of [...all,...C]){let s=0;for(let i=0;i<STATES;i++)s+=b[i]*x[i];for(let i=0;i<STATES;i++)x[i]-=s*b[i];}
 let n=0;for(const v of x)n+=v*v;n=Math.sqrt(n);if(n>1e-8){for(let i=0;i<STATES;i++)x[i]/=n;C.push(x);}}return C;})();
// Spherical k-means on the words' own vectors (her encoder's 47-d reading of each word), seeded deterministically.
export function families(vocab,vec,k=DIM,iters=30,seed=""){const V=vocab.map(vec),n=V.length,d=V[0].length,cen=[];let best=0;
 for(let i=1;i<n;i++)if(crc(seed+vocab[i])<crc(seed+vocab[best]))best=i;cen.push(Float64Array.from(V[best]));
 while(cen.length<k){let far=-1,fv=Infinity;for(let i=0;i<n;i++){let m=-Infinity;for(const c of cen)m=Math.max(m,dot(V[i],c));if(m<fv){fv=m;far=i;}}cen.push(Float64Array.from(V[far]));}
 let lab=new Int32Array(n);for(let t=0;t<iters;t++){for(let i=0;i<n;i++){let b=0,bv=-Infinity;for(let c=0;c<k;c++){const s=dot(V[i],cen[c]);if(s>bv){bv=s;b=c;}}lab[i]=b;}
  for(let c=0;c<k;c++){const m=new Float64Array(d);let z=0;for(let i=0;i<n;i++)if(lab[i]===c){for(let j=0;j<d;j++)m[j]+=V[i][j];z++;}if(z){let q=0;for(const x of m)q+=x*x;q=Math.sqrt(q)||1;cen[c]=m.map(x=>x/q);}}}
 const map=new Map(vocab.map((w,i)=>[w,lab[i]]));return{map,members:Array.from({length:k},(_,c)=>vocab.filter((w,i)=>lab[i]===c))};}
export function placed(text,fam,idf){const x=new Float64Array(STATES);for(const w of content(text)){const a=idf?.(w)??1,f=fam.get(w),v=f===undefined?COMPLEMENT[crc("q"+w)%COMPLEMENT.length]:BASIS[f%DIM];for(let i=0;i<STATES;i++)x[i]+=a*v[i];}return x;}

// ---- associations nobody supplied: stanzas from different books that sit close in meaning but share no content word ----
export function unsupplied(U,enc,{top=20}={}){const S=U.stanzas,v=S.map(s=>enc.query(s.text)),cw=S.map(s=>new Set(content(s.text))),out=[];
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){if(S[i].book===S[j].book)continue;let shared=0;for(const w of cw[j])if(cw[i].has(w)){shared++;break;}if(shared)continue;const c=dot(v[i],v[j]);if(c>.55)out.push({a:S[i].id,b:S[j].id,closeness:c});}
 return out.sort((x,y)=>y.closeness-x.closeness).slice(0,top);}

// ---- the view's entry point: everything about one poem, with the author's material and the machine's kept apart ----
export class Poetica{
 constructor(source,learned){this.S=source;this.L=learned;this.U=units(source);}
 static async open(get){const[s,l]=await Promise.all([get("poetica/source.json","json"),get("poetica/learned.json","json")]);return new Poetica(s,l);}
 find(q){const t=String(q||"").toLowerCase();const P=this.U.poems;
  return P.find(p=>t.includes(p.title.toLowerCase()))||P.find(p=>p.title.toLowerCase().includes(t.replace(/^(show|read|open)( me)?( the poem)? /,"").trim()))||null;}
 book(key){return this.U.poems.filter(p=>p.book===key);}
 poem(id){const p=this.U.byId.get(id);if(!p)return null;const L=this.L,k=L.poems[id]||{};
  const author={title:p.title,epigraph:p.epigraph,book:p.bookTitle,subtitle:p.subtitle,role:p.role||null,preface:L.author.prefaces[p.book]||null,credential:L.author.credentials[id]||null,method:L.author.method};
  return{poem:p,author,machine:{motifs:k.motifs||[],metaphors:(L.metaphors||[]).filter(e=>e.evidence.some(x=>x.poem===id)),structure:structure(this.U,id),transitions:transitions(this.U,id),near:k.near||[],intertext:k.intertext||[],art:k.art||[]}};}
}
