// Stage 1 of Iconographia: gather the images, and let her look at them before she reads anything about them.
// Usage: NODE_PATH=<dir with sharp and onnxruntime-node> node iconographia/build_corpus.mjs SURVEY_DIR
// Writes data/iconographia/images/*.jpg (at most 512 px), observations.json (pixels only, written first and hashed),
// then catalogue.json (what the institutions and Nick say about each image, kept apart).
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import sharp from "sharp";
import ort from "onnxruntime-node";
import {pixelFeatures,tensorData,softmax,top} from "../core/iconographia-vision.mjs";
const S=process.argv[2],here=new URL("../",import.meta.url),out=new URL("data/iconographia/",here);await mkdir(new URL("images/",out),{recursive:true});
const sha=b=>createHash("sha256").update(b).digest("hex"),items=[];
// 1. Leonhard Heckenauer and related engravings, Wikimedia Commons (public domain or CC0), gathered for the Kiliani archive.
const acq=JSON.parse(await readFile(S+"/Kiliani/family/sources/heckenauer/acquisition.json")),hdir=(await import("node:fs")).readdirSync(S+"/Kiliani/family/sources/heckenauer");
for(const x of acq.images){const m=x.metadata||{},v=k=>String(m[k]?.value||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
 items.push({id:"heck-"+x.sha256.slice(0,10),path:S+"/Kiliani/family/sources/heckenauer/"+hdir.find(f=>f.startsWith(x.sha256)),collection:"Engravings (Heckenauer and contemporaries)",license:x.license,source:x.source,
  catalogue:{title:v("ObjectName")||x.title.replace(/^File:|\.\w+$/g,""),description:v("ImageDescription"),date:v("DateTimeOriginal"),artist:v("Artist"),credit:v("Credit")}});}
// 2. Lucas Kilian, 1613 (Art Institute of Chicago, CC0).
items.push({id:"kilian-1613",path:S+"/E47-Kartekeya/website/interfaces/ars-sacra/visual-essays/assets/kilian-1613.jpg",collection:"Kilian",license:"CC0 (Art Institute of Chicago)",source:"https://www.artic.edu/artworks/51195",catalogue:{title:"First Vision, from Mirrors of the Microcosm",description:"Engraved, etched and letterpress anatomical flap print: male and female figures after Dürer’s 1504 Adam and Eve, with superimposed organ flaps; designed by the physician Johann Remmelin (Art Institute of Chicago record)",date:"1613",artist:"Lucas Kilian",credit:"Art Institute of Chicago · 1944.521"}});
// 3. BĀRÛ: two Mesopotamian objects from The Met (public domain, CC0); titles from The Met's open-access catalogue.
for(const[id,t,d]of[[327384,"Cuneiform tablet: account of barley and emmer","ca. 2050–2040 BCE, Ur III"],[329081,"Cylinder seal and modern impression: barley distribution","ca. 3300–2900 BCE, Uruk–Jemdet Nasr"]])
 items.push({id:"met-"+id,path:S+"/E47-Kartekeya/website/interfaces/baru/data/images/met-"+id+".jpg",collection:"BĀRÛ (The Met)",license:"Public domain / CC0 (The Met Open Access)",source:"https://www.metmuseum.org/art/collection/search/"+id,catalogue:{title:t,description:"",date:d,artist:"",credit:"The Metropolitan Museum of Art"}});
// 4. Nick's gallery "Jesus: Envisioned Through Time" (Disco Jesus); his own captions and alt text.
const html=await readFile(S+"/nicholaskouns-create.github.io/disco-jesus/index.html","utf8");
for(const m of html.matchAll(/<img[^>]*src="(?:\.\/)?gallery\/([\w-]+)\.webp"[^>]*alt="([^"]*)"[^>]*>[\s\S]{0,400}?<figcaption>([\s\S]*?)<\/figcaption>/g))
 items.push({id:"dj-"+m[1],path:S+"/nicholaskouns-create.github.io/disco-jesus/gallery/"+m[1]+".webp",collection:"Jesus: Envisioned Through Time (Nick's gallery)",license:"Nick Kouns",source:"https://nicholaskouns-create.github.io/disco-jesus/",catalogue:{title:m[3].replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(),description:m[2],date:"",artist:"",credit:"Nick Kouns"}});
// 5. From Nick's Drive (the nicholaskouns account), each file checked against its acquisition receipt's sha256 (iconographia/acquired.json):
//    pages of Clm 4585 (BSB, Public Domain Mark), Lucas Kilian and Augsburg prints (The Met, CC0), and Raphael Custos's portrait of Lucas Kilian (HAB, CC BY 4.0).
//    Set ANA_DIR to the folder holding those files. "claude_notes" is what Claude read on each page after looking at it: Claude's reading, not the library's record.
const ANA=process.env.ANA_DIR;if(ANA){const acq2=JSON.parse(await readFile(new URL("iconographia/acquired.json",here))),MET=JSON.parse(await readFile(new URL("iconographia/met-kilian.json",here))),NOTES=JSON.parse(await readFile(new URL("iconographia/claude-notes.json",here)));
 for(const x of acq2){const raw=await readFile(ANA+"/"+x.file);if(sha(raw)!==x.sha256)throw Error("hash differs from its receipt: "+x.file);
  if(x.manifest?.startsWith("BSB")){const n=x.file.match(/canvas-(\d{4})/)[1];items.push({id:"clm4585-"+n,path:ANA+"/"+x.file,collection:"Clm 4585, Vitae et passiones sanctorum (BSB)",license:"Public Domain Mark 1.0",source:x.canvas_id,catalogue:{title:"Vitae et passiones sanctorum, BSB Clm 4585, canvas "+n,description:typeof x.label==="string"&&!/^\d+$/.test(x.label)&&!/^\(?\d{4}\)?$/.test(x.label)?x.label:"",date:"",artist:"",credit:x.attribution,claude_notes:NOTES[x.file]||""}});}
  else if(x.manifest?.startsWith("HAB"))items.push({id:"hab-a11019",path:ANA+"/"+x.file,collection:"Portrait of Lucas Kilian (HAB)",license:"CC BY 4.0",source:"https://portraits.hab.de/werk/11021",catalogue:{title:"Portrait of Lucas Kilian, engraved by Raphael Custos",description:"",date:"",artist:"Raphael Custos",credit:x.attribution,claude_notes:NOTES[x.file]||""}});}
 for(const m of MET){const raw=await readFile(ANA+"/"+m.file);if(sha(raw)!==m.sha256)throw Error("hash differs from its receipt: "+m.file);
  items.push({id:"met-"+m.object_id,path:ANA+"/"+m.file,collection:m.artist==="Lucas Kilian"?"Lucas Kilian (The Met)":"Augsburg prints (The Met)",license:"CC0 (The Met Open Access)",source:m.source_url,catalogue:{title:m.title,description:"",date:m.object_date,artist:m.artist,credit:"The Metropolitan Museum of Art, "+m.credit,claude_notes:NOTES[m.file]||""}});}}
// ---- look first ----
const sess=await ort.InferenceSession.create(new URL("models/mobilenetv2-12-int8.onnx",here).pathname),labels=(await readFile(new URL("models/imagenet-labels.txt",here),"utf8")).trim().split("\n");
const obs=[],cat=[];
for(const it of items){const raw=await readFile(it.path),img=sharp(raw,{failOn:"none"}).flatten({background:"#ffffff"}),meta=await img.metadata();
 const small=await sharp(raw,{failOn:"none"}).flatten({background:"#ffffff"}).resize(512,512,{fit:"inside",withoutEnlargement:true}).jpeg({quality:82}).toBuffer();await writeFile(new URL("images/"+it.id+".jpg",out),small);
 // Her eyes get the same resized image the browser shows, drawn to 64×64 and 224×224 (stretched, as a canvas draws it).
 const p64=await sharp(small).resize(64,64,{fit:"fill"}).ensureAlpha().raw().toBuffer(),p224=await sharp(small).resize(224,224,{fit:"fill"}).ensureAlpha().raw().toBuffer();
 const px=pixelFeatures(p64),r=await sess.run({input:new ort.Tensor("float32",tensorData(p224),[1,3,224,224])}),pr=softmax(r.output.data);
 obs.push({id:it.id,file:"images/"+it.id+".jpg",image_sha256:sha(small),source_sha256:sha(raw),width:meta.width,height:meta.height,pixel:px,objects:top(pr,labels,5),embedding:Array.from(pr,v=>+v.toFixed(6))});
 cat.push({id:it.id,collection:it.collection,license:it.license,source:it.source,...it.catalogue});}
const O={schema:"ICONOGRAPHIA-OBSERVATIONS-1",note:"What she saw, from pixels only, before any title or description was read. Written, and hashed, before catalogue.json.",model:"mobilenetv2-12-int8 (ONNX Model Zoo, Apache-2.0) and iconographia-pixel-vision/1",observations:obs};
const ob=JSON.stringify(O);await writeFile(new URL("observations.json",out),ob);
await writeFile(new URL("catalogue.json",out),JSON.stringify({schema:"ICONOGRAPHIA-CATALOGUE-1",note:"What the institutions and Nick say about each image. Read only after observations.json was sealed.",observations_sha256:sha(ob),items:cat}));
console.log(items.length,"images;",obs.slice(0,6).map(o=>o.id+": "+o.objects.slice(0,3).map(x=>x.label).join(", ")).join(" | "));
