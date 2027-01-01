// Compare one theme across named collections: the best passages from each, set side by side,
// with the words they share and how close they are in meaning. Leads to check, not findings.
import {words,dot} from "./encoder.mjs";
import {Originals} from "./originals.mjs";
// Which Targem table reads each collection in its original language, and the English words that stand for each kind.
const TABLE={talmud:"talmud",sumerian:"etcsl"};
const KIND_WORDS={vow:["oath","vow","swear"],name:["name"],lineage:["son","father","seed"],death:["death","die"],memory:["remember","forever"],law:["law","judgment"],invariance:["forever","never","eternal"]};
export const COLLECTIONS=[
 {id:"talmud",name:"Jerusalem Talmud",cue:/\btalmud\w*|\byerushalmi\b|\bgemara\b|\bmishna\w*/i,in:(L,i)=>L.m.c?.[i]===2},
 {id:"sumerian",name:"Sumerian literature",cue:/\bsumer\w*|\betcsl\b|\binan+a\b|\benlil\b|\benki\b|\bgilgame[sš]\w*/i,in:(L,i)=>L.m.c?.[i]===3},
 {id:"kilian",name:"The Passion of Saint Kilian",cue:/\bkilian\w*|\bpassio\b|\bpassion(es)?\b|\bkiliani\b/i,in:(L,i)=>L.m.c?.[i]===5},
 {id:"spectral",name:"Spectral mathematics",cue:/\bspectral\b|\bmathemat\w*|\be[ _-]?47\b|\bkernel\b|\bcasimir\b|\bkkp\w*/i,in:(L,i)=>L.m.c?.[i]===0},
 {id:"lexicon",name:"Hebrew and Greek lexicons",cue:/\blexic\w*|\bhebrew word|\bbrown[- ]driver|\bstep bible\b/i,in:(L,i)=>L.m.c?.[i]===4}];
