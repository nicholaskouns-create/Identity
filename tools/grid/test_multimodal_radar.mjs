// Deterministic source, geodesic and interface contracts. No live data is synthesized.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
const source = path => fs.readFileSync(path,'utf8');
const asModule = s => import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
const multiSrc = source('grid/live/multimodal.js').replace(/^import \{ fetchQuakes, fetchFires, fetchNws, fetchAurora \} from '.\/sources.js';/m,'');
const multi = await asModule(multiSrc.replace(/^import \{ mountSensors \} from '.\/sensors.js';/m,''));
const sensors = await import('../../grid/live/sensors.js');
const radar = await asModule(source('grid/live/radar.js'));
const registry = await asModule(source('grid/live/sources.js'));
test('Geodesic metric is symmetric, exact at coincidence and within Earth-scale tolerances',()=>{
 assert.equal(multi.distanceKm([-100,30],[-100,30]),0);
 const d=multi.distanceKm([0,0],[0,1]);
 assert.ok(d>111.1&&d<111.3,d);
 assert.ok(Math.abs(multi.distanceKm([-115,36],[-116,37])-multi.distanceKm([-116,37],[-115,36]))<1e-10);
});
test('Five independent modalities remain distinct from radar reflectivity',()=>{
 const x=multi.MULTIMODAL_FEEDS;
 assert.deepEqual(x.map(e=>e.id),['quakes','fires','alerts','aurora','plants']);
 assert.ok(x.every(e=>e.provider&&e.kind));
 assert.ok(!x.some(e=>/velocity|doppler I.Q/i.test(e.label)));
});
test('NWS polygon containment respects boundaries and interior holes',()=>{
 const outer=[[0,0],[4,0],[4,4],[0,4],[0,0]],hole=[[1,1],[2,1],[2,2],[1,2],[1,1]];
 const geometry={type:'Polygon',coordinates:[outer,hole]};
 assert.equal(multi.pointInGeometry([3,3],geometry),true);
 assert.equal(multi.pointInGeometry([1.5,1.5],geometry),false);
 assert.equal(multi.pointInGeometry([10,10],geometry),false);
 const multiPoly={type:'MultiPolygon',coordinates:[[[[20,20],[21,20],[21,21],[20,20]]],[outer]]};
 assert.equal(multi.pointInGeometry([3,3],multiPoly),true);
});
test('MRMS tile requests preserve EPSG:3857 placeholder and optional historical time',()=>{
 assert.ok(radar.tileURL().includes('bbox={bbox-epsg-3857}'));
 assert.ok(!radar.tileURL().includes('&time='));
 assert.ok(radar.tileURL(1234567890000,3).includes('&time=1234567890000'));
});
test('Source parsers retain publisher geometry and event labels',()=>{
 const q=registry.parseQuakes({features:[{geometry:{type:'Point',coordinates:[-115,36,12]},properties:{mag:3.2,place:'Test',time:1700000000,url:'https://earthquake.usgs.gov/',tsunami:0}}]});
 assert.equal(q.features.length,1);assert.deepEqual(q.features[0].geometry.coordinates,[-115,36]);
 const n=registry.parseNws({features:[{id:'a',geometry:{type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,0]]]},properties:{event:'Severe Thunderstorm Warning',severity:'Severe'}}]});
 assert.equal(n.geo.features.length,1); assert.equal(n.geo.features[0].geometry.type,'Polygon');
 const a=registry.parseAurora({coordinates:[[270,60,20],[90,60,20]],'Observation Time':'2026-11-27T20:00:00Z'});
 assert.equal(a.pts.length,1);assert.equal(a.pts[0].geometry.coordinates[0],-90);
});
test('Grid and dedicated radar share registered engine and browser-local saved views',()=>{
 const main=source('grid/app.js'),standalone=source('grid/radar/index.html');
 assert.ok(main.includes("import('./live/multimodal.js')"));
 assert.ok(standalone.includes("live/multimodal.js"));
 assert.ok(multiSrc.includes('localStorage.setItem'));
 assert.ok(multiSrc.includes('Save view') && multiSrc.includes('Export findings JSON'));
});

