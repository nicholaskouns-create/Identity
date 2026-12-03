// Additive four-scale public observation directory. No network I/O until a feed is selected.
const RAW='https://raw.githubusercontent.com/nicholaskouns-create/Identity/main/grid/data/observations/';
const WMS='https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi';
export const NETWORKS=[
 ['eonet','Satellite','NASA EONET natural events','https://eonet.gsfc.nasa.gov/api/v3/events/geojson?status=open&limit=100','Event metadata, not calibrated imagery','https://eonet.gsfc.nasa.gov/'],
 ['gdacs','Atmosphere','UN/EU GDACS global disaster alerts','https://www.gdacs.org/contentdata/xml/gdacsAPP_Home.geojson','Alert and event geometry; not observed damage','https://www.gdacs.org/'],
 ['nhc','Atmosphere','NOAA active tropical cyclones','https://www.nhc.noaa.gov/CurrentStorms.json','Official storm advisory data; Atlantic and eastern Pacific','https://www.nhc.noaa.gov/'],
 ['swpc-alerts','Atmosphere','NOAA space weather alerts','https://services.swpc.noaa.gov/products/alerts.json','Published space weather alerts','https://www.swpc.noaa.gov/'],
 ['nz-quakes','Surface','GeoNet New Zealand earthquakes','https://api.geonet.org.nz/quake?MMI=3','Seismic event catalogue','https://www.geonet.org.nz/earthquake'],
 ['nz-volcano','Surface','GeoNet volcanic alert levels','https://api.geonet.org.nz/volcano/val','Official volcano alert levels','https://www.geonet.org.nz/volcano'],
 ['us-volcano','Surface','USGS volcano locations/status','https://volcanoes.usgs.gov/vsc/api/volcanoApi/geojson','Publisher volcano records','https://www.usgs.gov/programs/VHP'],
 ['us-water','Surface','USGS latest streamflow (sample)','https://api.waterdata.usgs.gov/ogcapi/v0/collections/latest-continuous/items?f=json&limit=100&parameter_code=00060','First 100 returned time-series records, not nationwide coverage','https://api.waterdata.usgs.gov/'],
 ['coast-stations','Surface','NOAA tide/water level stations','https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=waterlevels','Station metadata; not water-level readings','https://tidesandcurrents.noaa.gov/']
].map(([id,scale,label,url,note,portal])=>({id,scale,label,url,note,portal}));
export const PORTALS=[
 ['Satellite','NASA Worldview','https://worldview.earthdata.nasa.gov/','Global optical, infrared and environmental browse'],
 ['Satellite','NASA Earthdata Search','https://search.earthdata.nasa.gov/','Granules, mission archives'],
 ['Satellite','Copernicus Browser','https://browser.dataspace.copernicus.eu/','Sentinel imagery; account may be required'],
 ['Satellite','NOAA CLASS','https://www.class.noaa.gov/','NOAA satellite archive'],
 ['Satellite','USGS EarthExplorer','https://earthexplorer.usgs.gov/','Landsat and aerial archive'],
 ['Satellite','EUMETSAT Earth View','https://view.eumetsat.int/','Meteosat and European satellite observations'],
 ['Satellite','JAXA Earth Observation','https://earth.jaxa.jp/en/','Earth observation missions and data'],
 ['Satellite','ISRO Bhuvan','https://bhuvan.nrsc.gov.in/','Indian remote sensing portal'],
 ['Satellite','Digital Earth Africa','https://www.digitalearthafrica.org/','African satellite-derived products'],
 ['Satellite','NASA FIRMS','https://firms.modaps.eosdis.nasa.gov/map/','Active fire thermal detections'],
 ['Satellite','NSIDC','https://nsidc.org/data','Cryosphere datasets'],
 ['Atmosphere','WMO severe weather information','https://severeweather.wmo.int/','Official national warnings'],
 ['Atmosphere','Copernicus Atmosphere Monitoring','https://atmosphere.copernicus.eu/','Composition, aerosol and air quality'],
 ['Atmosphere','NOAA Storm Prediction Center','https://www.spc.noaa.gov/','Severe weather outlooks and reports'],
 ['Atmosphere','Japan Meteorological Agency','https://www.jma.go.jp/bosai/','Weather and hazards'],
 ['Atmosphere','Australia Bureau of Meteorology','https://www.bom.gov.au/','Official forecasts, radar and warnings'],
 ['Atmosphere','Environment Canada','https://weather.gc.ca/','Weather warnings and observations'],
 ['Atmosphere','Meteoalarm','https://www.meteoalarm.org/','European weather warnings'],
 ['Atmosphere','NASA POWER','https://power.larc.nasa.gov/','Solar and meteorological model/archive data'],
 ['Surface','Copernicus GloFAS','https://global-flood.emergency.copernicus.eu/','Global river flood forecast and monitoring'],
 ['Surface','NOAA tsunami warnings','https://www.tsunami.gov/','Official tsunami bulletins'],
 ['Surface','NOAA IOOS','https://ioos.noaa.gov/data/access-ioos-data/','Marine observation networks'],
 ['Surface','IOC sea level monitoring','https://www.ioc-sealevelmonitoring.org/','International tide-gauge network'],
 ['Surface','Argo','https://argo.ucsd.edu/','Ocean profiling floats'],
 ['Surface','IRIS/EarthScope data','https://www.earthscope.org/data/','Seismic data'],
 ['Surface','USGS Water Data','https://waterdata.usgs.gov/','Stream, groundwater and water quality'],
 ['Surface','WMO OSCAR','https://oscar.wmo.int/surface/','Surface observation station metadata'],
 ['Surface','Global Runoff Data Centre','https://grdc.bafg.de/','River discharge archive; access conditions vary'],
 ['Surface','OpenAQ','https://openaq.org/','Air quality observations; API key may be required'],
 ['Ground visual','ALERTCalifornia','https://cameras.rd.alertcalifornia.org/','Wildfire observation cameras'],
 ['Ground visual','GeoNet volcano cameras','https://www.geonet.org.nz/about/volcano/cameras','Public volcanic observations'],
 ['Ground visual','USGS volcano webcams','https://www.usgs.gov/programs/VHP/multimedia/webcams','Volcano optical/thermal views'],
 ['Ground visual','Japan MLIT river cameras','https://www.river.go.jp/portal/','River and flood monitoring'],
 ['Ground visual','NOAA BuoyCAM','https://www.ndbc.noaa.gov/buoycams.shtml','Marine visual observations'],
 ['Ground visual','Fintraffic weather cameras','https://www.digitraffic.fi/en/road-traffic/','Public road-weather observations'],
 ['Ground visual','FAA WeatherCams','https://weathercams.faa.gov/cameras','Weather visibility'],
 ['Ground visual','Australian disaster dashboard','https://disaster.ipswich.qld.gov.au/','Flood and disaster awareness'],
 ['Relief','Copernicus Emergency Management','https://emergency.copernicus.eu/','Emergency mapping products'],
 ['Relief','ReliefWeb','https://reliefweb.int/','Published humanitarian situation reports'],
 ['Relief','Humanitarian Data Exchange','https://data.humdata.org/','Humanitarian datasets and access conditions'],
 ['Relief','Humanitarian OpenStreetMap','https://www.hotosm.org/','Open disaster mapping'],
 ['Relief','International Charter Space and Major Disasters','https://disasterscharter.org/','Disaster activation products']
].map(([scale,label,url,note])=>({scale,label,url,note}));
export const SAMPLES=[
 {id:'air',label:'CAMS air quality model',base:'https://air-quality-api.open-meteo.com/v1/air-quality',params:{current:'pm2_5,pm10,ozone,nitrogen_dioxide,dust',timezone:'UTC'},note:'Modeled concentrations; Open-Meteo/CAMS CC BY 4.0'},
 {id:'marine',label:'Marine wave forecast',base:'https://marine-api.open-meteo.com/v1/marine',params:{current:'wave_height,wave_direction,wave_period,swell_wave_height',timezone:'UTC'},note:'Forecast ocean conditions, not buoy measurements'},
 {id:'flood',label:'GloFAS discharge forecast',base:'https://flood-api.open-meteo.com/v1/flood',params:{daily:'river_discharge',forecast_days:7},note:'Modeled river discharge near selected coordinates, not gauge observation'}
];
function el(tag,t){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e}
function link(url,t){const a=el('a',t);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function p(lon,lat,properties){return {type:'Feature',geometry:{type:'Point',coordinates:[Number(lon),Number(lat)]},properties}}
export function normalize(d){
 if(d?.type==='FeatureCollection')return {type:'FeatureCollection',features:(d.features||[]).filter(f=>f.geometry&&['Point','MultiPoint','Polygon','MultiPolygon','LineString','MultiLineString'].includes(f.geometry.type))};
 const rows=Array.isArray(d?.stations)?d.stations:Array.isArray(d?.activeStorms)?d.activeStorms:[];
 return {type:'FeatureCollection',features:rows.flatMap(x=>{const lon=x.lng??x.lon??x.longitude??x.longitudeNumeric??x.lonNumeric,lat=x.lat??x.latitude??x.latitudeNumeric??x.latNumeric;return lon!=null&&lat!=null&&Number.isFinite(Number(lon))&&Number.isFinite(Number(lat))&&Math.abs(Number(lon))<=180&&Math.abs(Number(lat))<=90?[p(lon,lat,x)]:[]})};
}
async function get(url,signal,format='json'){const r=await fetch(url,{signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return format==='text'?r.text():r.json()}
export function mountObservationAtlas(map,root){
 const box=el('section'),rows=el('div'),out=el('pre'),status=el('p','No observation requested.'),filter=el('select'),search=el('input'),portals=el('div'),gibsSelect=el('select'),gibsSearch=el('input'),gibsTime=el('input');
 root.append(box);box.append(el('p','Independent public observations at four spatial scales. No new feed is requested until selected. Publisher records are not emergency instructions.'));
 out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:18em;overflow:auto';status.setAttribute('role','status');
 for(const k of ['All','Satellite','Atmosphere','Surface','Ground visual','Relief']){const o=el('option',k);o.value=k;filter.append(o)}filter.setAttribute('aria-label','Observation scale');search.placeholder='Search publisher directory';search.setAttribute('aria-label','Search publisher directory');
 box.append(filter,search,portals,el('h3','Direct observation feeds'),rows,el('h3','Point model samples'),status,out);
 let visible=true,gibs=[],active=new Set(),jobs=new Map(),receipts={};
 const id=k=>'obs-atlas-'+k;
 function clear(k){for(const s of ['-fill','-line','-point','-raster'])if(map.getLayer(id(k)+s))map.removeLayer(id(k)+s);if(map.getSource(id(k)))map.removeSource(id(k));active.delete(k)}
 function renderPortals(){portals.replaceChildren();const term=search.value.toLowerCase();const items=PORTALS.filter(x=>(filter.value==='All'||x.scale===filter.value)&&[x.label,x.note,x.scale].join(' ').toLowerCase().includes(term));portals.append(el('p',items.length+' publisher portals'));for(const x of items){const r=el('div');r.style.margin='5px 0';r.append(link(x.url,x.label+' ↗'),el('small',' · '+x.scale+' · '+x.note));portals.append(r)}}
 filter.onchange=search.oninput=renderPortals;renderPortals();
 function plot(k,fc){clear(k);if(!fc.features.length)return;const s=id(k);map.addSource(s,{type:'geojson',data:fc});map.addLayer({id:s+'-fill',source:s,type:'fill',filter:['==',['geometry-type'],'Polygon'],paint:{'fill-color':'#c5a56a','fill-opacity':.12}});map.addLayer({id:s+'-line',source:s,type:'line',paint:{'line-color':'#e4bf75','line-width':1.5},filter:['in',['geometry-type'],['literal',['Polygon','LineString']]]});map.addLayer({id:s+'-point',source:s,type:'circle',filter:['==',['geometry-type'],'Point'],paint:{'circle-radius':5,'circle-color':'#6ce2ce','circle-stroke-color':'#142838','circle-stroke-width':1}});active.add(k)}
 async function run(f,fn){if(!visible||jobs.has(f.id))return;const c=new AbortController();jobs.set(f.id,c);status.textContent='Requesting '+f.label;try{const d=await fn(AbortSignal.any([c.signal,AbortSignal.timeout(45000)]));if(!visible||c.signal.aborted)return;const fc=normalize(d.data);plot(f.id,fc);receipts[f.id]={source:f.url||f.base,mode:d.mode,source_retrieved_at:d.retrieved_at||null,received_at:new Date().toISOString(),note:f.note,records:d.records??null,plotted:fc.features.length};status.textContent=f.label+' · '+d.mode+' · '+fc.features.length+' plotted · '+f.note;out.textContent=JSON.stringify({receipt:receipts[f.id],sample:Array.isArray(d.data)?d.data.slice(0,3):d.data?.features?d.data.features.slice(0,3):d.data},null,2).slice(0,18000)}catch(e){if(!c.signal.aborted)status.textContent=f.label+' unavailable · '+String(e.message||e)}finally{if(jobs.get(f.id)===c)jobs.delete(f.id)}}
 for(const f of NETWORKS){const r=el('div'),b=el('button',f.label),off=el('button','Clear');r.style.margin='6px 0';b.onclick=()=>run(f,async signal=>{try{return {data:await get(f.url,signal),mode:'direct request'}}catch(e){if(signal.aborted)throw e;let d;try{d=await get(RAW+f.id+'.json',signal)}catch{d=await get(new URL('../data/observations/'+f.id+'.json',import.meta.url),signal)}if(d.status!=='ok')throw Error(d.reason||d.status);return {...d,mode:'static snapshot'}}});off.onclick=()=>{jobs.get(f.id)?.abort();jobs.delete(f.id);clear(f.id)};r.append(b,off,link(f.portal,' Publisher'),el('small',' · '+f.note));rows.append(r)}
 for(const f of SAMPLES){const b=el('button',f.label);b.onclick=()=>run(f,async signal=>{const c=map.getCenter();const params=new URLSearchParams({...f.params,latitude:c.lat,longitude:c.lng});const d=await get(f.base+'?'+params,signal);const lon=Number(d.longitude),lat=Number(d.latitude);if(!Number.isFinite(lon)||!Number.isFinite(lat))throw Error('Model returned no valid sample coordinates');return {data:{type:'FeatureCollection',features:[p(lon,lat,{model:f.label,response:JSON.stringify(d)})]},records:1,mode:'model sample · UTC where specified'}});box.insertBefore(b,status)}
 const h=el('h3','NASA GIBS searchable imagery catalogue'),load=el('button','Load complete advertised Web Mercator catalogue'),apply=el('button','Show selected layer'),remove=el('button','Remove imagery');gibsSearch.placeholder='Search imagery by name or ID';gibsSearch.setAttribute('aria-label','Search GIBS layers');gibsSelect.setAttribute('aria-label','Satellite image layer');gibsSelect.style.maxWidth='100%';gibsTime.placeholder='Optional ISO date/time';gibsTime.setAttribute('aria-label','Requested imagery time');apply.disabled=true;
 box.append(h,load,gibsSearch,gibsSelect,gibsTime,apply,remove,el('p','NASA GIBS / ESDIS attribution. Service time is requested time, not independently verified pixel acquisition.'));
 function layerList(){const q=gibsSearch.value.toLowerCase();gibsSelect.replaceChildren();const a=gibs.filter(x=>[x.id,x.title,x.abstract].join(' ').toLowerCase().includes(q));for(const x of a){const o=el('option',x.title+' · '+x.id);o.value=x.id;gibsSelect.append(o)}apply.disabled=!a.length;status.textContent=a.length+' of '+gibs.length+' advertised Web Mercator layers'}
 gibsSearch.oninput=layerList;
 load.onclick=async()=>{if(!visible||jobs.has('gibs'))return;const c=new AbortController();jobs.set('gibs',c);try{const signal=AbortSignal.any([c.signal,AbortSignal.timeout(30000)]);let data;try{const xml=new DOMParser().parseFromString(await get(WMS+'?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities',signal,'text'),'text/xml');data=[...xml.getElementsByTagName('Layer')].flatMap(l=>{const ch=[...l.children],n=ch.find(x=>x.localName==='Name')?.textContent;if(!n)return [];const t=ch.find(x=>['Extent','Dimension'].includes(x.localName)&&x.getAttribute('name')==='time');return [{id:n,title:ch.find(x=>x.localName==='Title')?.textContent||n,default_time:t?.getAttribute('default')}]});if(!data.length)throw Error('Empty capabilities')}catch(e){if(signal.aborted)throw e;const d=await get(RAW+'gibs.json',signal);if(d.status!=='ok')throw Error(d.reason);data=d.data}if(visible&&!c.signal.aborted){gibs=data;layerList()}}catch(e){if(!c.signal.aborted)status.textContent=String(e.message||e)}finally{jobs.delete('gibs')}};
 apply.onclick=()=>{if(!visible)return;const f=gibs.find(x=>x.id===gibsSelect.value);if(!f)return;clear('gibs');const time=gibsTime.value.trim()||f.default_time||null;const url=WMS+'?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS='+encodeURIComponent(f.id)+'&STYLES=&SRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=256&HEIGHT=256&FORMAT=image/png&TRANSPARENT=TRUE'+(time?'&TIME='+encodeURIComponent(time):'');const s=id('gibs');map.addSource(s,{type:'raster',tiles:[url],tileSize:256,maxzoom:12,attribution:'NASA GIBS / ESDIS'});map.addLayer({id:s+'-raster',source:s,type:'raster',paint:{'raster-opacity':.7}},map.getLayer('mrms-radar')?'mrms-radar':map.getLayer('states-line')?'states-line':undefined);active.add('gibs');receipts.gibs={layer:f.id,requested_time:time,requested_at:new Date().toISOString(),note:'Coverage and acquisition not verified'};status.textContent='Tiles requested · '+f.title+' · '+(time||'publisher default')};
 remove.onclick=()=>clear('gibs');const exp=el('button','Export observation receipt');box.append(exp);exp.onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:'grid-observation-atlas-v1',receipts},null,2)],{type:'application/json'}));a.download='grid-observation-atlas.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 return {setVisible(on){visible=!!on;if(!visible){for(const c of jobs.values())c.abort();jobs.clear();for(const k of [...active])clear(k)}}};
}
