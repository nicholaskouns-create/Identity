// Grid × Radar: publisher-authorized public environmental observation portals.
// No camera request until selected; no recording, identification, control or tracking.
export const PORTALS=[
 ['global-windy','Global','Weather','Windy public webcam map','https://www.windy.com/webcams','Worldwide publisher directory; no API key embedded'],
 ['global-index','Global','Weather','WorldEye camera directory','https://worldeye.app/live-webcams','External catalogue; availability and rights vary'],
 ['ca-fire','North America','Wildfire','ALERTCalifornia · UC San Diego','https://cameras.rd.alertcalifornia.org/','Public backcountry wildfire camera network'],
 ['us-volcano','North America','Volcano','USGS Volcano Hazards','https://www.usgs.gov/programs/VHP/multimedia/webcams','Hawaii, Cascades and other observatory views'],
 ['kilauea','North America','Volcano','USGS Kīlauea summit','https://www.usgs.gov/volcanoes/kilauea/summit-webcams','Optical and thermal volcano observations'],
 ['us-buoy','North America','Coast','NOAA NDBC BuoyCAM','https://www.ndbc.noaa.gov/buoycams.shtml','Marine visibility and sea-state context'],
 ['us-faa','North America','Weather','FAA WeatherCams','https://weathercams.faa.gov/cameras','Aviation weather and visibility'],
 ['us-nps','North America','Weather','NPS air quality webcams','https://www.nps.gov/features/ard/webcams/','Landscape visibility, smoke and haze'],
 ['us-air','North America','Wildfire','AirNow webcam directory','https://airnow-blue.app.cloud.gov/resources/web-cams/','Air quality visual context'],
 ['ecuador','South America','Volcano','Ecuador IG-EPN volcano cameras','https://apps2.igepn.edu.ec/IG/webcams.html','Cotopaxi, Sangay and other volcano views'],
 ['finland','Europe','Weather','Fintraffic road weather cameras','https://www.digitraffic.fi/en/road-traffic/','Official weather-camera API and documentation'],
 ['iceland','Europe','Volcano','Visit Reykjanes eruption webcams','https://www.visitreykjanes.is/en/volcano-eruption/eruption-information-everything-you-need-to-know/webcams-from-the-eruption-site','Publisher-linked eruption views'],
 ['iceland-weather','Europe','Weather','Iceland road weather and conditions','https://umferdin.is/en','Official conditions portal'],
 ['etna','Europe','Volcano','INGV Etna observatory','https://www.ct.ingv.it/sezioniesterne/webcam/WebcamEtna.php','Optical volcano monitoring'],
 ['italy','Europe','Volcano','INGV real-time volcano data','https://www.ingv.it/en/real-time-data-volcanoes-maps','Etna, Stromboli, Vulcano'],
 ['japan-river','Asia','Flood','Japan MLIT river disaster portal','https://www.river.go.jp/portal/','River cameras and water hazard information'],
 ['philippines','Asia','Volcano','PHIVOLCS Kanlaon observation','https://wovodat.phivolcs.dost.gov.ph/monitor/instruments?volcano=kvo','Published representative volcano snapshots'],
 ['nz-volcano','Oceania','Volcano','GeoNet volcano cameras','https://www.geonet.org.nz/about/volcano/cameras','Earth Sciences New Zealand'],
 ['au-isaac','Oceania','Flood','Isaac Regional Council flood cameras','https://dashboard.isaac.qld.gov.au/viewCameras','Public flood observation dashboard'],
 ['au-lockyer','Oceania','Flood','Lockyer Valley flood cameras','https://disaster.lvrc.qld.gov.au/viewCameras','Council flood monitoring'],
 ['au-ipswich','Oceania','Flood','Ipswich disaster dashboard','https://disaster.ipswich.qld.gov.au/','Council flood awareness cameras'],
 ['au-coast','Oceania','Coast','NSW coastal bar webcams','https://www.nsw.gov.au/driving-boating-and-transport/boating-and-marine/using-waterways-boating-and-transport-information/conditions-weather-and-tides/webcams','Coastal weather and water conditions'],
 ['za-weather','Africa','Weather','Cape Town Table Mountain public view','https://opencam.live/cameras/south-africa/cape-town/table-mountain-5295af','Third-party scenic weather view; publisher rights retained']
].map(([id,region,hazard,title,url,note])=>({id,region,hazard,title,url,note}));
export const GEO_CAMERAS=[
 ['raoulisland','Rangitāhua / Raoul Island'],['ngauruhoe','Ngauruhoe west'],['ruapehunorth','Ruapehu north'],['ruapehusouth','Ruapehu south'],['ruapehueast','Ruapehu east'],['taranaki','Taranaki Maunga'],['tongariro','Tongariro north'],['tongarirotemaaricrater','Te Maari Crater'],['ngauruhoetongariro','Ngauruhoe / Tongariro east'],['tekaha','Whakaari from Te Kaha'],['whakatane','Whakaari from Whakatāne']
].map(([id,title])=>({id,title,region:'New Zealand'}));
const endpoint='https://tie.digitraffic.fi/api/weathercam/v1/stations';
export function parseFinland(d){
 return (d.features||[]).flatMap(f=>{
  const p=f.properties||{},c=f.geometry?.coordinates;
  if(!Array.isArray(c)||!c.slice(0,2).every(Number.isFinite)||p.collectionStatus!=='GATHERING'||p.state==='REMOVED')return [];
  const presets=(p.presets||[]).filter(x=>x.inCollection===true&&typeof x.id==='string'&&/^C\d{7,10}$/.test(x.id));
  return presets.length?[{id:String(p.id||f.id),title:p.names?.en||p.names?.fi||p.name||String(p.id||f.id),coordinates:c.slice(0,2),presets:presets.map(x=>({id:x.id,title:x.presentationName||x.id,url:'https://weathercam.digitraffic.fi/'+x.id+'.jpg'}))}]:[];
 });
}
function el(tag,text){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x}
function link(url,label){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
export function mountGroundCameras(map,root){
 const region=el('select'),hazard=el('select'),search=el('input'),list=el('div'),viewer=el('div'),status=el('p','No remote camera requested.'),station=el('select'),preset=el('select');
 const panel=el('section');root.append(panel);panel.append(el('p','Public environmental views for situational awareness; publisher timestamps and official warnings remain independent. No camera images are recorded.'));
 for(const [sel,values] of [[region,['All regions',...new Set(PORTALS.map(p=>p.region))]],[hazard,['All hazards',...new Set(PORTALS.map(p=>p.hazard))]]]){
  for(const v of values){const opt=el('option',v);opt.value=v;sel.append(opt)}
 }
 region.setAttribute('aria-label','Region');hazard.setAttribute('aria-label','Hazard');search.placeholder='Search camera portals';search.setAttribute('aria-label','Search camera portals');
 panel.append(region,hazard,search,list,el('h3','Direct observation snapshots'),status,viewer);
 let visible=true,active=null,timer=null,img=null,stations=[],generation=0,controller=null;
 const stop=()=>{generation++;clearInterval(timer);timer=null;active=null;if(img){img.removeAttribute('src');img.remove();img=null}viewer.replaceChildren();status.textContent='No remote camera requested.'};
 function showImage(title,url,interval,source,portal){
  if(!visible)return;stop();const my=generation;active={title,url};viewer.append(el('h4',title),link(portal,'Open publisher'),el('p',source+' · Latest published still; observation time may be printed on image.'));
  img=el('img');img.alt=title+' latest published camera image';img.style.cssText='display:block;max-width:100%;width:100%;height:auto;margin-top:8px';img.referrerPolicy='no-referrer';viewer.append(img);
  const refresh=()=>{if(!visible||my!==generation||!img)return;const u=new URL(url);u.searchParams.set('_grid',Date.now());status.textContent='Requesting '+title;img.onload=()=>{if(my===generation)status.textContent='Image received '+new Date().toISOString()+' · acquisition time not independently verified'};img.onerror=()=>{if(my===generation)status.textContent='Image unavailable; use publisher portal'};img.src=u.href};
  const b=el('button','Refresh image'),close=el('button','Close image');b.onclick=refresh;close.onclick=stop;viewer.append(b,close);refresh();timer=setInterval(refresh,interval);
 }
 function render(){
  const q=search.value.toLowerCase().trim();list.replaceChildren();
  const rows=PORTALS.filter(p=>(region.selectedIndex===0||p.region===region.value)&&(hazard.selectedIndex===0||p.hazard===hazard.value)&&[p.title,p.note,p.region,p.hazard].join(' ').toLowerCase().includes(q));
  list.append(el('p',rows.length+' public publisher portals'));
  for(const p of rows){const row=el('div');row.style.cssText='margin:7px 0;padding:6px 0;border-bottom:1px solid #35536a';const a=link(p.url,p.title+' ↗');a.className='btn';a.style.display='inline-block';row.append(a,el('div',p.region+' · '+p.hazard+' · '+p.note));list.append(row)}
 }
 region.onchange=hazard.onchange=search.oninput=render;render();
 const geo=el('div');for(const c of GEO_CAMERAS){const b=el('button','View '+c.title);b.onclick=()=>showImage(c.title,'https://images.geonet.org.nz/volcano/cameras/latest/'+c.id+'.jpg',600000,'GeoNet / Earth Sciences New Zealand (CC BY 3.0 NZ)','https://www.geonet.org.nz/about/volcano/cameras');geo.append(b)}panel.append(geo);
 const fin=el('div'),load=el('button','Load Finland weather camera catalogue'),open=el('button','View selected weather camera');station.setAttribute('aria-label','Weather camera station');preset.setAttribute('aria-label','Camera view');station.disabled=preset.disabled=open.disabled=true;fin.append(load,station,preset,open);panel.append(fin);
 function presets(){preset.replaceChildren();for(const a of stations[Number(station.value)]?.presets||[]){const o=el('option',a.title);o.value=a.url;preset.append(o)}preset.disabled=open.disabled=!preset.options.length}
 station.onchange=presets;
 load.onclick=async()=>{if(!visible)return;controller?.abort();controller=new AbortController();const ctl=controller;status.textContent='Loading official Fintraffic catalogue…';try{let d;try{const r=await fetch(endpoint,{signal:AbortSignal.any([ctl.signal,AbortSignal.timeout(20000)])});if(!r.ok)throw Error('HTTP '+r.status);d=await r.json()}catch(e){if(ctl.signal.aborted)throw e;const r=await fetch('https://raw.githubusercontent.com/nicholaskouns-create/Identity/main/grid/data/cameras/finland.json',{signal:ctl.signal});if(!r.ok)throw Error('Static catalogue unavailable');d=await r.json()}if(!visible||ctl.signal.aborted)return;stations=parseFinland(d);station.replaceChildren();stations.forEach((s,i)=>{const o=el('option',s.title);o.value=i;station.append(o)});station.disabled=!stations.length;presets();status.textContent=stations.length+' published weather camera stations; select a view to request imagery.'}catch(e){if(!ctl.signal.aborted)status.textContent='Catalogue unavailable · '+String(e.message||e)}};
 open.onclick=()=>{const s=stations[Number(station.value)];if(!s||!preset.value)return;showImage(s.title,preset.value,600000,'Fintraffic / Digitraffic (CC BY 4.0)','https://www.digitraffic.fi/en/road-traffic/')};
 return {setVisible(on){visible=!!on;if(!visible){controller?.abort();stop()}}};
}
