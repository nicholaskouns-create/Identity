// Independent public imagery and telemetry for Grid × Radar. No client secrets.
const GIBS='https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi';
const SW='https://services.swpc.noaa.gov';
// Raw static repository files are independent of Pages rebuild cadence.
const SNAP=new URL('https://raw.githubusercontent.com/nicholaskouns-create/Identity/main/grid/data/sensors/');
const wms=(base,layer,time)=>base+'?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS='+encodeURIComponent(layer)+'&STYLES=&SRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=256&HEIGHT=256&FORMAT=image/png&TRANSPARENT=TRUE'+(time?'&TIME='+encodeURIComponent(time):'');
export const imagery=[
 {id:'viirs',label:'VIIRS NOAA-20 true color',match:/^VIIRS_NOAA20_CorrectedReflectance_TrueColor$/,kind:'daily',note:'Optical reflectance; clouds obscure the surface.'},
 {id:'modis',label:'MODIS Terra true color',match:/^MODIS_Terra_CorrectedReflectance_TrueColor$/,kind:'daily',note:'Optical reflectance; not ground precipitation.'},
 {id:'goes-e',label:'GOES East GeoColor',match:/^GOES_(?:East|19).*GeoColor/i,kind:'instant',note:'Cloud radiance; not ground rain or wind.'},
 {id:'goes-w',label:'GOES West GeoColor',match:/^GOES_(?:West|18).*GeoColor/i,kind:'instant',note:'Cloud radiance; not ground rain or wind.'},
 {id:'goes-ir',label:'GOES infrared brightness temperature',match:/^GOES_.*(?:Band13|Band_13|Infrared|Brightness_Temp)/i,kind:'instant',note:'Brightness temperature, not surface temperature.'},
 {id:'imerg',label:'IMERG precipitation',match:/^IMERG.*(?:Precipitation_Rate|Precipitation)/i,kind:'instant',note:'Satellite-derived precipitation estimate.'},
 {id:'lights',label:'VIIRS nighttime lights',match:/^VIIRS.*(?:Black_Marble|BlackMarble|Nighttime_Lights)/i,kind:'daily',note:'Radiance proxy; not an outage measurement.'},
 {id:'aod',label:'Aerosol optical depth',match:/^(?:MODIS|VIIRS).*Aerosol_Optical_Depth/i,kind:'daily',note:'Column optical depth; not surface PM2.5.'},
 {id:'hls-s30',label:'HLS Sentinel-2 30 m browse imagery',match:/^HLS_S30_Nadir_BRDF_Adjusted_Reflectance$/,kind:'daily',maxzoom:13,note:'Harmonized surface reflectance; browse raster, not raw COG bands.'},
 {id:'hls-l30',label:'HLS Landsat 30 m browse imagery',match:/^HLS_L30_Nadir_BRDF_Adjusted_Reflectance$/,kind:'daily',maxzoom:13,note:'Harmonized surface reflectance; browse raster, not raw COG bands.'},
 {id:'ortho',label:'USGS aerial / satellite imagery',tiles:'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}',maxzoom:16,note:'Published mosaic; date varies by location.'},
 {id:'terrain',label:'USGS 3DEP elevation / relief',tiles:'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png32&f=image&renderingRule=%7B%22rasterFunction%22%3A%22Hillshade%22%7D',maxzoom:16,note:'Terrain visualization, not a new observation.'},
 {id:'flood',label:'FEMA NFHL flood hazard',tiles:'https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/export?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png32&transparent=true&f=image',maxzoom:16,note:'Mapped flood hazard, not current inundation.'}
];
const json=async(url,options={})=>{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000),...options});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
let caps;
async function catalog(){
 if(!caps)caps=(async()=>{const r=await fetch(GIBS+'?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities',{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('GIBS capabilities HTTP '+r.status);const xml=new DOMParser().parseFromString(await r.text(),'text/xml');return [...xml.getElementsByTagName('Layer')].map(l=>{const ch=[...l.children],name=ch.find(x=>x.localName==='Name')?.textContent;const t=ch.find(x=>['Extent','Dimension'].includes(x.localName)&&x.getAttribute('name')==='time'&&x.getAttribute('default'));return {name,date:t?.getAttribute('default')||null}}).filter(x=>x.name)})().catch(e=>{caps=null;throw e});return caps;
}
export function lastRecord(data){
 if(!Array.isArray(data)||!data.length)return null;
 if(Array.isArray(data[0])){const header=data[0];const row=data.slice(1).reverse().find(x=>Array.isArray(x)&&x.slice(1).some(v=>v!==null&&v!==''));return row?Object.fromEntries(header.map((k,i)=>[k,row[i]])):null}
 return [...data].reverse().find(x=>x&&typeof x==='object')||null;
}
const direct=[
 ['kp','NOAA planetary Kp',SW+'/products/noaa-planetary-k-index.json'],
 ['mag','NOAA solar wind magnetic field (nT)',SW+'/json/rtsw/rtsw_mag_1m.json'],
 ['plasma','NOAA solar wind plasma',SW+'/json/rtsw/rtsw_plasma_1m.json'],
 ['xray','GOES X-ray flux',SW+'/json/goes/primary/xrays-6-hour.json'],
 ['proton','GOES proton flux',SW+'/json/goes/primary/integral-protons-6-hour.json'],
 ['orbit','CelesTrak weather satellite orbital elements','https://celestrak.org/NORAD/elements/gp.php?GROUP=weather&FORMAT=json']
];
const staticFeeds=[['firms','NASA FIRMS thermal detections'],['smoke','NOAA HMS smoke polygons'],['donki','NASA DONKI CME analyses'],['water','USGS water gauges (nine-site sample)'],['eia','EIA balancing-area hourly electricity'],['goes','NOAA open-data GOES product inventory']];
export function mountSensors(map,root){
 const box=document.createElement('section');box.style.cssText='border-top:1px solid #45606c;margin-top:12px;padding-top:12px;font-size:12px';
 box.innerHTML='<div class="eyebrow">Satellite × multi-sensor observatory</div><p>Independent public observations and models. Optical radiance, radar dBZ, thermal detections and electricity measurements retain separate units and clocks.</p><div data-imagery></div><label>Imagery opacity <input data-opacity type="range" min="0" max="100" value="70"></label><p><button data-refresh>Refresh selected imagery</button></p><div data-telemetry></div><button data-weather>Sample weather at map center</button> <button data-hls>Find recent 30 m HLS scenes</button><p data-point aria-live="polite"></p><pre data-output style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:22em;overflow:auto"></pre><button data-export>Export sensor receipt</button><p>Data attribution: NASA GIBS / FIRMS, NOAA, USGS, FEMA, EIA, CelesTrak, Open-Meteo (CC BY 4.0). HLS catalog search and HLS browse imagery are separate; browse layers depend on GIBS capabilities. No ground-level wind, outage, wildfire confirmation or causality is inferred from radiance.</p>';
 root.append(box);const q=s=>box.querySelector(s), states={}, enabled=new Set(), pending=new Set(), active=new Map();let visible=false, timer=null, opacity=.7;
 const stamp=()=>new Date().toISOString();
 const receipt=(id,info)=>{states[id]={...info,retrieved_at:stamp()};const out=box.querySelector('[data-status="'+id+'"]');if(out)out.textContent=info.status+' · '+(info.time||'acquisition unknown')+(info.detail?' · '+info.detail:'')};
 const sid=id=>'sensor-'+id;
 const remove=id=>{if(map.getLayer(sid(id)))map.removeLayer(sid(id));if(map.getSource(sid(id)))map.removeSource(sid(id));active.delete(id)};
 for(const f of imagery){const row=document.createElement('div');row.style.margin='6px 0';row.innerHTML='<label><input type="checkbox"> '+f.label+'</label><div data-status="'+f.id+'" style="opacity:.75">Off · '+f.note+'</div>';q('[data-imagery]').append(row);row.querySelector('input').onchange=e=>{if(e.target.checked){enabled.add(f.id);render(f)}else{enabled.delete(f.id);remove(f.id);receipt(f.id,{status:'off'})}}}
 async function render(f){
 if(!visible||!enabled.has(f.id)||pending.has(f.id))return;pending.add(f.id);receipt(f.id,{status:'requesting',detail:f.note});
 try{let tiles=f.tiles,time=null,name=f.id;
 if(!tiles){const layer=(await catalog()).find(x=>f.match.test(x.name));if(!layer)throw Error('No matching published Web Mercator layer');name=layer.name;time=layer.date;tiles=wms(GIBS,name,time)}
 if(!visible||!enabled.has(f.id))return;remove(f.id);
 const before=map.getLayer('mrms-radar')?'mrms-radar':map.getLayer('states-line')?'states-line':undefined;
 map.addSource(sid(f.id),{type:'raster',tiles:[tiles],tileSize:256,maxzoom:f.maxzoom||9,attribution:f.tiles?f.label:'NASA GIBS'});
 active.set(f.id,{name,time});map.addLayer({id:sid(f.id),type:'raster',source:sid(f.id),paint:{'raster-opacity':opacity,'raster-fade-duration':0}},before);
 receipt(f.id,{status:'tiles requested',time,detail:name+' · '+f.note+' · service default time is not pixel acquisition'});
 }catch(e){receipt(f.id,{status:'unavailable',detail:String(e.message||e)})}finally{pending.delete(f.id)}}
 map.on('sourcedata',e=>{if(e.sourceId?.startsWith('sensor-')&&e.isSourceLoaded&&e.sourceDataType==='content'){const id=e.sourceId.slice(7),a=active.get(id);if(a)receipt(id,{status:'source loaded (coverage unverified)',time:a.time,detail:a.name})}});
 map.on('error',e=>{const id=(e.sourceId||e.source?.id||'').replace(/^sensor-/,'');if(active.has(id))receipt(id,{status:'tile error',detail:String(e.error?.message||'Source error')})});
 q('[data-opacity]').oninput=e=>{opacity=Number(e.target.value)/100;for(const id of active.keys())if(map.getLayer(sid(id)))map.setPaintProperty(sid(id),'raster-opacity',opacity)};
 const refresh=()=>{caps=null;return Promise.all(imagery.filter(f=>enabled.has(f.id)).map(render))};q('[data-refresh]').onclick=refresh;
 const output=q('[data-output]');
 function report(id,value){output.textContent=JSON.stringify({feed:id,...value},null,2)}
 function features(id,fc){remove(id);map.addSource(sid(id),{type:'geojson',data:fc});map.addLayer({id:sid(id),source:sid(id),type:'fill',filter:['==',['geometry-type'],'Polygon'],paint:{'fill-color':'#dab879','fill-opacity':.25}});map.addLayer({id:sid(id)+'-points',source:sid(id),type:'circle',filter:['==',['geometry-type'],'Point'],paint:{'circle-radius':4,'circle-color':'#ff9051','circle-stroke-color':'#111','circle-stroke-width':1}})}
 // Remove auxiliary point layer before replacing the GeoJSON source.
 function clearGeo(id){if(map.getLayer(sid(id)+'-points'))map.removeLayer(sid(id)+'-points');remove(id)}
 for(const [id,label,url] of [...direct,...staticFeeds]){
 const row=document.createElement('div');row.style.margin='5px 0';const b=document.createElement('button');b.textContent=label;row.append(b);const off=document.createElement('button');off.textContent='Clear';off.onclick=()=>clearGeo(id);if(!url)row.append(off);const st=document.createElement('div');st.dataset.status=id;st.textContent='Not requested';row.append(st);q('[data-telemetry]').append(row);
 b.onclick=async()=>{receipt(id,{status:'requesting'});try{let d;if(url){d=await json(url)}else{try{d=await json(new URL(id+'.json',SNAP))}catch{d=await json(new URL('../data/sensors/'+id+'.json',import.meta.url))}}if(!visible)return;if(!url){if(d.status!=='ok')throw Error(d.status+' · '+(d.reason||'No published snapshot'));if(d.data?.type==='FeatureCollection'){clearGeo(id);features(id,d.data)}receipt(id,{status:'snapshot',time:d.observed_at,detail:'published '+d.fetched_at});report(id,{published_at:d.fetched_at,observed_at:d.observed_at,data:d.data?.type==='FeatureCollection'?{features:d.data.features.length}:d.data});}else{const v=id==='orbit'?d.slice(0,20):lastRecord(d);if(!v)throw Error('Empty feed');receipt(id,{status:'retrieved',time:v.time_tag||v.time||v.EPOCH||null,detail:id==='orbit'?'Orbital elements only; no pass prediction':''});report(id,{data:v})}}catch(e){receipt(id,{status:'unavailable',detail:String(e.message||e)});report(id,{error:String(e.message||e)})}};
 }
 q('[data-weather]').onclick=async()=>{const p=map.getCenter();try{const params=new URLSearchParams({latitude:p.lat.toFixed(4),longitude:p.lng.toFixed(4),current:'temperature_2m,wind_speed_10m,wind_gusts_10m',hourly:'shortwave_radiation,direct_normal_irradiance',forecast_days:'1',timezone:'UTC'});const d=await json('https://api.open-meteo.com/v1/forecast?'+params);const i=d.hourly?.time?.findIndex(t=>t===d.current?.time?.slice(0,13)+':00');const v={current:d.current,units:d.current_units,irradiance:i>=0?{time:d.hourly.time[i],shortwave_radiation:d.hourly.shortwave_radiation[i],direct_normal_irradiance:d.hourly.direct_normal_irradiance[i],units:d.hourly_units}:null};receipt('weather',{status:'model sample',time:d.current?.time,detail:'UTC'});report('weather',{coordinates:[p.lng,p.lat],...v})}catch(e){report('weather',{error:String(e.message||e)})}};
 q('[data-hls]').onclick=async()=>{const p=map.getCenter(),end=new Date(),start=new Date(end-14*864e5);try{const d=await json('https://cmr.earthdata.nasa.gov/stac/LPCLOUD/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({collections:['HLSL30.v2.0','HLSS30.v2.0'],bbox:[p.lng-.05,p.lat-.05,p.lng+.05,p.lat+.05],datetime:start.toISOString()+'/'+end.toISOString(),limit:10})});const scenes=(d.features||[]).map(f=>({id:f.id,datetime:f.properties?.datetime,cloud:f.properties?.['eo:cloud_cover'],links:f.links?.filter(l=>l.rel==='self')}));receipt('hls',{status:'catalog search',detail:scenes.length+' scenes; assets may require Earthdata authentication'});report('hls',{scenes})}catch(e){report('hls',{error:String(e.message||e)})}};
 q('[data-export]').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:'grid-radar-sensors-v1',exported_at:stamp(),sources:states,imagery:[...enabled],map_view:map.getCenter().toArray()},null,2)],{type:'application/json'}));a.download='grid-radar-sensors.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 return {setVisible(on){visible=!!on;box.hidden=!visible;if(on){refresh();if(!timer)timer=setInterval(refresh,600000)}else{clearInterval(timer);timer=null;for(const id of [...active.keys()])remove(id);for(const [id] of staticFeeds)clearGeo(id)}}};
}
