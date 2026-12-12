const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const hash = s => crypto.createHash('sha256').update(s).digest('hex');
(async () => {
  const browser = await chromium.launch({headless:true});
  const report = {schema:'LATENT-BROWSER-3',smoke:[],full:[],exact:[],blockedExternalRequests:[],failures:[]};
  try {
    const p = await browser.newPage();
    await p.route('**/*',r=>{const u=new URL(r.request().url());if(['127.0.0.1','localhost'].includes(u.hostname)||['blob:','data:'].includes(u.protocol))return r.continue();report.blockedExternalRequests.push(u.href);return r.abort();});
    p.on('console',m=>console.log(m.type(),m.text().slice(0,500)));
    p.on('pageerror',e=>console.error(e));
    await p.goto('http://127.0.0.1:8000/latent.html');
    await p.waitForFunction(()=>document.querySelector('#environment').textContent.includes('files found'));
    await p.click('#suite');
    await p.waitForFunction(()=>['PASS','FAIL','ERROR'].includes(document.querySelector('#status').textContent),{},{timeout:900000});
    const smoke=JSON.parse(await p.locator('#output').innerText());
    report.smoke=smoke.tests||[];
    assert.equal(await p.locator('#status').innerText(),'PASS');
    assert.equal(report.smoke.length,4);
    for(const t of report.smoke)assert.equal(t.outcome,t.expected);
    for(const engine of ['lean','coq']){
      try {
        await p.selectOption('#engine',engine);
        await p.click('#load');
        await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Loaded'));
        const source=await p.locator('#source').inputValue();
        const filename=engine==='lean'?'DynamicContinuity.lean':'DynamicContinuity.v';
        assert.equal(source,fs.readFileSync('/tmp/runtime-pack/'+filename,'utf8'));
        await p.click('#run');
        await p.waitForFunction(()=>['ACCEPTED','REJECTED','ERROR'].includes(document.querySelector('#status').textContent),{},{timeout:300000});
        const r=JSON.parse(await p.locator('#output').innerText());
        report.full.push(r);
        console.log(JSON.stringify(r,null,2));
        assert.equal(await p.locator('#status').innerText(),'ACCEPTED');
        assert.equal(r.outcome,'accepted');
        assert.equal(r.sourceSha256,hash(source));
        if(engine==='lean'){
          assert.equal(r.omittedNativeAuditCommands.length,5);
          const lines=source.split(/\r?\n/);
          assert.equal(r.executedSourceSha256,hash(lines.map(l=>r.omittedNativeAuditCommands.includes(l)?'-- Native-only audit: '+l:l).join('\n')));
          assert.equal(r.exitCode,0);
          assert.ok(!String(r.stdout).includes('"severity":"error"'));
        } else {
          assert.deepEqual(r.omittedNativeAuditCommands,['Print Assumptions leakage_bound.','Print Assumptions geometric_envelope.']);
          assert.equal(r.executedSourceSha256,hash(source.split(/\r?\n/).map(l=>r.omittedNativeAuditCommands.includes(l)?'(* Native-only audit: '+l+' *)':l).join('\n')));
          assert.ok(r.processedSteps>40);
        }
      } catch(e){report.failures.push({engine,message:String(e)});console.error(e);}
    }
    for(const engine of ['lean','coq']){
      try{
        await p.selectOption('#engine',engine);
        await p.click('#load-exact');
        await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Loaded ExactCertificate'));
        const source=await p.locator('#source').inputValue();
        const filename=engine==='lean'?'ExactCertificate.lean':'ExactCertificate.v';
        assert.equal(source,fs.readFileSync('/tmp/runtime-pack/'+filename,'utf8'));
        await p.click('#run');
        await p.waitForFunction(()=>['ACCEPTED','REJECTED','ERROR'].includes(document.querySelector('#status').textContent),{},{timeout:300000});
        const r=JSON.parse(await p.locator('#output').innerText());report.exact.push(r);
        console.log(JSON.stringify(r,null,2));assert.equal(r.outcome,'accepted');
        assert.equal(r.sourceSha256,hash(source));assert.equal(r.executedSourceSha256,r.sourceSha256);
        assert.deepEqual(r.omittedNativeAuditCommands,[]);
      }catch(e){report.failures.push({engine,stage:'exact',message:String(e)});console.error(e);}
    }
    report.triads=[];
    for(const engine of ['lean','coq']){
      try{
        await p.selectOption('#engine',engine);
        await p.click('#load-triad');
        await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Loaded Triad'));
        const source=await p.locator('#source').inputValue();
        const filename=engine==='lean'?'Triad.lean':'Triad.v';
        assert.equal(source,fs.readFileSync('/tmp/runtime-pack/'+filename,'utf8'));
        await p.click('#run');
        await p.waitForFunction(()=>['ACCEPTED','REJECTED','ERROR'].includes(document.querySelector('#status').textContent),{},{timeout:300000});
        const r=JSON.parse(await p.locator('#output').innerText());report.triads.push(r);
        console.log(JSON.stringify(r,null,2));assert.equal(r.outcome,'accepted');
        assert.equal(r.sourceSha256,hash(source));assert.equal(r.executedSourceSha256,r.sourceSha256);
        assert.deepEqual(r.omittedNativeAuditCommands,[]);
      }catch(e){report.failures.push({engine,stage:'triad',message:String(e)});console.error(e);}
    }
    assert.equal(report.triads.length,2);
    report.protocols=[];
    for(const engine of ['lean','coq']){
      try{
        await p.selectOption('#engine',engine);
        await p.click('#load-protocol');
        await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Loaded Protocol'));
        const source=await p.locator('#source').inputValue();
        const filename=engine==='lean'?'Protocol.lean':'Protocol.v';
        assert.equal(source,fs.readFileSync('/tmp/runtime-pack/'+filename,'utf8'));
        await p.click('#run');
        await p.waitForFunction(()=>['ACCEPTED','REJECTED','ERROR'].includes(document.querySelector('#status').textContent),{},{timeout:300000});
        const r=JSON.parse(await p.locator('#output').innerText());report.protocols.push(r);
        console.log(JSON.stringify(r,null,2));assert.equal(r.outcome,'accepted');
        assert.equal(r.sourceSha256,hash(source));assert.equal(r.executedSourceSha256,r.sourceSha256);
        assert.deepEqual(r.omittedNativeAuditCommands,[]);
      }catch(e){report.failures.push({engine,stage:'protocol',message:String(e)});console.error(e);}
    }
    assert.equal(report.protocols.length,2);
    assert.equal(report.exact.length,2);
    assert.equal(report.failures.length,0);
    assert.equal(report.full.length,2);
    report.outcome='pass';
  } catch(e){report.outcome='fail';report.failures.push({message:String(e)});throw e;}
  finally{fs.writeFileSync('/tmp/latent-browser-receipt.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
