// Numerical raster science, no requests until the user chooses a source.
// Five-band carrier: row × column × band, in that order. Not a physical spin measurement.
export const BANDS=['red','green','nir','swir16','swir22'];
export const PRODUCTS=[
 ['ndvi','Vegetation greenness · NDVI',-1,1],
 ['nbr','Burn-sensitive index · NBR',-1,1],
 ['dnbr','Burn-scar screening · dNBR (before − after)',-1,1],
 ['mndwi','Surface-water screening · MNDWI',-1,1],
 ['waterchange','Candidate new water (MNDWI > 0)',0,1],
 ['ndmi','Vegetation moisture / stress proxy · NDMI',-1,1],
 ['dndmi','Moisture change · ΔNDMI',-1,1],
 ['dndvi','Vegetation change · ΔNDVI',-1,1],
 ['dnir','NIR surface reflectance change',-.5,.5]
];
export function validatePair(d){
 const n=d.width*d.height;
 if(d.schema!=='grid-raster-pair-v1'||!Number.isInteger(d.width)||!Number.isInteger(d.height)||d.width<5||d.height<5||n>250000||!Array.isArray(d.coordinates)||d.coordinates.length!==4||!d.coordinates.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90))throw Error('Invalid raster geometry');
 for(const s of [d.before,d.after]){
  if(!s?.id||!Number.isFinite(Date.parse(s.time))||!Array.isArray(s.valid)||s.valid.length!==n||!s.valid.every(v=>v===0||v===1)||!BANDS.every(k=>Array.isArray(s.bands?.[k])&&s.bands[k].length===n&&s.bands[k].every(Number.isFinite)))throw Error('Missing calibrated bands or quality mask');
 }
 if(Date.parse(d.before.time)>=Date.parse(d.after.time))throw Error('Before must precede after');
 return d;
}
const ratio=(a,b)=>Math.abs(a+b)>1e-8?(a-b)/(a+b):NaN;
export function products(d){
 validatePair(d);const n=d.width*d.height,o=Object.fromEntries(PRODUCTS.map(([k])=>[k,new Float64Array(n).fill(NaN)]));
 const at=(s,k,i)=>s.bands[k][i];
 for(let i=0;i<n;i++){
  if(!d.after.valid[i])continue;
  const a=d.after,b=d.before;
  o.ndvi[i]=ratio(at(a,'nir',i),at(a,'red',i));o.nbr[i]=ratio(at(a,'nir',i),at(a,'swir22',i));o.ndmi[i]=ratio(at(a,'nir',i),at(a,'swir16',i));o.mndwi[i]=ratio(at(a,'green',i),at(a,'swir16',i));
  if(!b.valid[i])continue;
  o.dnbr[i]=ratio(at(b,'nir',i),at(b,'swir22',i))-o.nbr[i];
  o.dndvi[i]=o.ndvi[i]-ratio(at(b,'nir',i),at(b,'red',i));
  o.dndmi[i]=o.ndmi[i]-ratio(at(b,'nir',i),at(b,'swir16',i));
  o.dnir[i]=at(a,'nir',i)-at(b,'nir',i);
  const prior=ratio(at(b,'green',i),at(b,'swir16',i));if(Number.isFinite(prior)&&Number.isFinite(o.mndwi[i]))o.waterchange[i]=+(o.mndwi[i]>0&&prior<=0);
 }
 return o;
}
export function stats(a){let count=0,sum=0,min=Infinity,max=-Infinity;for(const v of a)if(Number.isFinite(v)){count++;sum+=v;min=Math.min(min,v);max=Math.max(max,v)}return count?{count,mean:sum/count,min,max}:{count:0}}
const idx=(i,j,k)=>(i*5+j)*5+k;
export function casimir(v){
 const o=new Float64Array(125);
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(let k=0;k<5;k++){
  const a=[i,j,k],m=a.map(x=>x-2),p=idx(...a),w=v[p];o[p]+=(18+2*(m[0]*m[1]+m[0]*m[2]+m[1]*m[2]))*w;
  for(let r=0;r<3;r++)for(let s=0;s<3;s++)if(r!==s&&a[r]<4&&a[s]>0){const b=a.slice();b[r]++;b[s]--;o[idx(...b)]+=Math.sqrt((6-m[r]*(m[r]+1))*(6-m[s]*(m[s]-1)))*w}
 }return o;
}
function shift(v,c){return casimir(v).map((x,i)=>x-c*v[i])}
function K(v){return shift(shift(v,6),30)}
const norm=v=>Math.sqrt(v.reduce((a,x)=>a+x*x,0));
export function project(v){const levels=[0,2,6,12,20,30,42];const term=t=>{let a=Float64Array.from(v);for(const l of levels)if(l!==t)a=shift(a,l).map(x=>x/(t-l));return a};const a=term(6),b=term(30);return a.map((x,i)=>x+b[i])}
export function spectral(d,row=null,col=null){
 validatePair(d);const s=d.after,w=d.width,h=d.height;
 const valid=(r,c)=>{if(!Number.isInteger(r)||!Number.isInteger(c)||r<0||c<0||r+5>h||c+5>w)return false;for(let i=r;i<r+5;i++)for(let j=c;j<c+5;j++)if(!s.valid[i*w+j])return false;return true};
 if(row===null||col===null){outer:for(let i=0;i<h-4;i+=5)for(let j=0;j<w-4;j+=5)if(valid(i,j)){row=i;col=j;break outer}}
 if(!valid(row,col))throw Error('Select a fully valid 5 × 5 window');
 const raw=[];for(let i=row;i<row+5;i++)for(let j=col;j<col+5;j++)for(const k of BANDS)raw.push(s.bands[k][i*w+j]);
 const rms=norm(raw)/Math.sqrt(125);if(!(rms>0))throw Error('Zero-norm carrier');
 const v=Float64Array.from(raw,x=>x/rms),p=project(v);let z=v.slice();
 for(let i=0;i<220;i++){const kk=K(K(z));z=z.map((x,j)=>x-kk[j]/99144)}
 const residual=norm(z.map((x,i)=>x-p[i]))/norm(v),kernel=norm(K(z))/(432*norm(v));
 return {window:[row,col],band_order:BANDS,carrier:125,kernel_rank:47,omega_c:47/125,rms,steps:220,contraction:15/17,retained_energy_fraction:(norm(p)/norm(v))**2,residual,kernel_relative_residual:kernel,certainty_bound:1e-11,accepted:residual<=1e-11&&kernel<=1e-11,input:Array.from(v),projected:Array.from(p),contracted:Array.from(z),note:'Mathematical SU(2) carrier encoding of measured reflectance; retained energy is dimensionless and not a physical spin or sensor accuracy measurement.'};
}
const STAC='https://earth-search.aws.element84.com/v1/search';
const RAW='https://raw.githubusercontent.com/nicholaskouns-create/Identity/main/grid/data/raster-analysis/';
async function json(url,signal){const r=await fetch(url,{signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
function assetURL(s){if(s.startsWith('s3://')){const [bucket,...p]=s.slice(5).split('/');return 'https://'+bucket+'.s3.amazonaws.com/'+p.join('/')}return s}
export async function discover(center,signal){
 const lon=((center.lng+180)%360+360)%360-180,lat=center.lat;if(lat< -80||lat>84)throw Error('UTM sample outside supported latitude');
 const end=new Date(),q=new URLSearchParams({collections:'sentinel-2-c1-l2a',bbox:[lon-.015,lat-.015,lon+.015,lat+.015].join(','),datetime:new Date(end-100*864e5).toISOString()+'/'+end.toISOString(),limit:'100'});
 const d=await json(STAC+'?'+q,signal);
 return {center:[lon,lat],scenes:(d.features||[]).filter(s=>['scl',...BANDS].every(k=>s.assets?.[k])&&Number.isFinite(Date.parse(s.properties?.datetime))).sort((a,b)=>Date.parse(b.properties.datetime)-Date.parse(a.properties.datetime))};
}
export async function readPair(c,early,late,signal,progress=()=>{}){
 // Local browser dependency, generated and committed by acquisition workflow.
 const {fromUrl,proj4}=await import('../lib/raster/cog-reader.mjs');
 const [lon,lat]=c;const zone=Math.min(60,Math.max(1,Math.floor((lon+180)/6)+1)),epsg=(lat>=0?32600:32700)+zone;
 const utm='+proj=utm +zone='+zone+(lat<0?' +south':'')+' +datum=WGS84 +units=m +no_defs';
 const [x,y]=proj4('EPSG:4326',utm,c),n=100,step=20,left=Math.floor(x/step)*step-n*step/2,top=Math.ceil(y/step)*step+n*step/2;
 const corners=[[left,top],[left+n*step,top],[left+n*step,top-n*step],[left,top-n*step]].map(p=>proj4(utm,'EPSG:4326',p));
 async function read(s){
  const valid=new Array(n*n).fill(1),bands={},calibration={},assets={};
  for(const key of ['scl',...BANDS]){
   if(signal?.aborted)throw Error('Cancelled');progress(s.id+' · '+key);
   const a=s.assets[key],url=assetURL(a.href),t=await fromUrl(url,{allowFullFile:false},signal),im=await t.getImage();
   const code=im.getGeoKeys()?.ProjectedCSTypeGeoKey;if(code!==epsg)throw Error('Scene uses a different UTM grid; choose another overlapping scene');
   const [minx,miny,maxx,maxy]=im.getBoundingBox(),[dx,dy]=im.getResolution().map(Math.abs);
   const win=[(left-minx)/dx,(maxy-top)/dy,(left+n*step-minx)/dx,(maxy-(top-n*step))/dy].map(v=>Math.round(v));
   if(win[0]<0||win[1]<0||win[2]>im.getWidth()||win[3]>im.getHeight()||win[0]>=win[2]||win[1]>=win[3])throw Error('Selected scene does not cover full analysis window');
   const arr=await im.readRasters({window:win,width:n,height:n,samples:[0],interleave:true,resampleMethod:'nearest',signal});assets[key]=url;
   if(key==='scl'){for(let i=0;i<arr.length;i++)valid[i]=+[4,5,6].includes(arr[i]);continue}
   const meta=a['raster:bands']?.[0];if(!Number.isFinite(meta?.scale)||!Number.isFinite(meta?.offset))throw Error('Published scale/offset missing: '+key);
   calibration[key]={scale:meta.scale,offset:meta.offset};
   bands[key]=Array.from(arr,(v,i)=>{if(!Number.isFinite(v)||v===0||v===meta.nodata)valid[i]=0;return Math.round((v*meta.scale+meta.offset)*1e6)/1e6});
  }
  for(const k of BANDS)bands[k]=bands[k].map((v,i)=>valid[i]?v:0);
  return {id:s.id,time:s.properties.datetime,calibration,assets,valid,bands};
 }
 const before=await read(early),after=await read(late);
 return validatePair({schema:'grid-raster-pair-v1',provider:'Copernicus Sentinel-2 C1 L2A / Element 84 Earth Search',license:'Contains modified Copernicus Sentinel data',center:c,width:n,height:n,resolution_m:step,epsg,coordinates:corners,band_order:BANDS,quality:'SCL 4,5,6 only; no-data excluded; nearest-neighbor sampling',before,after});
}
function el(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e}
export function mountRasterScience(map,root){
 const box=el('section'),status=el('p','No raster requested.'),result=el('pre'),canvas=el('canvas'),productsSelect=el('select'),early=el('select'),late=el('select'),file=el('input'),row=el('input'),col=el('input');
 root.append(box);box.append(el('p','Measured reflectance → indices → temporal comparison → 125-dimensional carrier → E47 projection. Water/burn/stress indices are screening proxies, not confirmed events.'));
 status.setAttribute('role','status');result.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:20em;overflow:auto';canvas.style.cssText='width:100%;max-width:400px;image-rendering:pixelated';file.type='file';file.accept='.json,application/json';row.type=col.type='number';row.placeholder='Auto row';col.placeholder='Auto column';row.setAttribute('aria-label','Spectral window row');col.setAttribute('aria-label','Spectral window column');early.setAttribute('aria-label','Earlier scene');late.setAttribute('aria-label','Later scene');productsSelect.setAttribute('aria-label','Raster product');
 const button=(t,fn)=>{const b=el('button',t);b.onclick=fn;return b};
 let visible=true,pair=null,fields=null,discovered=null,ctl=null,receipt=null,url=null;
 function clear(){if(map.getLayer('raster-science'))map.removeLayer('raster-science');if(map.getSource('raster-science'))map.removeSource('raster-science');if(url)URL.revokeObjectURL(url);url=null}
 function install(d){pair=validatePair(d);fields=products(pair);receipt={schema:'grid-raster-science-v1',provider:pair.provider,quality:pair.quality,before:pair.before.id,after:pair.after.id,before_time:pair.before.time,after_time:pair.after.time,resolution_m:pair.resolution_m,center:pair.center,fields:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,stats(v)]))};status.textContent=pair.before.time+' → '+pair.after.time+' · '+pair.width+' × '+pair.height+' · '+pair.resolution_m+' m';result.textContent=JSON.stringify(receipt,null,2);draw()}
 function draw(){if(!visible||!pair)return;const [k,label,lo,hi]=PRODUCTS.find(x=>x[0]===productsSelect.value)||PRODUCTS[0];const a=fields[k];canvas.width=pair.width;canvas.height=pair.height;const ctx=canvas.getContext('2d'),im=ctx.createImageData(pair.width,pair.height);for(let i=0;i<a.length;i++){const v=a[i];if(!Number.isFinite(v))continue;const t=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));im.data[4*i]=Math.round(255*(1-t));im.data[4*i+1]=Math.round(255*t);im.data[4*i+2]=k==='waterchange'?Math.round(255*t):100;im.data[4*i+3]=255}ctx.putImageData(im,0,0);clear();map.addSource('raster-science',{type:'image',url:canvas.toDataURL('image/png'),coordinates:pair.coordinates});map.addLayer({id:'raster-science',type:'raster',source:'raster-science',paint:{'raster-opacity':.8,'raster-fade-duration':0,'raster-resampling':'nearest'}},map.getLayer('mrms-radar')?'mrms-radar':map.getLayer('states-line')?'states-line':undefined);status.textContent=label+' · '+stats(a).count+' valid values · display range '+lo+' to '+hi+' · transparent = masked'}
 async function run(fn){ctl?.abort();const c=new AbortController();ctl=c;try{await fn(c.signal)}catch(e){if(!c.signal.aborted)status.textContent='Unavailable · '+String(e.message||e)}finally{if(ctl===c)ctl=null}}
 const sample=button('Load measured Texas pair',()=>run(async signal=>{status.textContent='Loading archived measured data…';let d;try{d=await json(new URL('../data/raster-analysis/texas-pair.json',import.meta.url),signal)}catch{d=await json(RAW+'texas-pair.json',signal)}if(visible&&!signal.aborted){install(d);map.fitBounds([d.coordinates[3],d.coordinates[1]],{padding:35})}}));
 const find=button('Find Sentinel-2 scenes at map center',()=>run(async signal=>{status.textContent='Searching public Sentinel-2 COG catalogue…';const d=await discover(map.getCenter(),signal);if(!visible||signal.aborted)return;discovered=d;early.replaceChildren();late.replaceChildren();d.scenes.forEach((s,i)=>{const label=s.properties.datetime+' · cloud '+(s.properties['eo:cloud_cover']??'?')+'% · '+s.id;for(const sel of [early,late]){const o=el('option',label);o.value=i;sel.append(o)}});early.selectedIndex=Math.min(5,d.scenes.length-1);late.selectedIndex=0;status.textContent=d.scenes.length+' scenes; choose earlier and later acquisitions.'}));
 const read=button('Acquire selected pair · numerical bands',()=>run(async signal=>{if(!discovered)throw Error('Discover scenes first');const a=discovered.scenes[Number(early.value)],b=discovered.scenes[Number(late.value)];if(!a||!b||Date.parse(a.properties.datetime)>=Date.parse(b.properties.datetime))throw Error('Choose two chronological scenes');const d=await readPair(discovered.center,a,b,signal,t=>{if(!signal.aborted)status.textContent='Reading '+t});if(visible&&!signal.aborted)install(d)}));
 file.onchange=()=>run(async signal=>{const f=file.files?.[0];if(!f)return;if(f.size>30e6)throw Error('Local pair too large');const d=JSON.parse(await f.text());if(!signal.aborted&&visible)install(d)});
 for(const [id,label] of PRODUCTS){const o=el('option',label);o.value=id;productsSelect.append(o)}productsSelect.onchange=draw;
 const calc=button('Run E₄₇ spectral contraction',()=>{try{if(!pair)throw Error('Load measured raster first');const s=spectral(pair,row.value===''?null:Number(row.value),col.value===''?null:Number(col.value));receipt.spectral=s;void import('https://nicholaskouns-create.github.io/latent/circuit.mjs').then(m=>{m.mountCircuit(root,'RASTER');m.publish('RASTER',s)}).catch(()=>{});result.textContent=JSON.stringify(receipt,null,2);status.textContent='E47 · relative residual '+s.residual.toExponential(3)+' · '+(s.accepted?'tolerance satisfied':'tolerance not satisfied')}catch(e){status.textContent=String(e.message||e)}});
 function download(name,d){const a=el('a'),u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 box.append(sample,find,early,late,read,el('p','Or import a calibrated grid-raster-pair-v1 JSON file (including HLS-derived pairs prepared with Fmask).'),file,el('h3','Derived fields'),productsSelect,canvas,button('Remove raster overlay',clear),el('h3','KKP-R · 5 × 5 × 5 carrier'),row,col,calc,button('Export numeric raster pair',()=>{if(pair)download('grid-raster-pair.json',pair)}),button('Export analysis and spectral receipt',()=>{if(receipt)download('grid-raster-analysis.json',receipt)}),status,result,el('p','NDVI and NDMI are proxies; MNDWI > 0 is a configurable-by-code exploratory screen, not a flood classifier. dNBR requires appropriate before/after event dates. Same-sensor 20 m common grid; not native 30 m HLS. No automatic attribution.'));
 return {setVisible(on){visible=!!on;if(!visible){ctl?.abort();clear()}}};
}
