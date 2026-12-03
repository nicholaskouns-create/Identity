// Lazy Earth instrument. No requests until its panel is expanded and a feed chosen.
const RAW='https://raw.githubusercontent.com/nicholaskouns-create/Identity/main/grid/data/earth-feeds/';
const GIBS='https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi';
const STAC='https://earth-search.aws.element84.com/v1/search';
const CMR='https://cmr.earthdata.nasa.gov/search/granules.json';
export const EARTH_FEEDS=[
 {id:'sar',label:'Sentinel-1 SAR',collection:'sentinel-1-grd',days:60,kind:'Scene footprints, source assets and RTC browse where available',color:'#a6a6ff'},
 {id:'dem',label:'Copernicus DEM 30 m',collection:'cop-dem-glo-30',kind:'Elevation tile footprints, DEM assets and terrain browse',color:'#a0c88d'},
 {id:'landsat',label:'Landsat Collection 2',collection:'landsat-c2-l2',days:90,kind:'Multispectral scene footprints, source assets and browse',color:'#f3cb73'},
 {id:'hrrr',label:'NOAA HRRR',kind:'Selected-location model sample',color:'#81baff'},
 {id:'smap',label:'NASA SMAP',short:'SPL3SMP_E',layer:/SMAP.*(?:Soil_Moisture|SoilMoisture)/i,kind:'Soil moisture browse + granule metadata',color:'#61baa5'},
 {id:'grace',label:'NASA GRACE-FO',short:'TELLUS_GRAC-GRFO_MASCON_CRI_GRID_RL06.3_V4',global:true,layer:/GRACE.*(?:Water|Mass|Equivalent)/i,kind:'Water storage browse if advertised + granule metadata',color:'#50a0de'},
 {id:'gedi',label:'NASA GEDI',short:'GEDI02_A',kind:'LiDAR granule metadata; not canopy heights',color:'#9cce80'},
 {id:'icesat',label:'NASA ICESat-2',short:'ATL06',kind:'Land ice elevation granule metadata; not elevations',color:'#b7dfff'},
 {id:'glm',label:'NOAA GLM',kind:'Observed lightning flash centroids (static snapshot)',color:'#ffdc54'},
 {id:'oisst',label:'NOAA OISST',kind:'Analyzed sea surface temperature (sampled static grid)',color:'#ef8b67'}
];
const params=(base,p)=>base+'?'+new URLSearchParams(p);
async function request(url,signal,format='json'){
 const r=await fetch(url,{signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);
 return format==='text'?r.text():r.json();
}
export function queryBounds(map){
 const p=map.getCenter(),lat=Math.max(-89,Math.min(89,p.lat)),lon=((p.lng+180)%360+360)%360-180;
 return [Math.max(-180,lon-.35),Math.max(-90,lat-.35),Math.min(180,lon+.35),Math.min(90,lat+.35)];
}
function fc(features){return {type:'FeatureCollection',features}}
function point(lon,lat,properties){return {type:'Feature',geometry:{type:'Point',coordinates:[lon,lat]},properties}}
export async function retrieveEarth(feed,map,signal){
 const p=map.getCenter(),bounds=queryBounds(map).join(',');
 if(feed.collection){
  const q={collections:feed.collection,bbox:bounds,limit:15};
  if(feed.days){const end=new Date();q.datetime=new Date(end-feed.days*86400000).toISOString()+'/'+end.toISOString()}
  const d=await request(params(STAC,q),signal);
  const features=(d.features||[]).filter(x=>x.geometry).map(x=>({type:'Feature',geometry:x.geometry,properties:{id:x.id,datetime:x.properties?.datetime,cloud_cover:x.properties?.['eo:cloud_cover'],assets:JSON.stringify(Object.fromEntries(Object.entries(x.assets||{}).map(([k,a])=>[k,{href:a.href,type:a.type,roles:a.roles}])) )}}));
  return {status:'ok',kind:feed.kind,data:fc(features),scope:'Map center ±0.35°; catalog geometry, not measured pixel data',observed_at:features.map(x=>x.properties.datetime).filter(Boolean).sort().at(-1)||null}
 }
 if(feed.short){
  const q={short_name:feed.short,page_size:15,'sort_key[]':'-start_date'};if(!feed.global)q.bounding_box=bounds;
  const d=await request(params(CMR,q),signal);const rows=(d.feed?.entry||[]).map(a=>({id:a.id,title:a.title,time_start:a.time_start,time_end:a.time_end,boxes:a.boxes,polygons:a.polygons,links:a.links}));
  return {status:'ok',kind:'Granule metadata',data:rows,observed_at:rows.map(x=>x.time_end).filter(Boolean).sort().at(-1)||null,scope:'Published acquisition metadata, not numeric retrieval; source assets may require Earthdata login'}
 }
 if(feed.id==='hrrr'){
  const d=await request(params('https://api.open-meteo.com/v1/forecast',{latitude:p.lat,longitude:p.lng,models:'ncep_hrrr_conus',current:'temperature_2m,wind_speed_10m,wind_gusts_10m,relative_humidity_2m',timezone:'UTC'}),signal);
  if(!d.current)throw Error('Model sample absent');
  return {status:'ok',kind:'HRRR model sample (Open-Meteo CC BY 4.0)',data:fc([point(d.longitude,d.latitude,{...d.current,units:JSON.stringify(d.current_units)})]),observed_at:d.current.time,scope:'Model valid time UTC; not station observation'}
 }
 throw Error('Static snapshot feed');
}
export function mountEarthFeeds(map,root){
 const panel=document.createElement('section');panel.innerHTML='<div class="eyebrow">Advanced Earth telemetry · lazy load</div><p>Choose independent feeds after the map initializes. Live queries use the map center; fallback archives have their own scope. No raw LiDAR or SAR values inferred from catalog geometry.</p><div data-rows></div><pre data-result style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:20em;overflow:auto"></pre><button data-export>Export advanced feed receipt</button>';
 root.append(panel);const rows=panel.querySelector('[data-rows]'),out=panel.querySelector('[data-result]'),receipts={},jobs=new Map(),selected=new Set(),controls=new Map();let enabled=true,capPromise=null,timer=null;
 const source=id=>'earthfeed-'+id;
 function clear(id){for(const k of ['-fill','-line','-point','-raster'])if(map.getLayer(source(id)+k))map.removeLayer(source(id)+k);for(const k of ['', '-browse'])if(map.getSource(source(id)+k))map.removeSource(source(id)+k)}
 function stop(id){selected.delete(id);jobs.get(id)?.abort();jobs.delete(id);clear(id);const c=controls.get(id);if(c)c.check.checked=false;}
 function plot(f,data){
  if(data?.type!=='FeatureCollection')return;
  const s=source(f.id);map.addSource(s,{type:'geojson',data});
  map.addLayer({id:s+'-fill',source:s,type:'fill',filter:['==',['geometry-type'],'Polygon'],paint:{'fill-color':f.color,'fill-opacity':.10}});
  map.addLayer({id:s+'-line',source:s,type:'line',filter:['==',['geometry-type'],'Polygon'],paint:{'line-color':f.color,'line-width':1.2}});
  map.addLayer({id:s+'-point',source:s,type:'circle',filter:['==',['geometry-type'],'Point'],paint:{'circle-radius':f.id==='glm'?3:5,'circle-color':f.color,'circle-opacity':.8,'circle-stroke-width':.6,'circle-stroke-color':'#111'}});
 }
 async function snapshot(f,signal){
  for(const base of [RAW,new URL('../data/earth-feeds/',import.meta.url).href]){try{const d=await request(base+f.id+'.json',signal);if(d.status==='ok')return d;throw Error(d.reason||d.status)}catch(e){if(signal.aborted)throw e;if(base!==RAW)throw e}}
 }
 async function browse(f,signal){
  if(f.collection){
   const collection={sar:'sentinel-1-rtc',dem:'cop-dem-glo-30',landsat:'landsat-c2-l2'}[f.id];
   const p=map.getCenter(),q={collections:collection,bbox:queryBounds(map).join(','),limit:12};
   if(f.days){const end=new Date();q.datetime=new Date(end-f.days*86400000).toISOString()+'/'+end.toISOString()}
   const d=await request(params('https://planetarycomputer.microsoft.com/api/stac/v1/search',q),signal);
   const scenes=(d.features||[]).filter(x=>!x.bbox||(p.lng>=x.bbox[0]&&p.lng<=x.bbox[2]&&p.lat>=x.bbox[1]&&p.lat<=x.bbox[3]));
   scenes.sort((a,b)=>(a.properties?.['eo:cloud_cover']??100)-(b.properties?.['eo:cloud_cover']??100));
   const item=scenes[0];if(!item||signal.aborted)return null;
   const qp=new URLSearchParams({collection,item:item.id,format:'png'});
   if(f.id==='sar'){qp.append('assets','vv');qp.set('rescale','0,0.5')}
   if(f.id==='dem'){qp.append('assets','data');qp.set('rescale','0,4000');qp.set('colormap_name','terrain')}
   if(f.id==='landsat'){if(item.assets?.visual)qp.append('assets','visual');else{for(const a of ['red','green','blue'])qp.append('assets',a);qp.set('rescale','7273,20000')}}
   const tilejson=await request('https://planetarycomputer.microsoft.com/api/data/v1/item/tilejson.json?'+qp,signal);
   if(!tilejson.tiles?.length||signal.aborted)return null;
   const s=source(f.id);map.addSource(s+'-browse',{type:'raster',tiles:tilejson.tiles,tileSize:256,maxzoom:tilejson.maxzoom||14,attribution:'Copernicus / USGS · Microsoft Planetary Computer'});
   map.addLayer({id:s+'-raster',source:s+'-browse',type:'raster',paint:{'raster-opacity':.75}},map.getLayer('mrms-radar')?'mrms-radar':map.getLayer('states-line')?'states-line':undefined);
   return {layer:collection,item:item.id,requested_time:item.properties?.datetime||null,note:'Independent browse scene; tile coverage and numerical pixel calibration unverified'};
  }
  if(!f.layer)return null;
  if(!capPromise)capPromise=request(GIBS+'?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities',AbortSignal.timeout(30000),'text').then(text=>{const xml=new DOMParser().parseFromString(text,'text/xml');return [...xml.getElementsByTagName('Layer')].map(l=>{const ch=[...l.children],name=ch.find(x=>x.localName==='Name')?.textContent;const time=ch.find(x=>['Extent','Dimension'].includes(x.localName)&&x.getAttribute('name')==='time')?.getAttribute('default');return {name,time}}).filter(x=>x.name)}).catch(e=>{capPromise=null;throw e});
  const a=(await capPromise).find(x=>f.layer.test(x.name));if(!a||signal.aborted)return null;
  const t=GIBS+'?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS='+encodeURIComponent(a.name)+'&STYLES=&SRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=256&HEIGHT=256&FORMAT=image/png&TRANSPARENT=TRUE'+(a.time?'&TIME='+encodeURIComponent(a.time):'');
  const s=source(f.id);map.addSource(s+'-browse',{type:'raster',tiles:[t],tileSize:256,maxzoom:7,attribution:'NASA GIBS'});
  map.addLayer({id:s+'-raster',source:s+'-browse',type:'raster',paint:{'raster-opacity':.65}},map.getLayer('mrms-radar')?'mrms-radar':map.getLayer('states-line')?'states-line':undefined);
  return {layer:a.name,requested_time:a.time||null,note:'Tiles requested; pixel acquisition and coverage unverified'}
 }
 async function load(f){
  if(!enabled||!selected.has(f.id)||jobs.has(f.id))return;
  const ctl=new AbortController(),signal=AbortSignal.any([ctl.signal,AbortSignal.timeout(45000)]);jobs.set(f.id,ctl);const c=controls.get(f.id);c.status.textContent='Loading…';
  try{
   let d,mode='live request';try{d=await retrieveEarth(f,map,signal)}catch(e){if(signal.aborted)throw e;d=await snapshot(f,signal);mode='static snapshot'}
   if(signal.aborted||!selected.has(f.id)||!enabled)return;
   clear(f.id);plot(f,d.data);let b=null;try{b=await browse(f,signal)}catch(e){b={error:String(e.message||e)}}
   if(signal.aborted||!selected.has(f.id)||!enabled){clear(f.id);return}
   const n=d.data?.features?.length??d.data?.length??0;
   receipts[f.id]={mode,kind:d.kind,scope:d.scope,observed_at:d.observed_at||null,fetched_at:d.fetched_at||null,retrieved_at:new Date().toISOString(),records:n,browse:b};
   c.status.textContent=mode+' · '+n+' records · '+(d.observed_at||'time unknown')+' · '+(d.scope||'')+(b?.layer?' · browse requested':'');
   out.textContent=JSON.stringify({feed:f.label,...receipts[f.id],sample:(d.data?.features||d.data||[]).slice(0,3)},null,2);
  }catch(e){if(!ctl.signal.aborted){c.status.textContent='Unavailable · '+String(e.message||e);receipts[f.id]={status:'unavailable',retrieved_at:new Date().toISOString(),reason:String(e.message||e)}}}
  finally{if(jobs.get(f.id)===ctl)jobs.delete(f.id)}
 }
 for(const f of EARTH_FEEDS){
  const row=document.createElement('div');row.style.margin='8px 0';const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';label.append(check,document.createTextNode(' '+f.label));const refresh=document.createElement('button');refresh.textContent='Refresh';const status=document.createElement('div');status.textContent='Off · '+f.kind;status.setAttribute('role','status');row.append(label,document.createTextNode(' '),refresh,status);rows.append(row);controls.set(f.id,{check,status});
  check.onchange=()=>{if(check.checked){selected.add(f.id);load(f)}else{stop(f.id);status.textContent='Off · '+f.kind}};
  refresh.onclick=()=>{check.checked=true;selected.add(f.id);load(f)};
 }
 panel.querySelector('[data-export]').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:'grid-advanced-earth-v1',feeds:receipts},null,2)],{type:'application/json'}));a.download='grid-advanced-earth.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 function setVisible(on){enabled=!!on;if(enabled){if(!timer)timer=setInterval(()=>{for(const f of EARTH_FEEDS)if(selected.has(f.id)&&['glm','hrrr','oisst'].includes(f.id))load(f)},600000)}else{clearInterval(timer);timer=null;for(const id of [...selected])stop(id)}}
 setVisible(true);return {setVisible};
}
