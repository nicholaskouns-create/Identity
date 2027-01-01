// Stage 2 of Iconographia: what she finds between images, words and poems, and how each of her instruments sees it.
// Usage: node iconographia/build_learned.mjs   (after build_corpus.mjs). Reads the sealed observations first.
// Writes data/iconographia/learned.json (discoveries, with provenance and alternatives) and report.json (measurements).
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {Library} from "../core/search.mjs";
import {Originals} from "../core/originals.mjs";
import {dot,crc} from "../core/encoder.mjs";
import {units,content,motifs,structure,spectral,COMPLEMENT} from "../core/poetica.mjs";
import {lift,project,STATES} from "../core/kernel.mjs";
import {Iconographia,tokenize,cosine} from "../core/iconographia.mjs";
const dir=new URL("../data/",import.meta.url),get=async(n,t)=>{const b=await readFile(new URL(n,dir));return t==="json"?JSON.parse(b):t==="text"?b.toString():b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const obRaw=await readFile(new URL("iconographia/observations.json",dir)),OB=JSON.parse(obRaw).observations,CAT=await get("iconographia/catalogue.json","json");
if(createHash("sha256").update(obRaw).digest("hex")!==CAT.observations_sha256)throw Error("observations changed after the catalogue was sealed");
const L=await Library.open("",get),enc=L.enc,O=await Originals.open(get),PS=await get("poetica/source.json","json"),ART=await get("poetica/art.json","json"),U=units(PS);
const R={},round=x=>+(+x).toFixed(4),C=new Map(CAT.items.map(c=>[c.id,c])),ids=OB.map(o=>o.id),N=ids.length;
const catText=id=>{const c=C.get(id);return[c.title,c.description].filter(Boolean).join(". ");},blindText=o=>o.objects.map(x=>x.label).join(", ");
const sq=v=>{const s=v.map(Math.sqrt);let n=0;for(const x of s)n+=x*x;n=Math.sqrt(n)||1;return s.map(x=>x/n);};// Hellinger geometry for class probabilities
const E=new Map(OB.map(o=>[o.id,sq(o.embedding)])),PX=new Map(OB.map(o=>[o.id,o.pixel.features])),LAY=new Map(OB.map(o=>{const l=o.pixel.layout,m=l.reduce((a,b)=>a+b,0)/l.length,c=l.map(v=>v-m),n=Math.hypot(...c)||1;return[o.id,c.map(v=>v/n)];}));// composition: where it is lighter or darker than its own mean
const stz=U.stanzas,SV=stz.map(s=>enc.query(s.text));
const nearStanzas=(v,k=10)=>SV.map((u,i)=>[dot(v,u),i]).sort((a,b)=>b[0]-a[0]).slice(0,k);

// 1. Blind recognition: what she saw, then whether the catalogue names it.
{const rows=OB.map(o=>{const t=new Set(tokenize(catText(o.id))),hit=o.objects.filter(x=>tokenize(x.label).some(w=>t.has(w)));return{id:o.id,collection:C.get(o.id).collection,seen:o.objects.slice(0,5).map(x=>x.label),named_in_catalogue:hit.map(x=>x.label)};});
 const by={};for(const r of rows){by[r.collection]??={images:0,any_label_in_catalogue:0};by[r.collection].images++;by[r.collection].any_label_in_catalogue+=r.named_in_catalogue.length>0;}
 const cnt=new Map();for(const o of OB)for(const x of o.objects.slice(0,3))cnt.set(x.label,(cnt.get(x.label)||0)+1);
 R.blind={model:"MobileNet v2 (ImageNet-1k): it names everyday objects, not iconographic subjects",images:N,by_collection:by,most_seen:[...cnt].sort((a,b)=>b[1]-a[1]).slice(0,12)};}
// 2. Image to image: is the nearest image from the same collection? Three eyes, against chance.
const coll=id=>C.get(id).collection,eng=id=>coll(id).startsWith("Engravings")||id==="kilian-1613";
function nnSame(vec,grp=coll){let hit=0,chance=0;for(const a of ids){let b=null,bv=-Infinity;for(const c of ids){if(c===a)continue;const s=cosine(vec(a),vec(c));if(s>bv){bv=s;b=c;}}hit+=grp(b)===grp(a);chance+=(ids.filter(c=>c!==a&&grp(c)===grp(a)).length)/(N-1);}return{same:round(hit/N),chance:round(chance/N)};}
R.image_to_image={question:"nearest other image from the same collection",pixel_48:nnSame(i=>PX.get(i)),layout_16:nnSame(i=>LAY.get(i)),mobilenet:nnSame(i=>E.get(i))};
// 3. Image to poem, blind first: from what she saw, then from what she was told. Do the two readings meet?
const blindV=new Map(OB.map(o=>[o.id,enc.query(blindText(o))])),toldV=new Map(ids.map(i=>[i,enc.query(catText(i))]));
const imagePoem=[];let agree=0;
for(const o of OB){const b=nearStanzas(blindV.get(o.id)),t=nearStanzas(toldV.get(o.id)),bs=new Set(b.map(x=>x[1])),sh=t.filter(x=>bs.has(x[1])).length;agree+=sh;
 const pick=([c,i])=>({stanza:stz[i].id,poem:U.byId.get(stz[i].poem).title,closeness:round(c),first_line:stz[i].lines[0]});
 imagePoem.push({id:o.id,blind:{from:blindText(o),stanzas:b.slice(0,3).map(pick)},told:{from:catText(o.id),stanzas:t.slice(0,3).map(pick)},shared_in_top_10:sh});}
R.image_to_poem={images:N,mean_shared_in_top_10:round(agree/N),chance:round(10*10/stz.length),note:"Top 10 stanzas found from the blind labels, and from the catalogue text; how many of them are the same."};
// 4. Poem to image, and to The Met's described-only objects. Three instruments, compared.
const df=new Map();for(const s of stz)for(const w of new Set(content(s.text)))df.set(w,(df.get(w)||0)+1);const idf=w=>Math.log(stz.length/(1+(df.get(w)||0)));
const freqScore=(q,t)=>{const a=new Set(content(q)),b=content(t);let s=0;for(const w of new Set(b))if(a.has(w))s+=idf(w);return s;};
const M50=motifs(U,{min:4,top:50}).map(m=>m.word),co=new Map();for(const s of stz){const c=[...new Set(content(s.text))].filter(w=>M50.includes(w)).sort();for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const k=c[i]+"|"+c[j];co.set(k,(co.get(k)||0)+1);}}
const edges=[...co].filter(([,n])=>n>=3).map(([k,n])=>{const[a,b]=k.split("|");return{a,b,weight:n/stz.length*50};});
const spec=text=>{const st=new Map();for(const w of content(text))if(M50.includes(w))st.set(w,(st.get(w)||0)+1);const t=[...st.values()].reduce((a,b)=>a+b,0);if(!t)return new Map();for(const k of st.keys())st.set(k,st.get(k)/t);return spectral(st,edges,{steps:32,keep:.2}).state;};
const poemImage=[],methodsAgree={frequency_neural:0,neural_spectral:0,frequency_spectral:0,n:0};
for(const p of U.poems.filter(p=>p.ordinal>0)){const q=p.title+"\n"+p.text,v=enc.query(q),sp=spec(q);
 const rank=f=>ids.map(i=>[f(i),i]).sort((a,b)=>b[0]-a[0]).slice(0,3),neu=rank(i=>dot(v,toldV.get(i))),fr=rank(i=>freqScore(q,catText(i))),sr=rank(i=>{let s=0;const m=spec(catText(i));for(const[k,x]of m)s+=x*(sp.get(k)||0);return s;}),blind=rank(i=>dot(v,blindV.get(i)));
 const top1=a=>a[0][0]>0?a[0][1]:null;methodsAgree.n++;if(top1(fr)&&top1(fr)===top1(neu))methodsAgree.frequency_neural++;if(top1(sr)&&top1(neu)===top1(sr))methodsAgree.neural_spectral++;if(top1(sr)&&top1(fr)===top1(sr))methodsAgree.frequency_spectral++;
 const met=[];for(const w of new Set(content(p.title)))if(ART.motifs[w])met.push(...ART.motifs[w].objects.slice(0,2).map(o=>({word:w,...o})));
 poemImage.push({poem:p.id,title:p.title,neural:neu.map(([s,i])=>({id:i,score:round(s)})),frequency:fr.filter(x=>x[0]>0).map(([s,i])=>({id:i,score:round(s)})),spectral:sr.filter(x=>x[0]>0).map(([s,i])=>({id:i,score:round(s)})),blind:blind.map(([s,i])=>({id:i,score:round(s)})),met_described_only:met.slice(0,4)});}
