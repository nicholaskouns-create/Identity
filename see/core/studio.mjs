// Her visual language. A request becomes a spec; the numbers come from the mathematics, never from the picture.
import * as k from "./kernel.mjs";
export const KINDS=["spectral_cube","spectrum","mirror","knowledge_map","forecast_chart"];
export function parse(text){
 const t=String(text).trim();
 if(t.startsWith("{")){try{const o=JSON.parse(t),r=String(o.render||"").toLowerCase();if(KINDS.includes(r))return{...o,render:r,iterations:Math.max(1,Math.min(600,o.iterations|0||220)),seed:(o.seed>>>0)||47};}catch{}return null;}
 const has=re=>re.test(t);
 if(has(/\b(yourself|your (own )?(state|mind|representation|vector|internal)|mirror|inside you|how you (change|work))\b/i))return{render:"mirror"};
 if(has(/\b(forecast|grid|demand|residuals?)\b/i))return{render:"forecast_chart"};
 if(has(/\b(spectrum|levels?|multiplicit\w*|casimir|sectors?)\b/i)&&!has(/\bcube\b/i))return{render:"spectrum"};
 if(has(/\b(cube|carrier|125|contraction|15\/17|47 (invariant )?states|kernel)\b/i))return{render:"spectral_cube",iterations:220,seed:47,play:has(/\b(animat\w*|contract\w*|play)\b/i)};
 const m=t.match(/\b(?:map|network|graph|web|relationships?|connections?)\b(?:\s+(?:of|between|among|for|about|on|linking))?\s+(.+)/i)||t.match(/\b(?:connect|link)\s+(.+)/i);
 if(m)return{render:"knowledge_map",topic:m[1].replace(/^(all |the |my )+/i,"").replace(/[?.!]+$/,"")};
 return null;
}
const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296-.5;};
// Contraction from a seeded random start: residual and state at every step.
export function cubeData({iterations=220,seed=47}={}){
 const r=rng(seed);let x=Float64Array.from({length:125},r);const n0=k.norm(x);x=x.map(v=>v/n0);
 const target=k.project(x),frames=[x.slice()],res=[k.norm(x.map((v,i)=>v-target[i]))];
 for(let n=0;n<iterations;n++){const y=k.applyK(k.applyK(x));for(let i=0;i<125;i++)x[i]-=k.STEP*y[i];frames.push(x.slice());res.push(k.norm(x.map((v,i)=>v-target[i])));}
 const share=k.kernelShare();return{share:[...share],total:share.reduce((a,b)=>a+b,0),frames,residual:res,target:[...target],rate:k.RATE,step:k.STEP};
}
export function spectrumData(){const c=k.census();return{levels:c,mean:k.MEAN,spread:k.SPREAD,roots:k.ROOTS,states:c.reduce((a,b)=>a+b.dim,0),kernel:c.filter(x=>x.K===0).reduce((a,b)=>a+b.dim,0)};}
export function mirrorData(vector){const q=k.lower(vector),sec=k.LEVEL_VALUES.map(l=>{const s=k.sector(vector,l);return s.reduce((a,b)=>a+b*b,0);}),tot=sec.reduce((a,b)=>a+b,0)||1;return{coords:[...q],carrier:[...vector],sectors:k.LEVEL_VALUES.map((l,i)=>({level:l,energy:sec[i]/tot})),residual:k.residual(vector)};}
// Passages as a network. An edge means the two passages are close in her 47-number space; it is not evidence that they agree.
export function mapData(hits,vecs,{threshold=.55,seed=47}={}){
 const n=hits.length,E=[];for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){let d=0;for(let j=0;j<vecs[a].length;j++)d+=vecs[a][j]*vecs[b][j];if(d>threshold)E.push({a,b,w:d});}
 const r=rng(seed),P=hits.map((_,i)=>({x:Math.cos(i*2.399)*(.3+.6*i/n),y:Math.sin(i*2.399)*(.3+.6*i/n),vx:0,vy:0}));
 for(let it=0;it<300;it++){for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const dx=P[a].x-P[b].x,dy=P[a].y-P[b].y,d2=dx*dx+dy*dy+1e-4,f=.0009/d2;P[a].vx+=dx*f;P[a].vy+=dy*f;P[b].vx-=dx*f;P[b].vy-=dy*f;}
  for(const e of E){const A=P[e.a],B=P[e.b],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1e-3,f=.02*e.w*(d-.32);A.vx+=dx/d*f;A.vy+=dy/d*f;B.vx-=dx/d*f;B.vy-=dy/d*f;}
  for(const p of P){p.vx-=p.x*.004;p.vy-=p.y*.004;p.x+=p.vx;p.y+=p.vy;p.vx*=.82;p.vy*=.82;}}
 const m=Math.max(...P.map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))),.01);
 return{nodes:hits.map((h,i)=>({title:h.title,heading:h.heading,url:h.url,x:P[i].x/m,y:P[i].y/m,rank:i+1,group:h.url})),edges:E,threshold};
}
export function forecastData(out){const f=out.folds.map(x=>({t:x.target,actual:x.actual,trained:x.predictions.qgnn_neural,untrained:x.predictions.candidate}));return{folds:f,rmse:{trained:out.metrics.qgnn_neural.rmse,untrained:out.metrics.candidate.rmse},scored:out.scored_count};}
