// Anamnesis: her visual concepts, built from the sealed observations and tested on images left out.
// Usage: node anamnesis/build.mjs   (after iconographia/build_corpus.mjs and build_learned.mjs)
// Writes data/anamnesis/prototypes.json (μ_c for each concept, for the browser) and report.json (the held-out tests).
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {Library} from "../core/search.mjs";
import {dot} from "../core/encoder.mjs";
import {units} from "../core/poetica.mjs";
import {unit,hellinger,joined,prototypes,recognise,heldOut,strangest,cosine} from "../core/anamnesis.mjs";
const dir=new URL("../data/",import.meta.url),get=async(n,t)=>{const b=await readFile(new URL(n,dir));return t==="json"?JSON.parse(b):t==="text"?b.toString():b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const obRaw=await readFile(new URL("iconographia/observations.json",dir)),OB=JSON.parse(obRaw).observations,CAT=await get("iconographia/catalogue.json","json"),LR=await get("iconographia/learned.json","json");
if(createHash("sha256").update(obRaw).digest("hex")!==CAT.observations_sha256)throw Error("observations changed after the catalogue was sealed");
const C=new Map(CAT.items.map(c=>[c.id,c])),r4=x=>+(+x).toFixed(4);
// Three eyes.
const EYES={pixel:new Map(OB.map(o=>[o.id,unit(o.pixel.features)])),model:new Map(OB.map(o=>[o.id,hellinger(o.embedding)])),both:new Map(OB.map(o=>[o.id,joined(o.pixel.features,o.embedding)]))};
// Concepts, each read from the catalogue (never from the pixels). Three layers.
const kind=id=>id.startsWith("clm4585")?(id==="clm4585-0001"||id==="clm4585-0002"?null:"manuscript page"):id.startsWith("dj-")?"image from Nick's gallery":(id==="met-327384"||id==="met-329081")?"Mesopotamian clay object":"print or drawing on paper";
const section=id=>{if(!id.startsWith("clm4585-"))return null;const n=+id.slice(8);return n<=2?null:n<=16?"Clm 4585, opening leaves (Symphorian; Cosmas and Damian)":n<=246?"Clm 4585, folios 114–119 (with the Passio of Kilian)":"Clm 4585, last leaves (a later hand; chant with neumes)";};
// Pages Claude judged, by eye, to be grey-toned photographs; the rest of Clm 4585 is high-contrast (near black and white).
const GREY=new Set(["clm4585-0001","clm4585-0002","clm4585-0007","clm4585-0344","clm4585-0345","clm4585-0346"]),sameImaging=id=>GREY.has(id)?null:section(id);
const LAYERS={kind:{about:"What sort of object it is, from the catalogue",label:kind},collection:{about:"Which collection it comes from",label:id=>C.get(id).collection},clm4585_section:{about:"Which part of the manuscript Clm 4585 a page comes from (Claude’s reading of each page, after looking)",label:section},clm4585_same_imaging:{about:"The same question on the high-contrast pages only, so that a difference in scanning cannot decide it: opening leaves against folios 114–119 (grey pages set aside by Claude’s eye)",label:sameImaging}};
const R={schema:"ANAMNESIS-REPORT-1",formula:"μ_c = (1/N_c) Σᵢ f(Iᵢ); an image is recognised as the concept whose μ is closest by cosine, with the image itself left out of every μ",eyes:{pixel:"48 pixel features: colour, layout, edges",model:"MobileNet v2 class probabilities, Hellinger form (√p, normalised)",both:"the two joined, each normalised and weighted equally"},layers:{}};
const P={schema:"ANAMNESIS-PROTOTYPES-1",note:"Each concept's prototype μ_c, built from all its images. The browser recognises a new image against these.",layers:{}};
for(const[name,L]of Object.entries(LAYERS)){const labels=new Map(OB.map(o=>[o.id,L.label(o.id)]).filter(([,c])=>c));R.layers[name]={about:L.about,eyes:{}};P.layers[name]={about:L.about,eyes:{}};
 for(const[e,F]of Object.entries(EYES)){const t=heldOut(F,labels);R.layers[name].eyes[e]={images:t.images,concepts:t.concepts,recognised:r4(t.accuracy),chance_uniform:r4(t.chance_uniform),chance_majority:r4(t.chance_majority),per_concept:t.per_concept,confusions:t.confusions};
  const all=prototypes(F,labels);P.layers[name].eyes[e]=Object.fromEntries([...all].map(([c,p])=>[c,{n:p.n,mu:p.mu.map(r4),exemplar:[...labels].filter(([,x])=>x===c).map(([id])=>[cosine(F.get(id),p.mu),id]).sort((a,b)=>b[0]-a[0])[0][1]}]));}
 R.layers[name].strangest=strangest(EYES.both,labels,5).map(s=>({...s,closeness:r4(s.closeness)}));}
// Links. Targem: the symbols she saw most often in each kind of object. Poetica: the stanzas nearest the meaning she learned for it.
const L=await Library.open("",get),enc=L.enc,U=units(await get("poetica/source.json","json")),stz=U.stanzas,SV=stz.map(s=>enc.query(s.text));
const catText=id=>{const c=C.get(id);return[c.title,c.description].filter(Boolean).join(". ");},ids=OB.map(o=>o.id),X=ids.map(i=>EYES.model.get(i)),Y=ids.map(i=>enc.query(catText(i)));
const gram=(A,B)=>A.map(a=>B.map(b=>dot(a,b))),solve=(A,b)=>{const n=A.length,M=A.map((r,i)=>[...r,...b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<n;r++){if(r===c)continue;const f=M[r][c]/M[c][c];for(let k=c;k<M[c].length;k++)M[r][k]-=f*M[c][k];}}return M.map((r,i)=>r.slice(n).map(v=>v/r[i]));};
const K=gram(X,X).map((r,i)=>r.map((v,j)=>v+(i===j?.1:0))),A=solve(K,Y),meaning=x=>{const k=X.map(a=>dot(a,x)),y=new Float64Array(47);for(let i=0;i<X.length;i++)for(let j=0;j<47;j++)y[j]+=k[i]*A[i][j];return unit(y);};
const symOf=new Map(LR.symbols.map(s=>[s.label,s]));R.links={note:"Targem: the labels she saw most often in the concept’s images, read through Targem’s tables backwards (guesses). Poetica: the stanzas nearest the caption meaning she learned to predict from its prototype; this goes through what the catalogues say, so it is a reading, not a test.",concepts:{}};
for(const[c,p]of Object.entries(P.layers.kind.eyes.model)){const mem=ids.filter(i=>kind(i)===c),cnt=new Map();for(const i of mem)for(const x of OB.find(o=>o.id===i).objects.slice(0,3))cnt.set(x.label,(cnt.get(x.label)||0)+1);
 const v=meaning(p.mu),st=SV.map((u,i)=>[dot(v,u),i]).sort((a,b)=>b[0]-a[0]).slice(0,3);
 R.links.concepts[c]={images:mem.length,seen_most:[...cnt].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([l,n])=>{const s=symOf.get(l);return{label:l,images:n,aramaic_or_hebrew:s?.talmud?.[0]?.original||null,sumerian:s?.sumerian?.[0]?.original||null};}),stanzas:st.map(([s,i])=>({stanza:stz[i].id,poem:U.byId.get(stz[i].poem).title,line:stz[i].lines[0],closeness:r4(s)}))};}
await mkdir(new URL("anamnesis/",dir),{recursive:true});await writeFile(new URL("anamnesis/prototypes.json",dir),JSON.stringify(P));await writeFile(new URL("anamnesis/report.json",dir),JSON.stringify(R,null,1));
for(const[n,l]of Object.entries(R.layers))console.log(n,Object.entries(l.eyes).map(([e,x])=>e+" "+x.recognised+" (chance "+x.chance_uniform+"/"+x.chance_majority+", n="+x.images+")").join(" | "));