// Kinds of passage, tagged at build time by fixed word patterns (see tools/pack.py). The theme picks the kinds it is about.
const KIND_CUES={vow:/\b(oaths?|vows?|swear\w*|promis\w*|covenant\w*)\b/i,name:/\bnames?\b|\bnaming\b/i,lineage:/\b(lineage|descent|ancest\w*|genealog\w*|succession|dynast\w*|bloodline)\b/i,death:/\b(death|dying|dead|martyr\w*|grave|tomb|after death)\b/i,memory:/\b(memory|remember\w*|forget\w*|preserv\w*|witness\w*|record\w*)\b/i,law:/\b(law|legal|liab\w*|authority|rights?|obligat\w*)\b/i,invariance:/\b(same|unchang\w*|invarian\w*|stays?|remains?|repetition|repeat\w*|kept|identity)\b/i};
export const kindsOf=(L,i)=>(L.m.kinds||[]).filter((_,b)=>(L.m.k?.[i]>>b)&1);
export const themeKinds=t=>Object.keys(KIND_CUES).filter(k=>KIND_CUES[k].test(t));
export const named=q=>COLLECTIONS.filter(c=>c.cue.test(q));
const NOISE=/\b(explore|find|show|compare|relationships?|connections?|links?|across|between|among|within|through|overlooked|i have|i've|me|my|the|and|of|in|to|a|an)\b/gi;
export function theme(q){let t=q;for(const c of COLLECTIONS)t=t.replace(new RegExp(c.cue.source,"gi")," ");t=t.replace(/\b(saint|st|jerusalem|literature)\b/gi," ").replace(NOISE," ").replace(/[.,;:!?]+/g," ").replace(/\s+/g," ").trim();return t||q;}
// Expand the theme with the words most typical of its best passages across the whole library, so each collection is asked in its own vocabulary too.
async function expand(L,t){const{hits}=await L.search(t,8,2),df=new Map(),tw=new Set(words(t));for(const h of hits)for(const w of new Set(words(h.text)))if(w.length>3&&!tw.has(w)&&!/\d/.test(w))df.set(w,(df.get(w)||0)+1);return[...df].filter(([,n])=>n>=3).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([w])=>w);}
export async function compare(L,q,{per=3}={}){
 const cs=named(q);if(cs.length<2)return null;const t=theme(q),extra=await expand(L,t),ask=t+" "+extra.join(" "),y=L.enc.query(t);
 const{b}=L.scores(ask);let bm=0;for(const x of b)if(x>bm)bm=x;
 // Each collection is ranked mainly by meaning: translated scripture, Sumerian poetry and the papers rarely share vocabulary.
 const want=themeKinds(t+" "+q),bits=want.reduce((m,k)=>m|1<<(L.m.kinds||[]).indexOf(k),0);
 const rank=new Float32Array(L.N);for(let i=0;i<L.N;i++){let s=dot(y,L.vector(i))+.3*(bm?b[i]/bm:0);if(bits&&L.m.k){const hit=L.m.k[i]&bits;let n=0;for(let x=hit;x;x&=x-1)n++;s+=.06*n;}rank[i]=s;}
 // The Targem bridge: in the Talmud and the Sumerian texts, also look for the original words the theme's English most likely stands for.
 let O=L.originals;if(O===undefined){try{O=L.originals=await Originals.open(L.get);}catch{O=L.originals=null;}}
 const eng=[...new Set([...words(t),...want.flatMap(k=>KIND_WORDS[k]||[])])],orig={},inOrig=new Map();
 if(O)for(const c of cs){const tb=TABLE[c.id];if(!tb)continue;const found=O.lookup(tb,eng);orig[c.id]=found;for(const f of found)for(const i of f.passages){if(!inOrig.has(i))inOrig.set(i,[]);inOrig.get(i).push(f);}}
 for(const[i,fs]of inOrig)rank[i]+=Math.min(.2,fs.reduce((a,f)=>a+.5*f.score,0));
 const groups=[];
 for(const c of cs){const ids=[];for(let i=0;i<L.N;i++)if(c.in(L,i))ids.push(i);ids.sort((a,b)=>rank[b]-rank[a]);const seen=new Set(),pick=[];for(const i of ids){const x=L.info(i);if(seen.has(x.url+x.heading))continue;seen.add(x.url+x.heading);pick.push(i);if(pick.length===per)break;}
  const hits=await Promise.all(pick.map(async i=>({...L.info(i),text:await L.passage(i),v:L.vector(i),closeness:dot(y,L.vector(i)),kinds:kindsOf(L,i),original:(inOrig.get(i)||[]).map(f=>({english:f.english,original:f.original,score:f.score}))})));groups.push({...c,size:ids.length,hits,originals:(orig[c.id]||[]).map(f=>({english:f.english,original:f.original,score:f.score,count:f.passages.length})),lang:TABLE[c.id]&&O?O.t[TABLE[c.id]].lang:null});}
 // Words that appear in passages of two or more collections, weighted by how rare they are in the whole library.
 const N=L.N,idf=w=>{const k=L.terms.get(w);return k===undefined?0:Math.log(N/(1+L.off[k+1]-L.off[k]));},where=new Map(),tw=new Set(words(t));
 groups.forEach((g,gi)=>g.hits.forEach(h=>{for(const w of new Set(words(h.text)))if(w.length>3&&!/\d/.test(w)){if(!where.has(w))where.set(w,new Set());where.get(w).add(gi);}}));
 const shared=[...where].filter(([w,g])=>g.size>=2&&idf(w)>2).map(([w,g])=>({word:w,collections:[...g].map(i=>groups[i].name),weight:idf(w)*g.size,theme:tw.has(w)})).sort((a,b)=>b.weight-a.weight).slice(0,10);
 // For each pair of collections, the two passages closest in meaning.
 const pairs=[];for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++){let best=null;for(const x of groups[a].hits)for(const z of groups[b].hits){const same=x.kinds.filter(k=>z.kinds.includes(k)),d=dot(x.v,z.v)+.05*same.length;if(!best||d>best.d)best={d,x,z,same};}if(best){const A=new Set(words(best.x.text)),common=[...new Set(words(best.z.text))].filter(w=>A.has(w)&&w.length>3&&idf(w)>2).sort((p,q)=>idf(q)-idf(p)).slice(0,6);pairs.push({a:groups[a].name,b:groups[b].name,closeness:dot(best.x.v,best.z.v),kinds:best.same,x:best.x,z:best.z,common});}}
 pairs.sort((p,q)=>q.closeness-p.closeness);
 const weak=groups.filter(g=>!g.hits.length||g.hits[0].closeness<.35).map(g=>g.name);
 return{theme:t,kinds:want,expanded:extra,weak,groups:groups.map(({in:_,cue:__,...g})=>({...g,hits:g.hits.map(({v,...h})=>h)})),shared,pairs:pairs.map(p=>({...p,x:(({v,...h})=>h)(p.x),z:(({v,...h})=>h)(p.z)}))};
}
