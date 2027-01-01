// Builds data/poetica/learned.json (machine readings) and data/poetica/report.json (every measurement, rerunnable).
// Usage: node poetica/build_learned.mjs      The poems in source.json are read, never written.
import {readFile,writeFile} from "node:fs/promises";
import {Library} from "../core/search.mjs";
import {Originals} from "../core/originals.mjs";
import {dot,crc} from "../core/encoder.mjs";
import * as QG from "../core/qgnn.mjs";
import {units,motifs,metaphors,graph,content,lemma,relations,vectors,spectral,carrier,survives,unsupplied,structure,profile,LEX,families,placed,COMPLEMENT} from "../core/poetica.mjs";
const dir=new URL("../data/",import.meta.url),get=async(n,t)=>{const b=await readFile(new URL(n,dir));return t==="json"?JSON.parse(b):t==="text"?b.toString():b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const S=await get("poetica/source.json","json"),ART=await get("poetica/art.json","json"),L=await Library.open("",get),O=await Originals.open(get),enc=L.enc,U=units(S);
const csv=(await readFile(new URL("../poetica/source/credentials.csv",import.meta.url),"utf8")).split("\n").slice(1).filter(Boolean);
const R={};const round=x=>+x.toFixed(4);

// ---------- author-supplied material (kept verbatim) ----------
const pre=S.collections[0].preface.split(/\n(?=Part \d:)/),prefaces={};
for(const[k,i]of[["lamentation",1],["psalm",2],["canticle",3],["benediction",4]])prefaces[k]=(pre[i]||"").split(/\nThis book is for/)[0].trim();
const fw=S.collections[1].foreword;prefaces.urn=fw;
const parseCSV=l=>{const o=[];let c="",q=false;for(const ch of l){if(ch=='"'){q=!q;continue;}if(ch==","&&!q){o.push(c);c="";continue;}c+=ch;}o.push(c);return o;};
const BOOK={"The Lamentation":"lamentation","The Psalm":"psalm","The Chronicle":"canticle","The Benediction":"benediction"},credentials={};
for(const l of csv){const f=parseCSV(l);if(f.length<16)continue;const id=`sfr.${BOOK[f[3]]}.${String(+f[4]).padStart(2,"0")}`;if(!U.byId.has(id))continue;
 credentials[id]={code:f[1],proof:f[8],formula:f[9],statement:f[11],evidence_class:f[12],boundary:f[14],note:"From the Songs From The Ruins isomorphic proof archive (165 credentials)."};}
const method="Nick’s account of how he writes a poem: the title word arrives first, and the lines spring out of it; for him the poetry is the single word itself, and the stanzas are its unpacking.";

// ---------- machine readings ----------
const M=motifs(U,{min:4,top:80}),E=metaphors(U),G=graph(E),V=vectors(U,enc);
const idf=(()=>{const df=new Map();for(const s of U.stanzas)for(const w of new Set(content(s.text)))df.set(w,(df.get(w)||0)+1);const N=U.stanzas.length;return w=>Math.log(N/(1+(df.get(w)||0)));})();
const poems={};
for(const p of U.poems){const cw=content(p.text),cnt=new Map();for(const w of cw)cnt.set(w,(cnt.get(w)||0)+1);
 const mine=M.filter(m=>cnt.has(m.word)).map(m=>({word:m.word,here:cnt.get(m.word),poems:m.poems})).slice(0,10);
 const near=U.poems.filter(q=>q.id!==p.id&&q.ordinal>0).map(q=>({id:q.id,title:q.title,book:q.book,closeness:round(dot(V.get(p.id),V.get(q.id)))})).sort((a,b)=>b.closeness-a.closeness).slice(0,5);
 // Intertext: the poem's own title words, read into Aramaic/Hebrew and Sumerian through Targem's tables, and the passages that hold them.
 const tw=content(p.title),inter=[];
 for(const tb of["talmud","etcsl"]){for(const f of O.lookup(tb,tw).slice(0,3)){const pick=f.passages.slice(0,400).map(i=>({i,c:dot(V.get(p.id),L.vector(i))})).sort((a,b)=>b.c-a.c).slice(0,2);
  for(const x of pick){const info=L.info(x.i);inter.push({table:tb,english:f.english,original:f.original,score:f.score,passages:f.passages.length,url:info.url,title:info.title,heading:info.heading,closeness:round(x.c)});}}}
 const art=[...new Set(tw)].flatMap(w=>ART.motifs[w]?[{word:w,matches:ART.motifs[w].matches,objects:ART.motifs[w].objects.slice(0,3)}]:[]).slice(0,3);
 poems[p.id]={motifs:mine,near,intertext:inter,art};}
const metaphorsOut=G.filter(g=>g.weight>=2||g.author).sort((a,b)=>b.weight-a.weight).slice(0,400);

// ---------- measurements ----------
// 1. Nick's stated method, tested: how many stanzas carry a word of the poem's own title?
{const rows=U.poems.filter(p=>content(p.title).length).map(p=>{const tw=new Set(content(p.title)),st=U.stanzas.filter(s=>s.poem===p.id);return st.filter(s=>content(s.text).some(w=>tw.has(w))).length/st.length;});
 // Baseline: the same question asked with another poem's title (shuffled by one within the collection).
 const P=U.poems.filter(p=>content(p.title).length),base=P.map((p,i)=>{const q=P[(i+7)%P.length],tw=new Set(content(q.title)),st=U.stanzas.filter(s=>s.poem===p.id);return st.filter(s=>content(s.text).some(w=>tw.has(w))).length/st.length;});
 const counts=P.map((p,i)=>{const st=U.stanzas.filter(s=>s.poem===p.id),t=new Set(content(p.title)),q=P[(i+7)%P.length],t2=new Set(content(q.title));return[p.id,st.filter(s=>content(s.text).some(w=>t.has(w))).length,st.filter(s=>content(s.text).some(w=>t2.has(w))).length,st.length];});
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;R.title_unpacking={counts_columns:["poem","stanzas_with_own_title_word","stanzas_with_title_word_of_poem_seven_on","stanzas"],counts,poems:rows.length,stanzas_with_own_title_word:round(mean(rows)),with_another_poems_title_word:round(mean(base)),note:"Share of a poem’s stanzas that use a content word of its title, against the same share for the title of a poem seven places on."};}
// 2. Structure: how often a closing stanza resolves (Ωₑ) and reopens (α), by book.
{const by={};for(const p of U.poems){const s=structure(U,p.id),last=s[s.length-1];by[p.book]??={poems:0,resolve:0,reopen:0,turns:0};by[p.book].poems++;if(last.roles.includes("Ωₑ"))by[p.book].resolve++;if(last.roles.includes("α"))by[p.book].reopen++;by[p.book].turns+=s.filter(x=>x.roles.includes("Ψ")).length;}R.structure=by;}
// 3. Transitions: the arc of each book, as the mean share of each dimension in first, middle and last thirds of the book.
{const arc={};for(const b of[...new Set(U.poems.map(p=>p.book))]){const P=U.poems.filter(p=>p.book===b&&p.ordinal>0),th=[P.slice(0,P.length/3|0),P.slice(P.length/3|0,2*P.length/3|0),P.slice(2*P.length/3|0)];
 arc[b]=Object.fromEntries(Object.keys(LEX).map(k=>[k,th.map(t=>round(t.reduce((a,p)=>a+profile(p.text)[k].share,0)/(t.length||1)))]));}R.arcs=arc;}
// 4. Held-out generalization. Split: poems whose crc is in the last fifth are held out. Her encoder never saw any poem.
const held=p=>crc("hold"+p.id)%5===0,train=U.poems.filter(p=>!held(p)),test=U.poems.filter(held);
{// 4a. Which book? nearest centroid in her 47-d space, against a word-count centroid and the majority guess.
 const books=[...new Set(U.poems.map(p=>p.book))],C=new Map(books.map(b=>[b,new Float32Array(47)]));for(const p of train){const c=C.get(p.book),v=V.get(p.id);for(let k=0;k<47;k++)c[k]+=v[k];}
 let ok=0;for(const p of test){let best=null,bv=-9;for(const[b,c]of C){const s=dot(c,V.get(p.id))/Math.hypot(...c);if(s>bv){bv=s;best=b;}}ok+=best===p.book;}
 const W=new Map(books.map(b=>[b,new Map()]));for(const p of train)for(const w of content(p.text))W.get(p.book).set(w,(W.get(p.book).get(w)||0)+1);
 let okw=0;for(const p of test){let best=null,bv=-Infinity;for(const[b,m]of W){let tot=0;for(const x of m.values())tot+=x;let s=0;for(const w of content(p.text))s+=Math.log(((m.get(w)||0)+1)/(tot+5000));if(s>bv){bv=s;best=b;}}okw+=best===p.book;}
 const freq=new Map();for(const p of test)freq.set(p.book,(freq.get(p.book)||0)+1);const trainMaj=[...books].sort((a,b)=>train.filter(p=>p.book===b).length-train.filter(p=>p.book===a).length)[0];
 R.heldout_book={correct:{encoder_centroid:ok,word_counts:okw,majority_guess:freq.get(trainMaj)||0},train:train.length,test:test.length,encoder_centroid:round(ok/test.length),word_counts:round(okw/test.length),majority_guess:round((freq.get(trainMaj)||0)/test.length)};}
{// 4b. Stanza to its own poem, held-out poems only: rank the other stanzas; success if the nearest is from the same poem.
 const T=U.stanzas.filter(s=>held(U.byId.get(s.poem))),ids=T.map(s=>s.poem),same=i=>T.filter((s,j)=>j!==i&&ids[j]===ids[i]).length;
 const val=(emb)=>{const v=T.map(s=>emb(s.text));let hit=0,n=0,chance=0;for(let i=0;i<T.length;i++){if(!same(i))continue;n++;chance+=same(i)/(T.length-1);let b=-1,bv=-Infinity;for(let j=0;j<T.length;j++){if(j===i)continue;const s=dot(v[i],v[j]);if(s>bv){bv=s;b=j;}}hit+=ids[b]===ids[i];}return{top1:round(hit/n),hits:hit,chance:round(chance/n),chance_exact:[Math.round(chance*1e9),n*1e9],queries:n};};
 const nrm=x=>{let s=0;for(const a of x)s+=a*a;s=Math.sqrt(s)||1;return x.map(a=>a/s);};
 const x125=t=>nrm(carrier(t,idf)),px=t=>nrm(survives(carrier(t,idf)).projected),qx=t=>{const x=carrier(t,idf),p=survives(x).projected;return nrm(x.map((a,i)=>a-p[i]));};
 R.heldout_stanza={encoder:val(t=>enc.query(t)),carrier_125:val(x125),E47_projection:val(px),outside_E47:val(qx)};}
{// 4c. Motifs found in training poems: do they recur in held-out poems more than other words of the same frequency?
 const UT=units({collections:[{id:"t",title:"t",poems:train}]}),MT=motifs(UT,{min:4,top:30}).map(m=>m.word),df=new Map();for(const p of train)for(const w of new Set(content(p.text)))df.set(w,(df.get(w)||0)+1);
 const ranked=[...df].sort((a,b)=>b[1]-a[1]).map(x=>x[0]),mid=ranked.slice(100,130),cov=ws=>round(test.filter(p=>{const c=new Set(content(p.text));return ws.some(w=>c.has(w));}).length/test.length),per=ws=>round(test.reduce((a,p)=>{const c=new Set(content(p.text));return a+ws.filter(w=>c.has(w)).length;},0)/test.length);
 R.heldout_motifs={motifs_from_training:MT.slice(0,12),held_out_poems_with_a_motif:cov(MT),motifs_per_held_out_poem:per(MT),words_ranked_101_130_per_poem:per(mid)};}
// 5. The E47 carrier: what survives projection.
{const sh=U.stanzas.map(s=>survives(carrier(s.text,idf)).kept),mean=sh.reduce((a,b)=>a+b,0)/sh.length,sd=Math.sqrt(sh.reduce((a,b)=>a+(b-mean)**2,0)/sh.length);
 const top=M.slice(0,12).map(m=>{const x=new Float64Array(125);x[crc("p"+m.word)%125]=1;return{word:m.word,slot:crc("p"+m.word)%125,kept:round(survives(x).kept)};});
 R.e47={encoding:"stanza x ∈ ℝ¹²⁵: each content word w adds idf(w) at index crc(\"p\"+w) mod 125 of the product basis |m₁,m₂,m₃⟩; P = projector onto E₄₇ = ker (C−6)(C−30)",stanzas:sh.length,mean_share_kept:round(mean),sd:round(sd),min:round(Math.min(...sh)),max:round(Math.max(...sh)),motif_words:top,
  note:"A word’s share depends only on the basis state it hashes to; the hash is arbitrary, so projection keeps or drops words for reasons unrelated to their meaning. The stanza test above shows what that costs."};}
// 5b. Word-family placement: the carrier rebuilt so that E₄₇ holds families of the poems' own words.
let FAM=null;
{const cnt=new Map();for(const p of train)for(const w of content(p.text))cnt.set(w,(cnt.get(w)||0)+1);
 const vocab=[...cnt].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 const learnedF=families(vocab,w=>enc.base(w));
 // A second family set from the poems themselves: each word's PPMI profile of the words it shares stanzas with (training poems only).
 const vi=new Map(vocab.map((w,i)=>[w,i])),nV=vocab.length,co=new Float64Array(nV*nV),occ=new Float64Array(nV);let tot=0;
 for(const s of U.stanzas){if(held(U.byId.get(s.poem)))continue;const ws=[...new Set(content(s.text))].map(w=>vi.get(w)).filter(x=>x!==undefined);for(const a of ws){occ[a]++;for(const b of ws)if(a!==b)co[a*nV+b]++;}tot++;}
 const ppmi=i=>{const r=new Float64Array(nV);for(let j=0;j<nV;j++){const c=co[i*nV+j];if(c)r[j]=Math.max(0,Math.log(c*tot/(occ[i]*occ[j])));}let q=0;for(const x of r)q+=x*x;q=Math.sqrt(q)||1;return r.map(x=>x/q);};
 const coF=families(vocab,w=>ppmi(vi.get(w)));
 const nick=new Map();Object.keys(LEX).forEach((k,i)=>{for(const w of LEX[k])nick.set(lemma(w),i);});
 const rand=new Map(vocab.map(w=>[w,crc("r"+w)%47]));
 const nrm=x=>{let q=0;for(const a of x)q+=a*a;q=Math.sqrt(q)||1;return x.map(a=>a/q);};
 const T=U.stanzas.filter(s=>held(U.byId.get(s.poem))),ids=T.map(s=>s.poem);
 const top1=emb=>{const v=T.map(s=>emb(s.text));let hit=0,n=0;for(let i=0;i<T.length;i++){if(!ids.some((x,j)=>j!==i&&x===ids[i]))continue;n++;let b=-1,bv=-Infinity;for(let j=0;j<T.length;j++){if(j===i)continue;const c=dot(v[i],v[j]);if(c>bv){bv=c;b=j;}}hit+=ids[b]===ids[i];}return round(hit/n);};
 const books=[...new Set(U.poems.map(p=>p.book))];
 const bookAcc=emb=>{const C=new Map(books.map(b=>[b,new Float64Array(125)]));for(const p of train){const v=emb(p.text),c=C.get(p.book);for(let i=0;i<125;i++)c[i]+=v[i];}let ok=0;for(const p of test){const v=emb(p.text);let b=null,bv=-Infinity;for(const[k,c]of C){const q=Math.hypot(...c)||1,s=dot(c,v)/q;if(s>bv){bv=s;b=k;}}ok+=b===p.book;}return round(ok/test.length);};
 const run=F=>{const X=t=>placed(t,F,idf),P=t=>survives(X(t)).projected,Q=t=>{const x=X(t),p=survives(x).projected;return x.map((a,i)=>a-p[i]);};
  const kept=U.stanzas.map(s=>survives(X(s.text)).kept),mean=kept.reduce((a,b)=>a+b,0)/kept.length,cover=U.stanzas.filter(s=>content(s.text).some(w=>F.has(w))).length/U.stanzas.length;
  return{mean_share_kept:round(mean),stanzas_with_a_family_word:round(cover),same_poem_full:top1(t=>nrm(X(t))),same_poem_projected:top1(t=>nrm(P(t))),same_poem_outside:top1(t=>nrm(Q(t))),book_full:bookAcc(t=>nrm(X(t))),book_projected:bookAcc(t=>nrm(P(t)))};};
 // Robustness: the same tests over five seeds of each family learner (and five random splits for the control).
 const seeds=["","a","b","c","d"],stat=a=>({mean:round(a.reduce((x,y)=>x+y,0)/a.length),min:round(Math.min(...a)),max:round(Math.max(...a))});
 const over=mk=>{const rs=seeds.map(sd=>run(mk(sd)));return{same_poem_full:stat(rs.map(r=>r.same_poem_full)),same_poem_projected:stat(rs.map(r=>r.same_poem_projected)),book_full:stat(rs.map(r=>r.book_full)),book_projected:stat(rs.map(r=>r.book_projected)),mean_share_kept:stat(rs.map(r=>r.mean_share_kept))};};
 const V0=new Map(vocab.map(w=>[w,ppmi(vi.get(w))]));
 const robust={cooccurrence_47:over(sd=>families(vocab,w=>V0.get(w),47,30,sd).map),encoder_47:over(sd=>families(vocab,w=>enc.base(w),47,30,sd).map),random_47:over(sd=>new Map(vocab.map(w=>[w,crc("r"+sd+w)%47])))};
 FAM={vocab:vocab.length,encoder:learnedF.members.map(m=>m.slice(0,14)),cooccurrence:coF.members.map(m=>m.slice(0,14))};
 R.e47_families={encoding:"each family k of words is the E₄₇ direction BASIS[k]; every other word is one of the 78 directions outside E₄₇, by hash; a stanza is the idf-weighted sum; P keeps the family part exactly",
  chance_same_poem:R.heldout_stanza.encoder.chance,hashed_carrier_before:{same_poem_full:R.heldout_stanza.carrier_125.top1,same_poem_projected:R.heldout_stanza.E47_projection.top1},
  learned_47:{...run(learnedF.map),families_from:"spherical k-means of her encoder's reading of each word, "+vocab.length+" words from the training poems"},
  cooccurrence_47:{...run(coF.map),families_from:"spherical k-means of each word's PPMI profile: the words it shares stanzas with in the training poems"},
  random_47:{...run(rand),families_from:"the same words split into 47 groups by hash — a control"},
  over_five_seeds:robust,
  nick_7:{...run(nick),families_from:"the seven named word lists: "+Object.keys(LEX).join(", ")}};}
// 6. Persistence: which cross-book relations survive paraphrase, translation, a change of context, and spectral contraction?
{const base=relations(U,V,{top:60}),key=r=>r.a+"|"+r.b,baseSet=new Set(base.map(key));
 // Paraphrase: each content word swapped for another English word that Targem renders from the same original word.
 const syn=new Map();for(const tb of Object.keys(O.t)){const inv=new Map();for(const[e,v]of Object.entries(O.t[tb].rev))for(const[o]of v){if(!inv.has(o))inv.set(o,new Set());inv.get(o).add(e);}for(const[e,v]of Object.entries(O.t[tb].rev))for(const[o]of v)for(const f of inv.get(o))if(f!==e){if(!syn.has(e))syn.set(e,new Set());syn.get(e).add(f);}}
 const para=t=>t.replace(/[A-Za-z]+/g,w=>{const s=syn.get(w.toLowerCase());return s?[...s].sort()[crc(w)%s.size]:w;});
 const trans=t=>t.replace(/[A-Za-z]+/g,w=>{const f=O.lookup("talmud",[w.toLowerCase()])[0];return f?f.original:w;});
 const persist=(f)=>{const V2=new Map(U.poems.map(p=>[p.id,enc.query(f(p))]));const r=relations(U,V2,{top:60});const s=new Set(r.map(key));return{kept:base.filter(x=>s.has(key(x))).length,of:base.length,set:s};};
 const P=persist(p=>para(p.title+"\n"+p.text)),T=persist(p=>trans(p.title+"\n"+p.text)),C1=persist(p=>p.stanzas[0].join("\n")),C2=persist(p=>p.text);
 // Translation measured in the original-word space too: poems as bags of Targem originals, cosine.
 const bag=p=>{const m=new Map();for(const w of content(p.text)){const f=O.lookup("talmud",[w])[0];if(f)m.set(f.original,(m.get(f.original)||0)+1);}return m;},cos=(a,b)=>{let s=0,x=0,y=0;for(const[k,v]of a){x+=v*v;if(b.has(k))s+=v*b.get(k);}for(const v of b.values())y+=v*v;return x&&y?s/Math.sqrt(x*y):0;};
 const bags=new Map(U.poems.map(p=>[p.id,bag(p)])),origPairs=[];for(let i=0;i<U.poems.length;i++)for(let j=i+1;j<U.poems.length;j++){const a=U.poems[i],b=U.poems[j];if(a.book!==b.book)origPairs.push({a:a.id,b:b.id,c:cos(bags.get(a.id),bags.get(b.id))});}
 const origTop=new Set(origPairs.sort((x,y)=>y.c-x.c).slice(0,60).map(key));
 // Spectral: motif weights on the stanza co-occurrence graph, before and after contraction.
 const M50=M.slice(0,50).map(m=>m.word),idx=new Set(M50),co=new Map();for(const s of U.stanzas){const c=[...new Set(content(s.text))].filter(w=>idx.has(w)).sort();for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const k=c[i]+"|"+c[j];co.set(k,(co.get(k)||0)+1);}}
 const edges=[...co].filter(([,n])=>n>=3).map(([k,n])=>{const[a,b]=k.split("|");return{a,b,weight:n/U.stanzas.length*50};});
 const st=new Map(M.slice(0,50).map(m=>[m.word,m.poems])),tot=[...st.values()].reduce((a,b)=>a+b,0);for(const k of st.keys())st.set(k,st.get(k)/tot);
 const rank=m=>[...m].sort((a,b)=>b[1]-a[1]).map(x=>x[0]),r0=rank(st),top10=r=>new Set(r.slice(0,10)),ov=(a,b)=>[...top10(a)].filter(x=>top10(b).has(x)).length;
 const sA=spectral(st,edges,{steps:32,keep:.2}),sB=spectral(st,edges,{steps:2000,keep:0});
 const invariant=base.filter(x=>P.set.has(key(x))&&T.set.has(key(x))&&C1.set.has(key(x))).map(x=>({a:x.a,b:x.b,ta:U.byId.get(x.a).title,tb:U.byId.get(x.b).title,closeness:round(x.closeness),shared:x.shared.slice(0,8)}));
 R.persistence={relations:"the 60 closest pairs of poems from different books, in her 47-d space",
  paraphrase:{kept:P.kept,of:P.of,method:"every word Targem renders from the same original as another English word is swapped for it"},
  translation:{kept:T.kept,of:T.of,method:"words replaced by their Targem Aramaic/Hebrew equivalent where one exists, then embedded"},
  translation_original_space:{kept:base.filter(x=>origTop.has(key(x))).length,of:base.length,method:"poems as bags of Targem originals, cosine; top 60 compared"},
  context_first_stanza_only:{kept:C1.kept,of:C1.of},context_without_title:{kept:C2.kept,of:C2.of},
  spectral:{motifs:50,edges:edges.length,top10_kept_anchored:ov(r0,rank(sA.state)),top10_kept_unanchored_2000_steps:ov(r0,rank(sB.state)),epsilon:round(sA.epsilon)},
  survives_paraphrase_translation_and_first_stanza:invariant};}
