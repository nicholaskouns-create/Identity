/* Separate prospective scorecard; no forecast is re-labelled as an observation. */
const panel=document.querySelector("[data-qgnn-prospective]");
if(panel){
 const base=new URL("./",import.meta.url),status=panel.querySelector("[data-p-status]"),scores=panel.querySelector("[data-p-scores]"),counts=panel.querySelector("[data-p-counts]"),bars=panel.querySelector("[data-p-bars]");
 const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
 const fmt=v=>typeof v==="number"&&Number.isFinite(v)?v.toFixed(2):"—";
 async function refresh(){
   try{
     const r=await fetch(new URL("prospective/scorecard.json",base),{cache:"no-store",signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("HTTP "+r.status);
     const s=await r.json();if(s.schema!=="GRID-QGNN-PROSPECTIVE-1")throw Error("schema");
     status.textContent="Timestamp-verified prospective receipt · "+s.as_of;
     counts.textContent=s.scored+" scored · "+s.pending+" sealed awaiting observation · "+s.rejected+" invalid receipts · 200-case descriptive milestone";
     scores.replaceChildren();bars.replaceChildren();
     const names={e47_memory:"E47 memory",mean_bias:"Seven-residual mean",qgnn:"Recursive QGNN"};
     const max=Math.max(1,...Object.values(s.metrics).map(x=>x?.mae_mw??0));
     for(const [k,label] of Object.entries(names)){
       const m=s.metrics[k],tr=el("tr","");for(const v of [label,fmt(m?.mae_mw),fmt(m?.rmse_mw)])tr.append(el("td",v));scores.append(tr);
       if(m){const row=el("div","");row.style.margin="8px 0";row.append(el("span",label+" · "+fmt(m.mae_mw)+" MW"));const track=el("div","");track.style.cssText="height:8px;background:#263433;border-radius:6px;margin-top:4px";const fill=el("div","");fill.style.cssText="height:8px;border-radius:6px;background:"+(k==="qgnn"?"#9de7d9":"#d4b483")+";width:"+Math.max(0,Math.min(100,100*m.mae_mw/max))+"%";track.append(fill);row.append(track);bars.append(row)}
     }
     if(!s.scored)bars.append(el("p","The first sealed forecasts have not matured. No accuracy claim is made."));
   }catch(e){status.textContent="Prospective receipt unavailable: "+e.message}
 }
 panel.querySelector("[data-p-refresh]").addEventListener("click",refresh);refresh();
}
