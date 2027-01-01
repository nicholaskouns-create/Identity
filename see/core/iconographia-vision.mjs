// Iconographia's eyes. Both read pixels only: no title, caption or catalogue text reaches them.
//  pixelFeatures — Syne's 48 native features: colour histograms (24), a 4×4 luminance layout (16), edge orientation (8).
//  classify      — MobileNet v2 (ONNX Model Zoo, Apache-2.0), run on the device: the 1000 ImageNet classes it sees.
// The same functions run in the browser (canvas) and in the build (decoded pixels), so her observations match.
export function pixelFeatures(rgba,size=64){
 const colors=new Float64Array(24),lum=new Float64Array(size*size),spatial=new Float64Array(16),orientation=new Float64Array(8),cell=size/4;
 for(let i=0;i<size*size;i++){const r=rgba[4*i]/255,g=rgba[4*i+1]/255,b=rgba[4*i+2]/255;colors[Math.min(7,Math.floor(r*8))]++;colors[8+Math.min(7,Math.floor(g*8))]++;colors[16+Math.min(7,Math.floor(b*8))]++;
  const l=.2126*r+.7152*g+.0722*b;lum[i]=l;const x=i%size,y=Math.floor(i/size);spatial[Math.floor(y/cell)*4+Math.floor(x/cell)]+=l/(cell*cell);}
 for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){const i=y*size+x,dx=lum[i+1]-lum[i-1],dy=lum[i+size]-lum[i-size],m=Math.hypot(dx,dy),a=Math.atan2(dy,dx)+Math.PI;orientation[Math.min(7,Math.floor(a*8/(2*Math.PI)))]+=m;}
 const nz=v=>{const n=Math.hypot(...v);return Array.from(v,x=>n?x/n:0);};
 return{model:"iconographia-pixel-vision/1",features:[...nz(colors),...nz(spatial),...nz(orientation)],layout:Array.from(spatial),dimensions:48};}
const MEAN=[.485,.456,.406],SD=[.229,.224,.225];
// 224×224 RGBA → the model's input tensor data (NCHW, normalized).
export function tensorData(rgba){const s=224*224,t=new Float32Array(3*s);for(let i=0;i<s;i++)for(let c=0;c<3;c++)t[c*s+i]=(rgba[4*i+c]/255-MEAN[c])/SD[c];return t;}
export function softmax(z){const m=Math.max(...z),e=Array.from(z,x=>Math.exp(x-m)),s=e.reduce((a,b)=>a+b,0);return e.map(x=>x/s);}
export const labelOf=line=>line.replace(/^n\d+\s+/,"").split(",")[0].trim();
export function top(p,labels,k=5){return p.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,k).map(([v,i])=>({label:labelOf(labels[i]),confidence:+v.toFixed(4),class:i}));}
// ---- browser adapters ----
function draw(image,w,h){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(image,0,0,w,h);return x.getImageData(0,0,w,h).data;}
export async function pixelVision(image){return{...pixelFeatures(draw(image,64,64)),status:"visual-features-extracted",objects:[]};}
let session=null,labels=null;
export async function mobilenet(image,base="./models/"){
 if(!session){const ort=await import("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.wasm.min.mjs");ort.env.wasm.wasmPaths="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  const[s,l]=await Promise.all([ort.InferenceSession.create(base+"mobilenetv2-12-int8.onnx",{executionProviders:["wasm"]}),fetch(base+"imagenet-labels.txt").then(r=>r.text())]);session={s,ort};labels=l.trim().split("\n");}
 const out=await session.s.run({input:new session.ort.Tensor("float32",tensorData(draw(image,224,224)),[1,3,224,224])}),p=softmax(out.output.data);
 return{model:"mobilenetv2-12-int8 (ONNX Model Zoo, Apache-2.0)",status:"classified",objects:top(p,labels,5),embedding:p};}