// 8. Nick's temporal graph net (period-47 clock) on the poems: which image follows which, stanza to stanza.
{const M16=motifs(U,{min:4,top:16}).map(m=>m.word),ix=new Map(M16.map((w,i)=>[w,i])),order=U.poems.filter(p=>p.ordinal>0);
 const trans=p=>{const st=U.stanzas.filter(s=>s.poem===p.id).map(s=>new Set(content(s.text).filter(w=>ix.has(w)).map(w=>ix.get(w))));const e=new Set();for(let k=1;k<st.length;k++)for(const a of st[k-1])for(const b of st[k])if(a!==b)e.add(a+","+b);return[...e].map(x=>x.split(",").map(Number));};
 const steps=[];for(let i=0;i<order.length;i+=5){const E=new Set();for(const p of order.slice(i,i+5))for(const e of trans(p))E.add(e+"");if(E.size)steps.push([...E].map(x=>x.split(",").map(Number)));}
 const seeds=[47,0,1,2,3,4,5,6,7,8],runs=seeds.map(seed=>({seed,no_clock:round(QG.trainScore(steps,16,{clock:false,seed})),clock:round(QG.trainScore(steps,16,{clock:true,seed}))})),mean=k=>round(runs.reduce((a,r)=>a+r[k],0)/runs.length);
 R.tgn_poems={graph:"16 nodes (the strongest images); a directed edge a→b when a is in one stanza and b in the next; one time step per five poems in book order, "+steps.length+" steps",images:M16,held_out:"the last time step (the end of This Dream, My Urn), scored by ROC AUC against random non-links",runs,mean_no_clock:mean("no_clock"),mean_clock:mean("clock"),clock_wins:runs.filter(r=>r.clock>r.no_clock).length,memory_baseline:round(QG.memoryAUC(steps,16)),memory_baseline_is:"a pair scored by how often that link appeared before"};}
