import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate,decode} from './model.mjs';
for (const seed of [47,1,20261211]) test('local trajectory '+seed,()=>{
 const r=simulate(seed,72,.001);
 assert.equal(r.history.length,73);assert.equal(r.proofs.length,648);
 for(let i=0;i<r.history.length;i++){
 const x=r.history[i];assert.ok(Number.isFinite(x.graph_dirichlet));
 assert.ok(x.metrics.every(m=>m.protected>=0&&m.protected<=1&&Number.isFinite(m.participation)));
 if(i)assert.ok(x.graph_dirichlet<=r.history[i-1].graph_dirichlet*(1+1e-6));
 }
 assert.ok(r.firstStop!==null);
 const p=JSON.parse(JSON.stringify(r.packets[0][0]));p.norm_clock[6]+=1;assert.throws(()=>decode(p),/Seventh/);
});
