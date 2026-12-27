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
  ['itinera','Itinera','#34499a','Journeys of Nicholas Kouns · one record per visit'],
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
// A UNESCO property can be many places. Its own list of sites is plotted, not their average.
const spots = r => {const g=r.geometry?.geometry;return (g?.type==='MultiPoint'?g.coordinates:[]).filter(c=>valid({latitude:c[1],longitude:c[0]}))};
const at = (r,i) => {const p=spots(r);return p.length>1&&p[i]?{...r,longitude:p[i][0],latitude:p[i][1],site:i+1,sites:p.length}:r};
const feature = (r,id) => {const p=spots(r);return (p.length>1?p:[[r.longitude,r.latitude]]).map((c,i)=>({type:'Feature',geometry:{type:'Point',coordinates:c},properties:{id:String(r.id),label:r.label,layer:id,spot:i}}))};
const km = (a,b) => {const q=Math.PI/180,h=Math.sin((b.latitude-a.latitude)*q/2)**2+Math.cos(a.latitude*q)*Math.cos(b.latitude*q)*Math.sin((b.longitude-a.longitude)*q/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,h)))};
// The story of a place, read live from Wikipedia: by name, checked against the position, and what stands nearby.
const WP = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&';
const PROPS = 'prop=extracts|pageimages|coordinates|info&inprop=url&exintro=1&explaintext=1&exsentences=5&exlimit=5&piprop=thumbnail&pithumbsize=640&pilimit=5';
const told = new Map();
const wiki = q => {if(!told.has(q))told.set(q,fetch(WP+q,{signal:AbortSignal.timeout?.(15000)}).then(x=>{if(!x.ok)throw Error('HTTP '+x.status);return x.json()}).catch(e=>{told.delete(q);throw e}));return told.get(q)};
const plain = v => String(v||'').split(' · ')[0].replace(/\s*\([^)]*\)\s*$/,'').trim();
async function storyOf(r){
  const name=plain(r.label),d=await wiki(PROPS+'&generator=search&gsrlimit=5&gsrsearch='+encodeURIComponent(name));
  const pages=Object.values(d.query?.pages||{}).sort((a,b)=>a.index-b.index),here=[r,...spots(r).map(c=>({longitude:c[0],latitude:c[1]}))];
  const near=p=>p.coordinates?.[0]&&here.some(h=>km(h,{latitude:p.coordinates[0].lat,longitude:p.coordinates[0].lon})<60);
  return pages.find(p=>norm(p.title)===norm(name)&&(near(p)||!p.coordinates))||pages.find(near)||null;
}
const titled = async t => Object.values((await wiki(PROPS+'&titles='+encodeURIComponent(t))).query?.pages||{})[0]||null;
const nearby = async r => (await wiki(`list=geosearch&gsradius=1500&gslimit=8&gscoord=${r.latitude}|${r.longitude}`)).query?.geosearch||[];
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
    if(id==='itinera')return (await get(BASE+'itinera.json')).visits.map(v=>({...v,label:v.place+' · '+(v.on||v.year),description:[v.when,v.why,v.text].join(' · '),uri:v.uri||'https://nicholaskouns-create.github.io'+BASE+'#it-'+v.id,source:v.held}));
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
    map.getSource(s).setData({type:'FeatureCollection',features:rows.flatMap(r=>feature(r,id))});
    if(id==='observatio')map.getSource(s+'-footprint').setData({type:'FeatureCollection',features:rows.filter(r=>r.footprint).map(r=>({type:'Feature',geometry:{type:'Polygon',coordinates:[r.footprint]},properties:{id:r.id,label:r.label,layer:id}}))});
    if(id==='itinera'){
      // A line joins consecutive stops of one trip, never separate journeys.
      const legs=rows.slice(1).flatMap((b,i)=>rows[i].trip===b.trip?[{type:'Feature',geometry:{type:'LineString',coordinates:[[rows[i].longitude,rows[i].latitude],[b.longitude,b.latitude]]},properties:{id:b.id,label:b.label,layer:id}}]:[]);
      if(!map.getSource(s+'-footprint')){map.addSource(s+'-footprint',{type:'geojson',data:EMPTY()});map.addLayer({id:s+'-footprint-line',type:'line',source:s+'-footprint',paint:{'line-color':'#aebcff','line-width':3,'line-dasharray':[2,1.5]}},s+'-cluster')}
      map.getSource(s+'-footprint').setData({type:'FeatureCollection',features:legs});
    }
    visibility(id,active.has(id));e.matches=rows;
  }
  const card=el('section',null,'geo-card');card.hidden=true;card.setAttribute('aria-label','About this place');panel.prepend(card);
  let ring=null, turn=0;
  function closeCard(){turn++;card.hidden=true;card.replaceChildren();popup?.remove();popup=null;ring?.remove();ring=null}
  function out(text,href){const u=safe(href);if(!u)return null;const a=el('a',text);a.href=u;a.target='_blank';a.rel='noopener';return a}
  function showRow(r,id,fly=false){
    if(!r.site&&spots(r).length>1)r=at(r,0);
    const def=DEFS.find(d=>d[0]===id),mine=++turn;popup?.remove();popup=null;ring?.remove();
    const box=el('div',null,'geo-popup'),head=el('div',null,'geo-card-head'),close=el('button','Close');close.type='button';close.onclick=closeCard;
    head.append(el('h3',r.label));if(compact)head.append(close);
    const what=el('p',def[1]+(r.site?' · site '+r.site+' of '+r.sites:''),'geo-kind');
    const story=el('div',null,'geo-story'),near=el('div',null,'geo-near'),links=el('p',null,'geo-links');
    box.append(head,what);
    if(r.description&&!/^UNESCO title-based/.test(r.description))box.append(el('p',r.description));
    if(r.image){const i=el('img',null,'geo-own');i.src=new URL(r.image.src,new URL(BASE,location.href)).href;i.alt=r.image.alt;box.append(i)}
    box.append(story,near,links);
    links.append(...[out(/unesco\.org/.test(r.uri||'')?'UNESCO record ↗':'Open source record ↗',r.uri),out('Search your Google Drive ↗','https://drive.google.com/drive/search?q='+encodeURIComponent(plain(r.label))),r.coordinateSource?out('Coordinate source ↗',r.coordinateSource):null].filter(Boolean));
    const small=[r.source,r.precision].filter(Boolean).join(' · ');if(small)box.append(el('small',small));
    const tell=p=>{story.replaceChildren();if(!p||!p.extract){story.append(el('p','No article found for this place yet. The source record has more.'));return}
      if(p.thumbnail?.source&&safe(p.thumbnail.source)){const i=el('img');i.src=safe(p.thumbnail.source);i.alt=p.title;i.width=p.thumbnail.width;i.height=p.thumbnail.height;story.append(i)}
      if(norm(p.title)!==norm(r.label))story.append(el('h4',p.title));
      story.append(el('p',p.extract));const a=out('Read more on Wikipedia ↗',p.fullurl);if(a)story.append(a)};
    const read=async job=>{story.replaceChildren(el('p','Reading about this place…','geo-wait'));try{const p=await job;if(mine===turn)tell(p)}catch{if(mine===turn)story.replaceChildren(el('p','The article could not be loaded. Check your connection and tap the place again.'))}};
    if(id!=='testimonia'&&id!=='observatio'){
      read(storyOf(r));
      if(id!=='manuscripta'&&id!=='genealogia')nearby(r).then(g=>{if(mine!==turn||!g.length)return;near.append(el('h4','Close to this spot'));
        for(const n of g.slice(0,6)){const b=el('button',n.title+' · '+(n.dist<1000?Math.round(n.dist/10)*10+' m':(n.dist/1000).toFixed(1)+' km'));b.type='button';b.onclick=()=>{read(titled(n.title));card.scrollIntoView?.({block:'start'})};near.append(b)}}).catch(()=>{});
    }
    const pin=el('span',null,'geo-ring');ring=new Marker({element:pin}).setLngLat([r.longitude,r.latitude]).addTo(map);
    if(compact){card.replaceChildren(box);card.hidden=false;host.scrollTop=0}
    else popup=new Popup({maxWidth:'320px',closeButton:true,closeOnClick:false}).setLngLat([r.longitude,r.latitude]).setDOMContent(box).addTo(map).on('close',()=>{ring?.remove();ring=null});
    if(fly)map.flyTo({center:[r.longitude,r.latitude],zoom:Math.max(r.site?13:6,map.getZoom()),pitch:0,duration:500});
    selected.push(r);if(selected.length>2)selected.shift();
    if(selected.length===2){const [a,b]=selected;measure.textContent=a.label+' ↔ '+b.label+' · '+km(a,b).toFixed(1)+' km'}else measure.textContent=r.label+' · select another place for distance';
  }
  function render(){
    let total=0, loaded=0;const found=[],q=norm(search.value.trim());
    for(const [id] of DEFS){
      const e=entries.get(id);if(!active.has(id)){visibility(id,false);continue}
      if(!e.rows)continue;
      const matching=e.rows.filter(r=>valid(r)&&(!q||norm([r.label,r.description,r.names,r.id].flat().join(' ')).includes(q)));
      e.count.textContent=matching.length.toLocaleString()+' / '+e.rows.length.toLocaleString();
      setData(id,matching);total+=matching.length;loaded++;
      if(q||id==='sacra'||id==='manuscripta'||id==='testimonia'||id==='itinera')for(const r of matching.slice(0,25))found.push([r,id]);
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
    if(!on){active.delete(id);visibility(id,false);closeCard();render();return}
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
    // A fingertip is wider than a dot: look a little around the tap and take the nearest.
    const {x,y}=ev.point,away=f=>{const c=map.project(f.geometry.coordinates);return Math.hypot(c.x-x,c.y-y)},dots=ids.filter(i=>/-(point|cluster)$/.test(i));
    const fs=map.queryRenderedFeatures([[x-16,y-16],[x+16,y+16]],{layers:dots}).sort((a,b)=>away(a)-away(b));
    const f=fs[0]||map.queryRenderedFeatures(ev.point,{layers:ids})[0];if(!f)return;
    if(f.properties.cluster){const source=map.getSource(f.source);try{const zoom=await source.getClusterExpansionZoom(f.properties.cluster_id);map.easeTo({center:f.geometry.coordinates,zoom})}catch{}return}
    const id=f.properties.layer,e=entries.get(id),r=e?.matches.find(x=>String(x.id)===String(f.properties.id));if(r)showRow(at(r,f.properties.spot),id);
  });
  // Put actual place names beside visible, unclustered points, limited to avoid clutter.
  function labelVisible(){
    for(const m of names)m.remove();names=[];
    if(map.getZoom()<5&&!search.value.trim())return;
    const ids=[...active].map(id=>'geo-'+id+'-point').filter(id=>map.getLayer(id));
    if(!ids.length)return;
    const occupied=[],seen=new Set();
    for(const f of map.queryRenderedFeatures({layers:ids})){
      const p=f.properties,key=p.layer+':'+p.id+':'+(p.spot||0);if(seen.has(key))continue;seen.add(key);
      const row=entries.get(p.layer)?.matches.find(x=>String(x.id)===String(p.id));if(!row)continue;const r=at(row,p.spot);
      const c=map.project([r.longitude,r.latitude]);
      if(occupied.some(pos=>Math.abs(c.x-pos.x)<100&&Math.abs(c.y-pos.y)<23))continue;
      occupied.push(c);
      const b=el('button',(r.site?r.site+' of '+r.sites+' · ':'')+r.label,'geo-map-name');b.type='button';b.title=r.label;b.addEventListener('click',e=>{e.stopPropagation();showRow(r,p.layer)});
      names.push(new Marker({element:b,anchor:'left',offset:[7,0]}).setLngLat([r.longitude,r.latitude]).addTo(map));
      if(names.length>=24)break;
    }
  }
  map.on('idle',labelVisible);
  // Data are lazy-loaded, and historic/UNESCO locations stay in the same map.
  if(compact){for(const id of ['archaeologia','sacra','manuscripta','genealogia','testimonia','itinera'])toggle(id,true);if(place)toggle('historical',true)}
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
.geo-map-name{border:1px solid #b5c0b7;background:#f6f4edeb;color:#103b3c;font:11px system-ui;border-radius:3px;padding:2px 4px;max-width:145px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}.maplibregl-popup-content:has(.geo-popup){background:#f6f4ed!important;color:#152727!important;max-height:340px;overflow:auto}.maplibregl-popup-content:has(.geo-popup) .maplibregl-popup-close-button{color:#103b3c!important}.geo-popup h3{font-family:Georgia,serif;color:#103b3c;margin:0 0 4px}.geo-popup p{font-size:12px;margin:4px 0}.geo-popup a{display:block;margin-top:5px}.geo-popup small{display:block;color:#4c615b;margin-top:6px}
.geo-card{border-bottom:1px solid #b5c0b7;padding:4px 4px 14px;margin-bottom:12px;font-size:16px}.geo-card[hidden]{display:none}.geo-card .geo-popup h3{font-size:23px;font-weight:400;line-height:1.2;margin:0}.geo-card .geo-popup p{font-size:16px;line-height:1.5;margin:8px 0}.geo-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.geo-card-head button{flex:none;min-height:44px;padding:0 14px;border:1px solid #103b3c;background:none;color:#103b3c;border-radius:5px;font-size:15px}
.geo-popup .geo-kind{color:#4c615b;margin-top:2px}.geo-card .geo-popup .geo-kind{font-size:14px;margin:2px 0 8px}.geo-story img{display:block;width:100%;height:auto;max-height:260px;object-fit:cover;border-radius:5px;background:#e4dac6}.geo-own{display:block;width:100%;height:auto;border-radius:5px;margin:8px 0}.geo-story h4,.geo-near h4{font:400 18px/1.25 Georgia,serif;color:#103b3c;margin:12px 0 4px}.geo-near button{display:block;width:100%;text-align:left;min-height:44px;padding:8px 2px;border:0;border-top:1px solid #d9dfd6;background:none;color:#07605c;font-size:15px;cursor:pointer}.geo-links a{margin-top:0;padding:8px 0}.geo-card small{font-size:13px}
.geo-ring{width:30px;height:30px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px #103b3c;pointer-events:none}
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