R.poem_to_image={poems:methodsAgree.n,top_image_same:{frequency_and_neural:methodsAgree.frequency_neural,neural_and_spectral:methodsAgree.neural_spectral,frequency_and_spectral:methodsAgree.frequency_spectral},note:"How often two instruments choose the same best image for a poem. Frequency: shared rare words with the catalogue text. Neural: her encoder. Spectral: motif weights after anchored contraction on the poems’ motif graph."};
// 5. Symbol to language: each thing she saw, read into Aramaic/Hebrew and Sumerian through Targem.
const sym=new Map();for(const o of OB)for(const x of o.objects.slice(0,3))sym.set(x.label,(sym.get(x.label)||0)+1);
const symbols=[...sym].sort((a,b)=>b[1]-a[1]).map(([label,n])=>{const w=tokenize(label);return{label,images:n,talmud:O.lookup("talmud",w).slice(0,2).map(f=>({english:f.english,original:f.original,passages:f.passages.length})),sumerian:O.lookup("etcsl",w).slice(0,2).map(f=>({english:f.english,original:f.original,passages:f.passages.length})),stanzas:nearStanzas(enc.query(label),2).map(([c,i])=>({stanza:stz[i].id,line:stz[i].lines[0],closeness:round(c)}))};});
R.symbols={distinct:symbols.length,with_an_aramaic_or_hebrew_equivalent:symbols.filter(s=>s.talmud.length).length,with_a_sumerian_equivalent:symbols.filter(s=>s.sumerian.length).length};
// 6. Historical relations and 7. visual analogy (composition only) across collections.
const pairs=(vec,filter)=>{const o=[];for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const x=ids[a],y=ids[b];if(!filter(x,y))continue;o.push({a:x,b:y,closeness:round(cosine(vec(x),vec(y)))});}return o.sort((p,q)=>q.closeness-p.closeness);};
const yearOf=id=>{const m=(C.get(id).date+" "+C.get(id).title).match(/\b(1[5-8]\d\d)\b/);return m?+m[1]:null;};
const historical=pairs(i=>E.get(i),(x,y)=>eng(x)&&eng(y)&&yearOf(x)&&yearOf(y)&&Math.abs(yearOf(x)-yearOf(y))>=20).slice(0,8).map(p=>({...p,years:[yearOf(p.a),yearOf(p.b)]}));
const analogy=pairs(i=>LAY.get(i),(x,y)=>coll(x)!==coll(y)).slice(0,8).map(p=>({...p,seen:[OB.find(o=>o.id===p.a).objects[0].label,OB.find(o=>o.id===p.b).objects[0].label]}));
// 8. Curiosity: Mnemosyne's engine, run as she wrote it, on images (blind) and the Songs From The Ruins stanzas.
const I=new Iconographia();for(const o of OB){I.addNode({id:o.id,kind:"image",text:blindText(o),objects:o.objects,provenance:"observations.json"});for(const x of o.objects.slice(0,3)){const sid="symbol:"+tokenize(x.label).join(" ");if(!I.nodes.has(sid))I.addNode({id:sid,kind:"symbol",text:x.label});I.relate(o.id,sid,"visually-observed",{confidence:x.confidence,method:"mobilenetv2-12-int8"});}}
for(const p of U.poems.filter(p=>p.collection==="sfr"))I.ingestPoem({id:p.id,title:p.title,author:"Nick Kouns",stanzas:p.stanzas.map(s=>s.join("\n")),provenance:"poetica/source.json"});
const curious=I.explore(10).map(d=>({...d,sourceText:I.nodes.get(d.source).text,targetText:I.nodes.get(d.target).text.slice(0,160)}));
R.curiosity={nodes:I.nodes.size,edges:I.edges.size,discoveries:curious.length,note:"Mnemosyne’s explore(): the ten least-connected nodes look for partners by shared words."};
// 9. Chronos on recurring motifs: is there a 47-step rhythm in the order of the poems?
{const P=U.poems.filter(p=>p.ordinal>0),T=P.length,top=motifs(U,{min:8,top:20}).map(m=>m.word),res=[];
 for(const w of top){const x=P.map(p=>content(p.text).includes(w)?1:0),m=x.reduce((a,b)=>a+b,0)/T,ac=lag=>{let s=0,n=0;for(let t=0;t+lag<T;t++){s+=(x[t]-m)*(x[t+lag]-m);n++;}return s/n;};
  const lags=Array.from({length:100},(_,i)=>i+1).map(l=>[l,ac(l)]),at47=ac(47),rank=lags.filter(([,v])=>v>at47).length+1,ph=new Array(47).fill(0);P.forEach((p,t)=>{if(x[t])ph[t%47]++;});
  res.push({motif:w,poems:x.reduce((a,b)=>a+b,0),autocorrelation_lag47:round(at47),rank_of_lag47_among_100_lags:rank,strongest_lag:lags.sort((a,b)=>b[1]-a[1])[0][0]});}
 R.chronos_motifs={sequence:"266 poems in book order (Lamentation, Psalm, Chronicle, Benediction, This Dream, My Urn)",motifs:res,lag47_in_top_5:res.filter(r=>r.rank_of_lag47_among_100_lags<=5).length,expected_by_chance:round(res.length*5/100),
  note:"If the poems carried a 47-step rhythm, lag 47 would rank near the top for many motifs. By chance about one motif in twenty puts it in the top five."};}
