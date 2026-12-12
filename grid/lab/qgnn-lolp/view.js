/* Shared in-place read-only research panel. */
const ROOT="https://raw.githubusercontent.com/nicholaskouns-create/Identity/grid-live/data/qgnn-lolp/";
const panel=document.querySelector("[data-qgnn-adequacy]");
if(panel){
  const status=panel.querySelector("[data-q-status]"),summary=panel.querySelector("[data-q-summary]"),rows=panel.querySelector("[data-q-rows]");
  const cell=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
  const fmt=(v,d=3)=>typeof v==="number"&&Number.isFinite(v)?v.toFixed(d):"Unavailable";
  const get=async name=>{const r=await fetch(ROOT+name+"?t="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error("HTTP "+r.status);return r.json()};
  async function refresh(){
    try{
      const [entry,audit]=await Promise.all([get("state.json"),get("audit.json").catch(()=>null)]);
      const b=entry.body;if(b?.schema!=="GRID-QGNN-ADEQUACY-1"||typeof entry.sha256!=="string")throw Error("unexpected schema");
      status.textContent=(audit?.status==="update_rejected"?"Update rejected; last accepted state retained. ":"Published research state · ")+b.as_of+" · SHA-256 "+entry.sha256.slice(0,16)+"…";
      const m=b.replay,base=m.metrics.e47_memory,q=m.metrics.qgnn_residual_replay;
      summary.replaceChildren(...[
        b.commitments_in_tree+" commitment files · "+b.eligible_scored_rows+" eligible scored rows · "+m.paired_cases+" paired chronological replay cases",
        "Online updates: "+m.accepted_updates+"/"+m.online_updates+" accepted · state coherence "+fmt(b.coherence,6)+" · Ω₀ "+fmt(b.omega),
        "E47 memory MAE / RMSE: "+fmt(base?.mae_mw,2)+" / "+fmt(base?.rmse_mw,2)+" MW",
        "QGNN replay MAE / RMSE: "+fmt(q?.mae_mw,2)+" / "+fmt(q?.rmse_mw,2)+" MW",
        "125D projector rank "+b.spectral.rank+" · Texas raster kernel residual "+b.raster_receipt.kernel_relative_residual.toExponential(3),
        "Statevector norm residual "+m.max_statevector_norm_error.toExponential(3)
      ].map(x=>cell("p",x)));
      rows.replaceChildren();for(const r of b.regional_coverage){const tr=cell("tr","");for(const value of [r.region,r.telemetry_available?"Reported":"Unavailable",r.observation_time??"—","Unavailable","Unavailable"])tr.append(cell("td",value));rows.append(tr)}
    }catch(e){status.textContent="Research receipt unavailable; no current probabilities asserted. "+e.message}
  }
  panel.querySelector("[data-q-refresh]").addEventListener("click",refresh);refresh();
}
