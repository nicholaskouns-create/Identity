const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(process.argv[2]), out=path.resolve(process.argv[3]);
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.css':'text/css'};
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),rel=decodeURIComponent(url.pathname.replace(/^\/Identity\//,''));
  let f=path.resolve(root,rel);
  if(!f.startsWith(root+path.sep)&&f!==root){res.writeHead(403).end();return;}
  if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');
  fs.createReadStream(f).pipe(res);
 }catch(e){res.writeHead(404).end();}
});
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/Identity/';
 const browser=await chromium.launch({headless:true});
 const report=[];
 try{
  for(const width of [390,1280]){
   for(const route of ['murmuration/graph/','murmuration/graph/evolution/','murmuration/graph/evolution/quantum-protocol/','murmuration/invariant-truth/']){
    const page=await browser.newPage({viewport:{width,height:900}});
    await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
    await page.goto(base+route,{waitUntil:'domcontentloaded'});
    const data=await page.evaluate(()=>{
     const get=k=>document.querySelector('meta[property="'+k+'"]')?.content;
     return {title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href,og:get('og:image'),width:get('og:image:width'),height:get('og:image:height'),icon:document.querySelector('link[rel=icon]')?.href,overflow:document.documentElement.scrollWidth-innerWidth,style:!!document.querySelector('#city-publication-style')};
    });
    assert.equal(data.canonical,'https://nicholaskouns-create.github.io/Identity/'+route);
    assert.equal(data.width,'1200');assert.equal(data.height,'630');assert.ok(data.style);
    assert.ok(data.overflow<=1,'viewport overflow '+route+' '+width+' '+data.overflow);
    const img=await page.request.get(base+data.og.split('/Identity/')[1]);assert.equal(img.status(),200);
    assert.ok((await page.request.get(data.icon)).ok());
    if(route==='murmuration/graph/'){
     await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('72 local cycles computed'));
     await page.locator('#tick').evaluate(e=>{e.value='72';e.dispatchEvent(new Event('input',{bubbles:true}));});
     assert.equal(await page.locator('#tickvalue').innerText(),'72');
    }
    if(route==='murmuration/invariant-truth/'){
     await page.locator('#n').evaluate(e=>{e.value='20';e.dispatchEvent(new Event('input',{bubbles:true}));});
     assert.ok((await page.locator('#out').innerText()).length>0);
    }
    if(route==='murmuration/graph/evolution/quantum-protocol/'){
     assert.ok((await page.locator('#qec-output').innerText()).includes('1.376563e-14'));
     await page.locator('#qec-n').evaluate(e=>{e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}));});
     assert.ok((await page.locator('#qec-output').innerText()).includes('recursive 1.000000e+0'));
     await page.locator('#qec-q').evaluate(e=>{e.value='.5';e.dispatchEvent(new Event('input',{bubbles:true}));});
     await page.locator('#qec-n').evaluate(e=>{e.value='3';e.dispatchEvent(new Event('input',{bubbles:true}));});
     assert.ok((await page.locator('#qec-output').innerText()).includes('7.812500e-3'));
     await page.locator('#qec-reset').click();
     assert.ok((await page.locator('#qec-output').innerText()).includes('1.376563e-14'));
     assert.equal(await page.locator('#qec-chart polyline').count(),2);
     const crypto=require('node:crypto');
     for(const [file,sha] of [['E47_Babylonian_QEC.zip','a7d10c4af4698a7ceb175ff4c21c518bd95e5c0eef38572a08630d8ecfaffc99'],['E47_reference_recovery_investigation.zip','2effb2af9604a86c22d6688356577e2d0f727451f48c93b843dcade3b8394112']]){
      const res=await page.request.get(base+route+file);assert.ok(res.ok());assert.equal(crypto.createHash('sha256').update(await res.body()).digest('hex'),sha);
     }
     await page.locator('#babylonian-recovery').scrollIntoViewIfNeeded();
    }
    await page.screenshot({path:path.join(out,route.replaceAll('/','-')+width+'.png'),fullPage:false});
    report.push({route,width,...data});await page.close();
   }
  }
 }finally{await browser.close();server.close();}
 fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));console.log('CITY_SHARE_BROWSER_PASS',report.length);
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