// 10. Cross-modal learning, and the E47 encoding. Learn to predict a caption's meaning (her 47-d text space) from what she saw.
{const d=1000,X=ids.map(i=>E.get(i)),Y=ids.map(i=>toldV.get(i));
 // ridge regression W = Yᵀ X (XᵀX + λI)⁻¹ via the dual (N×N) form, leave-one-out
 const gram=(A,B)=>A.map(a=>B.map(b=>dot(a,b))),solve=(A,b)=>{const n=A.length,M=A.map((r,i)=>[...r,...b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<n;r++){if(r===c)continue;const f=M[r][c]/M[c][c];for(let k=c;k<M[c].length;k++)M[r][k]-=f*M[c][k];}}return M.map((r,i)=>r.slice(n).map(v=>v/r[i]));};
 const predict=(train,x)=>{const Xt=train.map(i=>X[i]),Yt=train.map(i=>Y[i]),K=gram(Xt,Xt).map((r,i)=>r.map((v,j)=>v+(i===j?.1:0))),A=solve(K,Yt),k=Xt.map(a=>dot(a,x)),y=new Float64Array(47);for(let i=0;i<Xt.length;i++)for(let j=0;j<47;j++)y[j]+=k[i]*A[i][j];let n=0;for(const v of y)n+=v*v;n=Math.sqrt(n)||1;return y.map(v=>v/n);};
 const yhat=ids.map((_,i)=>predict(ids.map((_,j)=>j).filter(j=>j!==i),X[i]));
 const rankOf=(v,i)=>1+Y.filter((y,j)=>j!==i&&dot(v,y)>dot(v,Y[i])).length,mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const learnedRank=mean(yhat.map((v,i)=>rankOf(v,i))),blindRank=mean(ids.map((id,i)=>rankOf(blindV.get(id),i)));
 // E47: the learned caption meaning goes inside E₄₇ (lift through BASIS); the 48 pixel features go outside (COMPLEMENT).
 const carrier=i=>{const x=lift(yhat[i]),px=PX.get(ids[i]);for(let k=0;k<48;k++)for(let s=0;s<STATES;s++)x[s]+=.5*px[k]*COMPLEMENT[k][s];return x;};
 const Xc=ids.map((_,i)=>carrier(i)),Pc=Xc.map(x=>project(x)),Qc=Xc.map((x,i)=>x.map((v,s)=>v-Pc[i][s]));let kept=0;for(let i=0;i<N;i++){let a=0,b=0;for(let s=0;s<STATES;s++){a+=Pc[i][s]**2;b+=Xc[i][s]**2;}kept+=a/b;}
 const capRank=V=>mean(V.map((x,i)=>{const y=Y.map(v=>lift(v));const s=j=>{let t=0;for(let q=0;q<STATES;q++)t+=x[q]*y[j][q];return t;};return 1+ids.filter((_,j)=>j!==i&&s(j)>s(i)).length;}));
 const same=V=>nnSame(id=>V[ids.indexOf(id)]);
 const within=(v,i)=>1+Y.filter((y,j)=>j!==i&&coll(ids[j])===coll(ids[i])&&dot(v,y)>dot(v,Y[i])).length,wChance=mean(ids.map(id=>(ids.filter(j=>coll(j)===coll(id)).length+1)/2));
 R.cross_modal_within={task:"the same ranking, among captions of the image's own collection only: does she tell one engraving from another, or only engravings from the rest?",chance_rank:round(wChance),learned_rank:round(mean(yhat.map((v,i)=>within(v,i)))),blind_labels_rank:round(mean(ids.map((id,i)=>within(blindV.get(id),i))))};
 R.cross_modal={images:N,task:"for each image, rank all "+N+" captions by closeness to what she predicts from its pixels (left out of her training); rank 1 is its own caption",chance_rank:round((N+1)/2),blind_labels_rank:round(blindRank),learned_rank:round(learnedRank),learned_top1:round(yhat.filter((v,i)=>rankOf(v,i)===1).length/N)};
 R.e47={encoding:"x = lift(ŷ) + ½·Σₖ pixelₖ·COMPLEMENT[k]: the meaning she predicts from the pixels lies in E₄₇, the 48 pixel features (colour, layout, edges) in 48 of the 78 directions outside it",mean_share_in_E47:round(kept/N),
  caption_rank_full:round(capRank(Xc)),caption_rank_projected:round(capRank(Pc)),caption_rank_outside:round(capRank(Qc)),same_collection_full:same(Xc),same_collection_projected:same(Pc),same_collection_outside:same(Qc)};}
const learned={schema:"ICONOGRAPHIA-LEARNED-1",note:"Her discoveries, each with what it rests on. The observations came first, from pixels only; the catalogue was read after.",blind:R.blind,imagePoem,poemImage,symbols,historical,analogy,curiosity:curious};
await writeFile(new URL("iconographia/learned.json",dir),JSON.stringify(learned));await writeFile(new URL("iconographia/report.json",dir),JSON.stringify(R,null,1));
console.log(JSON.stringify(R,null,1).slice(0,5000));