// 7. Associations nobody supplied.
const uns=unsupplied(U,enc,{top:20}).map(x=>{const a=U.stanzas.find(s=>s.id===x.a),b=U.stanzas.find(s=>s.id===x.b);return{...x,closeness:round(x.closeness),aText:a.text,bText:b.text,aTitle:U.byId.get(a.poem).title,bTitle:U.byId.get(b.poem).title};});
R.counts={poems:U.poems.length,stanzas:U.stanzas.length,lines:U.lines.length,motifs:M.length,metaphor_lines:E.length,metaphor_pairs:G.length,author_title_equations:E.filter(e=>e.source==="author").length,poems_with_credential:Object.keys(credentials).length,motifs_with_art:Object.keys(ART.motifs).length};
const learned={schema:"POETICA-LEARNED-1",note:"Machine readings of the poems in source.json. Author-supplied material is under author and is quoted, not derived.",
 author:{prefaces,credentials,method},motifs:M,families:FAM,metaphors:metaphorsOut,poems,unsupplied:uns,art_note:ART.note};
await writeFile(new URL("poetica/learned.json",dir),JSON.stringify(learned));
await writeFile(new URL("poetica/report.json",dir),JSON.stringify(R,null,1));
console.log(JSON.stringify(R,null,1).slice(0,6000));
