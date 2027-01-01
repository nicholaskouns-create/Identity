// Shell: newest copy when online, saved copy when not. Data files: saved copy first, replaced when VERSION changes.
const VERSION="eb0eeb6a4ee2",CACHE="see-shell-"+VERSION;
const SHELL=["./","./style.css","./app.mjs","./engine.mjs","./store.mjs","./iris.mjs","./voice-worker.mjs","./core/kernel.mjs","./core/accord.mjs","./core/encoder.mjs","./core/search.mjs","./core/answer.mjs","./core/trails.mjs","./core/trail-fit.mjs","./core/voice.mjs","./core/conductor.mjs","./core/compare.mjs","./core/originals.mjs","./core/discovery.mjs","./discovery-view.mjs","./core/studio.mjs","./core/poetica.mjs","./poetica-view.mjs","./core/qgnn.mjs","./studio-view.mjs","./favicon.svg","./manifest.webmanifest","./app-icon/index-192.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("see-shell-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||!u.pathname.includes("/see/"))return;
 const save=r=>{if(r.ok&&r.status===200){const c=r.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(u.pathname,c)));}return r;};
 if(u.pathname.includes("/see/data/"))return e.respondWith(caches.open(CACHE).then(k=>k.match(u.pathname)).then(h=>h||fetch(e.request,{cache:"no-cache"}).then(save)));
 e.respondWith(fetch(e.request).then(save).catch(()=>caches.open(CACHE).then(async k=>(await k.match(u.pathname))||(e.request.mode==="navigate"?k.match("./"):Response.error()))));});