test('Satellite adapters preserve independent sources and telemetry schema',()=>{
 assert.equal(new Set(sensors.imagery.map(x=>x.id)).size,sensors.imagery.length);
 assert.ok(sensors.imagery.every(x=>x.note&&(x.tiles||x.match)));
 assert.deepEqual(sensors.lastRecord([['time_tag','kp'],['2026-12-01T00:00Z',3]]),{time_tag:'2026-12-01T00:00Z',kp:3});
 assert.equal(sensors.lastRecord([]),null);
 assert.ok(multiSrc.includes('mountSensors(map,root)'));
});

test('All ten advanced Earth feeds are lazy and independently registered',async()=>{
 const earth=await import('../../grid/live/earth-feeds.js');
 assert.deepEqual(earth.EARTH_FEEDS.map(f=>f.id),['sar','dem','landsat','hrrr','smap','grace','gedi','icesat','glm','oisst']);
 assert.deepEqual(earth.queryBounds({getCenter:()=>({lng:0,lat:0})}),[-.35,-.35,.35,.35]);
 assert.ok(source('grid/live/sensors.js').includes("import('./earth-feeds.js')"));
 assert.ok(earth.EARTH_FEEDS.every(f=>f.kind&&f.color));
});

test('Ground cameras are deferred and use publisher public station metadata',async()=>{
 const c=await import('../../grid/live/ground-cameras.js');
 assert.equal(c.PORTALS.length,23);assert.equal(c.GEO_CAMERAS.length,11);
 assert.equal(new Set(c.PORTALS.map(p=>p.id)).size,23);
 assert.ok(c.PORTALS.every(p=>p.url.startsWith('https://')));
 const d=c.parseFinland({features:[{geometry:{coordinates:[23,60,0]},properties:{id:'C01503',collectionStatus:'GATHERING',presets:[{id:'C0150301',inCollection:true},{id:'C0150302',inCollection:false}]}}]});
 assert.equal(d.length,1);assert.equal(d[0].presets.length,1);assert.equal(d[0].presets[0].url,'https://weathercam.digitraffic.fi/C0150301.jpg');
 assert.ok(source('grid/live/sensors.js').includes("import('./ground-cameras.js')"));
});

test('Global observation atlas registers independent networks and deferred layers',async()=>{
 const a=await import('../../grid/live/observation-atlas.js');
 assert.equal(a.NETWORKS.length,9);assert.equal(new Set(a.NETWORKS.map(f=>f.id)).size,9);
 assert.equal(a.SAMPLES.length,3);assert.ok(a.PORTALS.length>=40);
 assert.ok(['Satellite','Atmosphere','Surface','Ground visual','Relief'].every(k=>a.PORTALS.some(p=>p.scale===k)));
 assert.equal(a.normalize({stations:[{lat:32,lon:-118},{lat:null,lon:1}]}).features.length,1);
 assert.equal(a.normalize({activeStorms:[]}).features.length,0);
 assert.ok(source('grid/live/sensors.js').includes("import('./observation-atlas.js')"));
});

test('Measured raster products and E47 agree with independent Python receipt',async()=>{
 const r=await import('../../grid/live/raster-science.js');
 const d=JSON.parse(source('grid/data/raster-analysis/texas-pair.json')),ref=JSON.parse(source('grid/data/raster-analysis/texas-validation.json'));
 const a=r.products(d);assert.equal(Object.keys(a).length,9);
 for(const [k,v] of Object.entries(ref.fields)){const s=r.stats(a[k]);assert.equal(s.count,v.count);for(const field of ['mean','min','max'])assert.ok(Math.abs(s[field]-v[field])<1e-10,k+' '+field)}
 const e=r.spectral(d);assert.deepEqual(e.window,ref.spectral.window);assert.ok(e.accepted);assert.ok(Math.abs(e.retained_energy_fraction-ref.spectral.retained_energy_fraction)<1e-10);
 assert.ok(e.residual<1e-11);assert.ok(e.kernel_relative_residual<1e-11);
 let trace=0;for(let i=0;i<125;i++){const v=new Float64Array(125);v[i]=1;trace+=r.project(v)[i]}assert.ok(Math.abs(trace-47)<1e-10);
 assert.ok(source('grid/live/sensors.js').includes("import('./raster-science.js')"));
 console.log(JSON.stringify({rasterFields:Object.fromEntries(Object.entries(a).map(([k,v])=>[k,r.stats(v)])),spectral:{trace,residual:e.residual,kernelResidual:e.kernel_relative_residual,retained:e.retained_energy_fraction}}));
});
