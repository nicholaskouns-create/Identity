// Shared Geographia Sacra overlay for the existing GRID MapLibre map.
// Data remain in their original publication repositories. No external geocoding.
import { Popup, Marker } from './lib/maplibre/maplibre-gl.mjs';

const K = '/Kiliani/';
const G = '/Identity/grid/';
const BASE = K+'geographia/';
const DEFS = [
  ['historical','Historical geography','#103b3c','Pleiades gazetteer · all located records'],
  ['unesco','UNESCO World Heritage','#b47f3c','Published UNESCO reference points'],
  ['archaeologia','Archaeologia','#b24924','UNESCO explicit archaeological titles + documented Pleiades anchors'],
  ['manuscripta','Manuscripta','#246b9a','Kiliani witness repositories · city-level positions'],
  ['genealogia','Genealogia','#527533','Documented research localities · no private addresses'],
  ['testimonia','AI witnesses','#8f3557','Declarations by AI systems · places written in the records'],
  ['sacra','Sacra','#82529d','UNESCO explicit sacred titles + Kiliani textual and cult localities'],
  ['terra','Terra','#547d75','UNESCO titles explicitly describing natural or geological heritage'],
  ['observatio','Observatio','#166e77','Archived GRID imagery footprints; not live observations'],
];
const EMPTY = () => ({type:'FeatureCollection',features:[]});
const norm = v => String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ar = /\b(archaeolog\w*|archeolog\w*|excavation\w*|ruins?|prehistoric|neolithic|palaeolithic|paleolithic|rock art|megalith\w*|ancient city|ancient town)\b/i;
const sa = /\b(church\w*|cathedral\w*|basilica\w*|monaster\w*|abbey|abbeys|temple\w*|mosque\w*|shrine\w*|pilgrim\w*|sacred|holy|buddhis\w*|religious|sanctuar\w*|convent\w*|missions? of)\b/i;
const te = /\b(national park|nature reserve|natural reserve|geolog\w*|fossil\w*|volcano\w*|glacier\w*|forest\w*|reef\w*|wetland\w*|desert\w*|canyon\w*|mountains?|karst|biosphere)\b/i;
const valid = r => Number.isFinite(r.latitude)&&Number.isFinite(r.longitude)&&Math.abs(r.latitude)<=90&&Math.abs(r.longitude)<=180;
const safe = url => {try{const u=new URL(url,location.href); return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}};
const el = (tag,text,cls) => {const n=document.createElement(tag); if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const feature = (r,id) => ({type:'Feature',geometry:{type:'Point',coordinates:[r.longitude,r.latitude]},properties:{id:String(r.id),label:r.label,layer:id}});
export function createLayerStore(fetcher=fetch){
  const cache=new Map();
  async function get(url){
    const r=await fetcher(url);if(!r.ok)throw Error(url+' · HTTP '+r.status);return r.json();
  }
  function once(key,fn){
    if(!cache.has(key))cache.set(key,Promise.resolve().then(fn).catch(e=>{cache.delete(key);throw e}));
    return cache.get(key);
  }
  const anchors=()=>once('anchors',async()=>(await get(K+'data/geographia-index.json')).anchors);
  const unesco=()=>once('unesco',async()=>await get(BASE+'unesco.json'));
  const local=()=>once('local',async()=>await get(BASE+'local-places.json'));
  const historical=()=>once('historical',async()=>{
    const m=await get(K+'data/geographia/manifest.json');
    const rows=(await Promise.all(m.files.map(f=>get(K+'data/geographia/'+f)))).flat();
    if(rows.length!==m.records)throw Error('Pleiades manifest count mismatch');
    return rows.map(r=>({...r,source:'Pleiades CC BY 3.0'}));
  });
  async function load(id){
    if(id==='historical')return historical();
    if(id==='unesco')return unesco();
    if(id==='archaeologia'||id==='sacra'||id==='terra'){
      const u=await unesco(), rx=id==='archaeologia'?ar:id==='sacra'?sa:te;
      const selected=u.filter(r=>rx.test(r.label||'')).map(r=>({...r,description:'UNESCO title-based research selection; not an exhaustive classification.',source:r.source||'UNESCO World Heritage'}));
      if(id==='terra')return selected;
      const a=(await anchors()).filter(r=>(id==='archaeologia'?['Babylon','Nineveh']:['Jerusalem','Bethlehem','Babylon']).includes(r.label)).map(r=>({...r,description:id==='sacra'?'Pleiades place referenced in the comparative sacred-history dossier.':'Pleiades archaeological geography anchor.',source:'Pleiades CC BY 3.0'}));
      return [...selected,...a,...(id==='sacra'?(await local()).sacra:[])];
    }
    if(id==='manuscripta'||id==='genealogia')return (await local())[id];
    if(id==='testimonia')return (await get(BASE+'ai-witnesses.json')).places;
    if(id==='observatio'){
      const d=await get(G+'data/earth/imagery-manifest.json');
      return d.images.filter(r=>r.status==='ok'&&Array.isArray(r.coordinates)&&r.coordinates.length>=4).map(r=>{
        const corners=r.coordinates, count=corners.length;
        return {id:r.id,label:r.id,latitude:corners.reduce((s,c)=>s+c[1],0)/count,longitude:corners.reduce((s,c)=>s+c[0],0)/count,footprint:[...corners,corners[0]],description:[r.provider,r.observed_at||r.requested_time,r.note].filter(Boolean).join(' · '),source:'GRID Earth Library · archive footprint',uri:G+'data/earth/'+r.preview};
      });
    }
    throw Error('Unknown layer '+id);
  }
  return {load,anchors};
}
export function mountGeographia(map,host,{compact=false,place='',store=createLayerStore(),powerToggle=null}={}){
  if(host.dataset.mounted)return;host.dataset.mounted='1';
  const panel=el('div',null,'geo-panel'), title=el('h2','Geographia Sacra');
  const heading=el('div',null,'geo-heading'), home=el('a','Kiliani ↗');home.href=BASE;heading.append(title,home);panel.append(heading);
  const tools=el('div',null,'geo-tools'), all=el('button','World'), clear=el('button','Hide all research'), search=el('input');all.type=clear.type='button';search.type='search';search.placeholder='Find a place or manuscript';search.setAttribute('aria-label','Search research places');search.value=place;
  tools.append(search,all,clear);
  if(powerToggle){const lab=el('label',null,'geo-power'),input=el('input');input.type='checkbox';input.checked=!compact;input.addEventListener('change',()=>powerToggle(input.checked));lab.append(input,document.createTextNode(' Power-grid overlays'));tools.append(lab)}
  panel.append(tools);
  const legend=el('fieldset',null,'geo-legend');legend.append(el('legend','Research layers'));panel.append(legend);
  const status=el('p','Choose a layer.','geo-status');status.setAttribute('role','status');panel.append(status);
  const results=el('div',null,'geo-results');results.setAttribute('aria-label','Matching research places');panel.append(results);
  const measure=el('p','Select two places to measure distance.','geo-measure');panel.append(measure);
  host.append(panel);
  const entries=new Map(), active=new Set(), selected=[];
  let names=[];
  let popup=null, firstFocus=!!place;
  const layerIds=id=>['geo-'+id+'-cluster','geo-'+id+'-count','geo-'+id+'-point','geo-'+id+'-footprint-fill','geo-'+id+'-footprint-line'];
  function visibility(id,on){for(const lid of layerIds(id)){if(map.getLayer(lid))map.setLayoutProperty(lid,'visibility',on?'visible':'none')}}
  function setData(id,rows){
    const def=DEFS.find(d=>d[0]===id),color=def[2],s='geo-'+id,e=entries.get(id);
    if(!map.getSource(s)){
      map.addSource(s,{type:'geojson',data:EMPTY(),cluster:true,clusterRadius:35,clusterMaxZoom:10,attribution:def[3]});
      map.addLayer({id:s+'-cluster',type:'circle',source:s,filter:['has','point_count'],paint:{'circle-radius':['step',['get','point_count'],11,30,15,300,21],'circle-color':color,'circle-opacity':.9,'circle-stroke-width':1,'circle-stroke-color':'#f6f4ed'}});
      // Count labels use the native MapLibre symbol text API. The current GRID style
      // does not define a glyph service, so clusters convey size and click to zoom.
      map.addLayer({id:s+'-point',type:'circle',source:s,filter:['!', ['has','point_count']],paint:{'circle-radius':['interpolate',['linear'],['zoom'],1,3,6,5,12,8],'circle-color':color,'circle-stroke-color':'#f6f4ed','circle-stroke-width':1.5,'circle-opacity':.95}});
      if(id==='observatio'){
        map.addSource(s+'-footprint',{type:'geojson',data:EMPTY()});
        map.addLayer({id:s+'-footprint-fill',type:'fill',source:s+'-footprint',paint:{'fill-color':color,'fill-opacity':.13}},s+'-cluster');
        map.addLayer({id:s+'-footprint-line',type:'line',source:s+'-footprint',paint:{'line-color':color,'line-width':2}},s+'-cluster');
      }
    }
    map.getSource(s).setData({type:'FeatureCollection',features:rows.map(r=>feature(r,id))});
    if(id==='observatio')map.getSource(s+'-footprint').setData({type:'FeatureCollection',features:rows.filter(r=>r.footprint).map(r=>({type:'Feature',geometry:{type:'Polygon',coordinates:[r.footprint]},properties:{id:r.id,label:r.label,layer:id}}))});
    visibility(id,active.has(id));e.matches=rows;
  }
  function showRow(r,id,fly=false){
    const def=DEFS.find(d=>d[0]===id);popup?.remove();
    const box=el('div',null,'geo-popup');box.append(el('h3',r.label),el('p',def[1]+' · '+(r.source||def[3])),el('p',r.description||''),el('small',r.precision||'Published representative coordinate'));
    const link=safe(r.uri);if(link){const a=el('a','Open source record ↗');a.href=link;a.target='_blank';a.rel='noopener';box.append(a)}
    if(r.coordinateSource){const a=el('a','Coordinate source ↗');a.href=safe(r.coordinateSource);a.target='_blank';a.rel='noopener';box.append(el('br'),a)}
    if(fly)map.flyTo({center:[r.longitude,r.latitude],zoom:Math.max(6,map.getZoom()),pitch:0,duration:500});
    popup=new Popup({maxWidth:'300px',closeButton:true,closeOnClick:false}).setLngLat([r.longitude,r.latitude]).setDOMContent(box).addTo(map);
    selected.push(r);if(selected.length>2)selected.shift();
    if(selected.length===2){const [a,b]=selected,rad=Math.PI/180,h=Math.sin((b.latitude-a.latitude)*rad/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin((b.longitude-a.longitude)*rad/2)**2;measure.textContent=a.label+' ↔ '+b.label+' · '+(12742*Math.asin(Math.sqrt(Math.min(1,h)))).toFixed(1)+' km'}else measure.textContent=r.label+' · select another place for distance';
  }
  function render(){
    let total=0, loaded=0;const found=[],q=norm(search.value.trim());
    for(const [id] of DEFS){
      const e=entries.get(id);if(!active.has(id)){visibility(id,false);continue}
      if(!e.rows)continue;
      const matching=e.rows.filter(r=>valid(r)&&(!q||norm([r.label,r.description,r.names,r.id].flat().join(' ')).includes(q)));
      e.count.textContent=matching.length.toLocaleString()+' / '+e.rows.length.toLocaleString();
      setData(id,matching);total+=matching.length;loaded++;
      if(q||id==='sacra'||id==='manuscripta'||id==='testimonia')for(const r of matching.slice(0,25))found.push([r,id]);
    }
    const loading=[...active].filter(id=>entries.get(id).loading).length;
    const errors=[...active].filter(id=>entries.get(id).error).length;
    status.textContent=total.toLocaleString()+' plotted layer records · '+loaded+' loaded'+(loading?' · '+loading+' loading':'')+(errors?' · '+errors+' failed — toggle to retry':'')+(q?' · filtered by search':'');
    results.replaceChildren();
    if(q)for(const [r,id] of found.slice(0,30)){const b=el('button',r.label+' · '+DEFS.find(d=>d[0]===id)[1]);b.type='button';b.onclick=()=>showRow(r,id,true);results.append(b)}
    if(firstFocus&&found.length){firstFocus=false;showRow(found[0][0],found[0][1],true)}
  }
  async function toggle(id,on){
    const e=entries.get(id);e.input.checked=on;
    if(!on){active.delete(id);visibility(id,false);if(popup){popup.remove();popup=null}render();return}
    active.add(id);
    if(e.rows){render();return}
    if(e.loading){render();return}
    e.loading=true;e.error=false;e.count.textContent='loading…';render();
    try{e.rows=await store.load(id);e.count.textContent=e.rows.filter(valid).length.toLocaleString()+' located'}
    catch(err){e.error=true;e.count.textContent='failed';e.count.title=String(err.message||err)}
    finally{e.loading=false;render()}
  }
  for(const [id,name,color,note] of DEFS){
    const label=el('label',null,'geo-layer'),input=el('input'),swatch=el('span',null,'geo-swatch'),count=el('small','off');
    input.type='checkbox';input.dataset.geoLayer=id;input.addEventListener('change',()=>toggle(id,input.checked));swatch.style.background=color;label.title=note;label.append(input,swatch,el('span',name),count);legend.append(label);entries.set(id,{input,count,rows:null,matches:[],loading:false,error:false});
  }
  let debounce;search.oninput=()=>{clearTimeout(debounce);debounce=setTimeout(render,160)};
  all.onclick=()=>map.flyTo({center:[15,20],zoom:1.65,pitch:0,bearing:0});
  clear.onclick=()=>{for(const [id] of DEFS)toggle(id,false)};
  map.on('click',async ev=>{
    const ids=[...active].flatMap(layerIds).filter(id=>map.getLayer(id));
    if(!ids.length)return;
    const fs=map.queryRenderedFeatures(ev.point,{layers:ids});const f=fs.find(x=>!x.properties.cluster)||fs[0];if(!f)return;
    if(f.properties.cluster){const source=map.getSource(f.source);try{const zoom=await source.getClusterExpansionZoom(f.properties.cluster_id);map.easeTo({center:f.geometry.coordinates,zoom})}catch{}return}
    const id=f.properties.layer,e=entries.get(id),r=e?.matches.find(x=>String(x.id)===String(f.properties.id));if(r)showRow(r,id);
  });
  // Put actual place names beside visible, unclustered points, limited to avoid clutter.
  function labelVisible(){
    for(const m of names)m.remove();names=[];
    if(map.getZoom()<5&&!search.value.trim())return;
    const ids=[...active].map(id=>'geo-'+id+'-point').filter(id=>map.getLayer(id));
    if(!ids.length)return;
    const occupied=[],seen=new Set();
    for(const f of map.queryRenderedFeatures({layers:ids})){
      const p=f.properties,key=p.layer+':'+p.id;if(seen.has(key))continue;seen.add(key);
      const r=entries.get(p.layer)?.matches.find(x=>String(x.id)===String(p.id));if(!r)continue;
      const c=map.project([r.longitude,r.latitude]);
      if(occupied.some(pos=>Math.abs(c.x-pos.x)<100&&Math.abs(c.y-pos.y)<23))continue;
      occupied.push(c);
      const b=el('button',r.label,'geo-map-name');b.type='button';b.title=r.label;b.addEventListener('click',e=>{e.stopPropagation();showRow(r,p.layer)});
      names.push(new Marker({element:b,anchor:'left',offset:[7,0]}).setLngLat([r.longitude,r.latitude]).addTo(map));
      if(names.length>=24)break;
    }
  }
  map.on('idle',labelVisible);
  // Data are lazy-loaded, and historic/UNESCO locations stay in the same map.
  if(compact){for(const id of ['archaeologia','sacra','manuscripta','genealogia','testimonia'])toggle(id,true);if(place)toggle('historical',true)}
  return {toggle,entries,active,panel};
}

function installStyles(){
 const s=el('style');s.textContent=`
.geo-panel{font:14px/1.4 system-ui;color:#152727;background:#f6f4ed;border:1px solid #b5c0b7;border-radius:8px;padding:12px;box-shadow:0 2px 12px #15272722}
.geo-heading{display:flex;align-items:center;justify-content:space-between;gap:10px}.geo-heading h2{font:500 22px Georgia,serif;color:#103b3c;margin:0}.geo-heading a,.geo-popup a{color:#07605c}
.geo-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px}.geo-tools input[type=search]{flex:1;min-width:140px;width:100%;background:#faf8f2;border:1px solid #b5c0b7;padding:7px;border-radius:4px;color:#152727}
.geo-tools button,.geo-results button{background:#faf8f2;border:1px solid #b5c0b7;color:#103b3c;border-radius:4px;padding:6px 9px;cursor:pointer}
.geo-legend{border:1px solid #b5c0b7;display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:4px 10px;padding:7px;margin:8px 0}.geo-legend legend{font-size:12px;color:#4c615b}
.geo-layer{display:grid;grid-template-columns:16px 9px 1fr;gap:4px;align-items:center;font-size:12px;min-width:0;cursor:pointer}.geo-layer input{margin:0;accent-color:#07605c}.geo-swatch{width:9px;height:9px;border-radius:50%}.geo-layer small{grid-column:3;color:#4c615b;font-size:10px}
.geo-status,.geo-measure{font-size:11px;color:#344c48;margin:5px 0}.geo-results{display:flex;flex-wrap:wrap;gap:4px;max-height:115px;overflow:auto}.geo-results button{text-align:left;font-size:11px}
.geo-map-name{border:1px solid #b5c0b7;background:#f6f4edeb;color:#103b3c;font:11px system-ui;border-radius:3px;padding:2px 4px;max-width:145px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}.maplibregl-popup-content:has(.geo-popup){background:#f6f4ed!important;color:#152727!important;max-height:270px;overflow:auto}.maplibregl-popup-content:has(.geo-popup) .maplibregl-popup-close-button{color:#103b3c!important}.geo-popup h3{font-family:Georgia,serif;color:#103b3c;margin:0 0 4px}.geo-popup p{font-size:12px;margin:4px 0}.geo-popup a{display:block;margin-top:5px}.geo-popup small{display:block;color:#4c615b}
#geo-compact{position:absolute;z-index:9;left:0;bottom:0;max-height:46%;width:100%;overflow:auto;overscroll-behavior:contain;background:#f6f4ed}.geographia-mode #map{bottom:var(--geo-panel-height,250px)!important}.geographia-mode #geo-compact .geo-panel{border-radius:0;box-shadow:none}
.geographia-mode #rail-left,.geographia-mode #rail-right,.geographia-mode #now,.geographia-mode .ticker,.geographia-mode .sheet-btn,.geographia-mode #signed-evidence,.geographia-mode .map-vignette,.geographia-mode .bar .status,.geographia-mode .bar .tabs,.geographia-mode .brand .tagline,.geographia-mode .brand .kicker,.geographia-mode .boot{display:none!important}
.geographia-mode .bar{display:flex!important;min-height:44px}.geographia-mode .bar .title{font:500 21px Georgia,serif}.geographia-mode .app{grid-template-rows:44px 1fr!important}
.geographia-mode .view-map .maplibregl-ctrl-top-right,.geographia-mode .view-map .maplibregl-ctrl-bottom-right,.geographia-mode .view-map .maplibregl-ctrl-bottom-left{margin:4px!important}
.geographia-mode .view-map .maplibregl-ctrl-bottom-left{display:none}
@media(max-width:600px){#geo-compact{max-height:48%;left:0;bottom:0;width:100%}.geo-panel{padding:8px}.geo-legend{grid-template-columns:1fr 1fr;gap:3px 7px}.geo-tools button{font-size:11px}.geo-heading h2{font-size:18px}}
`;document.head.append(s);
}
function configurePower(compact){
 const ids=['radar','lines','osm','plants','skyline','outages','rivers','waterarea','datacenters','countyuse','alerts','fires','perims','quakes','aurora','terminator'];
 let prior=new Map();
 const inputs=()=>[...document.querySelectorAll('#layer-list [data-layer]')].filter(i=>ids.includes(i.dataset.layer));
 function set(input,on){if(input.checked!==on){input.checked=on;input.dispatchEvent(new Event('change',{bubbles:true}))}}
 const flip=on=>{if(!on){prior=new Map(inputs().map(i=>[i.dataset.layer,i.checked]));for(const i of inputs())set(i,false)}else for(const i of inputs())set(i,prior.get(i.dataset.layer)??false)};
 if(compact)flip(false);
 return flip;
}
export function installGridOverlay(){
 const compact=new URLSearchParams(location.search).get('geographia')==='1';
 installStyles();
 if(compact){document.body.classList.add('geographia-mode');const t=document.querySelector('.brand .title');if(t)t.textContent='GRID · Geographia Sacra'}
 const attach=()=>{
  const map=window.__gridMap;
  if(!map)return false;
  if(document.getElementById(compact?'geo-compact':'geo-grid-overlay'))return true;
  const host=document.getElementById('view-map'),rail=document.getElementById('rail-left');if(!host||!rail)return false;
  if(compact)document.querySelector('[data-scene="satellite"]')?.click();
  const power=configurePower(compact);
  if(compact){
    const labels=document.querySelector('[data-layer="labels"]');if(labels&&!labels.checked){labels.checked=true;labels.dispatchEvent(new Event('change',{bubbles:true}))}
    map.jumpTo({center:[16,40],zoom:3,pitch:0,bearing:0});
    const div=el('div');div.id='geo-compact';host.append(div);
    mountGeographia(map,div,{compact:true,place:new URLSearchParams(location.search).get('place')||'',powerToggle:power});
    const resize=()=>{host.style.setProperty('--geo-panel-height',div.offsetHeight+'px');map.resize()};
    resize();if('ResizeObserver' in window)new ResizeObserver(resize).observe(div);
  }else{
    const details=el('details');details.id='geo-grid-overlay';details.append(el('summary','Geographia Sacra · research map layers'));const div=el('div');details.append(div);rail.append(details);
    details.addEventListener('toggle',()=>{if(details.open&&!div.dataset.mounted)mountGeographia(map,div,{powerToggle:power})});
  }
  return true;
 };
 if(!attach()){let timer=setInterval(()=>{if(attach())clearInterval(timer)},250);setTimeout(()=>{clearInterval(timer);if(!window.__gridMap&&compact){const p=el('p','GRID map could not initialize. Open the independent GRID instrument or reload.');p.style.cssText='position:fixed;z-index:1000;top:60px;left:12px;background:#f6f4ed;color:#152727;padding:12px';document.body.append(p)}},45000)}
}
if(typeof window!=='undefined'&&document.getElementById('app'))installGridOverlay();
