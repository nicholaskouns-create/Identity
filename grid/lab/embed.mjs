// Rebuild grid/lab/index.html from its parts. The page embeds core.js, ui.js and lab.css byte for byte,
// so GitHub Pages and a page opened from a clone run the same code. The blocks around them (the E4
// campaign clock and the E5 link, the signed-receipt and ledger-verifier scripts, the research and local predictive links, and share metadata) live here too, so
// running this script reproduces the published page exactly; grid/lab/core.test.mjs checks that it does.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));

export function build() {
  const core = readFileSync(join(dir, "core.js"), "utf8");
  const ui = readFileSync(join(dir, "ui.js"), "utf8");
  const css = readFileSync(join(dir, "lab.css"), "utf8");
  for (const [name, src] of [["core.js", core], ["ui.js", ui]]) {
    if (/<\/script/i.test(src)) throw new Error(`${name} contains a script end tag and cannot be embedded raw`);
  }
  if (/<\/style/i.test(css)) throw new Error("lab.css contains a style end tag");
  if (!ui.includes('from "./core.js"')) throw new Error("ui.js no longer imports ./core.js");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#090b0d">
<title>GRID laboratory · twin, forecast, proof, emergence</title>
<meta name="description" content="GRID laboratory: an auditable electrical twin, weather-driven forecast, dispatch, spectral comparison and a joint kernel whose dimension is computed, not set to 47.">
<link rel="canonical" href="https://nicholaskouns-create.github.io/Identity/grid/lab/">
<!-- KKP-GRID-LAB-MIRROR: core.js, ui.js and lab.css are embedded below, byte for byte, so this file runs on GitHub Pages and when opened locally. -->
<style>
${css}</style>

<!-- AIMS local share metadata -->
<link rel="icon" type="image/svg+xml" href="../../assets/share/favicon.svg">
<meta property="og:title" content="GRID laboratory · twin, forecast, proof, emergence">
<meta property="og:description" content="GRID laboratory: an auditable electrical twin, weather-driven forecast, dispatch, spectral comparison and a joint kernel whose dimension is computed, not set to 47.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://nicholaskouns-create.github.io/Identity/grid/lab/">
<meta property="og:image" content="https://nicholaskouns-create.github.io/Identity/assets/share/sf-v2-edd63a3fa9ba4922604e.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">

<link rel="stylesheet" href="../../assets/share/spectral-folio.css">

<!-- AIMS local share metadata -->
<meta property="og:image:type" content="image/png">
<meta name="twitter:image" content="https://nicholaskouns-create.github.io/Identity/assets/share/sf-v2-edd63a3fa9ba4922604e.png">
<meta property="og:image:alt" content="GRID laboratory · twin, forecast, proof, emergence · Spectral Folio schematic">
<!-- Spectral Folio share card -->
<meta name="twitter:image:alt" content="GRID laboratory · twin, forecast, proof, emergence · Spectral Folio schematic">
<link rel="apple-touch-icon" sizes="180x180" href="app-icon/index-180.png">
<link rel="manifest" href="app-icon/index.webmanifest">
<meta name="apple-mobile-web-app-title" content="GRID Lab">
</head>
<body>
<div class="sf-imprint"><span>Nicholas Kouns</span><a href="https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/spectral-folio/">App Collection ↗</a></div>

<a class="skip" href="#main">Skip to the laboratory</a>
<header class="bar">
  <div>
    <a class="kicker" href="../">◇ Grid · live monitor</a>
    <a class="kicker" href="../../network-observatory/" style="display:inline-block;margin-left:14px">Network Observatory ↗</a>
    <a class="kicker" href="../forecast/" style="display:inline-block;margin-left:14px">Grid Forecast ↗</a>
    <h1>GRID</h1>
    <span class="tagline">Observation, then a twin, then a proof. The kernel dimension is computed.</span>
  </div>
  <ol class="arc" aria-label="What this laboratory does">
    <li>Observe</li><li>Reconstruct</li><li>Anticipate</li><li>Simulate</li><li>Verify</li><li>Discover</li>
  </ol>
</header>
<section id="grid-e4-clock" aria-label="Prospective campaign clock" style="padding:12px 20px;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:12px;color:var(--muted)">
  <span class="kicker">E4 · prospective campaign</span>
  <div style="display:flex;flex-wrap:wrap;gap:8px 24px;margin:6px 0">
    <span>UTC <strong id="e4-now">—</strong></span>
    <span>Nominal runner slot <strong id="e4-slot">—</strong></span>
    <span>Nominal target <strong id="e4-target">—</strong></span>
    <span>Scored <strong id="e4-count">—</strong></span>
    <span>Verified receipts <strong id="e4-receipts">—</strong></span>
  </div>
  <div id="e4-status" role="status">Loading persisted scorecard…</div>
  <div>Device clock and nominal schedule only; actual commitments require independent timestamp verification.</div>
  <a href="forecast/scorecard.json">Scorecard</a> · <a href="forecast/runs.jsonl">Run ledger</a> · <a href="https://github.com/nicholaskouns-create/Identity/actions/workflows/grid-e4-campaign.yml">Hosted execution</a>
  <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)"><span class="kicker">E5 · sealed forecasts</span> <a href="forecast-e5/">Scoreboard</a> · <a href="forecast-e5/monograph/">Research monograph</a> · four forecasts every hour, each sealed before its target opens by an RFC 3161 timestamp, Sigstore and a signed tick of the E47 clock, then scored against CAISO</div>
</section>
<script>
(() => {
  const el=id=>document.getElementById(id);
  const fmt=d=>d.toISOString().replace('T',' ').slice(0,19)+' UTC';
  function tick(){
    const n=new Date(), slot=new Date(n);
    slot.setUTCMinutes(17,0,0);
    if(slot<=n)slot.setUTCHours(slot.getUTCHours()+1);
    const target=new Date(slot);target.setUTCMinutes(0,0,0);target.setUTCHours(target.getUTCHours()+1);
    const seconds=Math.ceil((slot-n)/1000);
    el('e4-now').textContent=fmt(n);
    el('e4-slot').textContent=fmt(slot)+' · '+Math.floor(seconds/60)+'m '+seconds%60+'s';
    el('e4-target').textContent=fmt(target)+' (not a commitment)';
  }
  async function refresh(){
    try{
      const response=await fetch('forecast/scorecard.json?refresh='+Date.now(),{cache:'no-store'});
      if(!response.ok)throw Error('HTTP '+response.status);
      const s=await response.json();
      el('e4-count').textContent=(s.verified_scored_cases??'unknown')+' / '+(s.target??2000);
      el('e4-receipts').textContent=s.verified_e4_receipts??'unknown';
      el('e4-status').textContent='Persisted as of '+(s.as_of_utc??'unknown')+' · runs '+(s.recoverable_runs??'unknown')+' · blocked '+(s.blocked??'unknown')+' · pending '+(s.pending??'unknown');
    }catch(e){el('e4-status').textContent='Scorecard unavailable; displayed counts may be stale. '+e.message;}
  }
  tick();refresh();setInterval(tick,1000);setInterval(refresh,60000);
})();
</script>
<div class="shell">
  <nav class="modes" id="modes" aria-label="Laboratory sections"></nav>
  <main id="main" tabindex="-1">
    <p class="lead">Opening the laboratory.</p>
  </main>
</div>
<div class="kkp-dock"><section id="kkp-verifier" aria-label="Signed receipt and chained ledger verifier"><noscript>The ledger verifier runs in the browser and needs JavaScript.</noscript></section></div>
<noscript><p class="banner">This laboratory runs in the browser and needs JavaScript. The original modules are embedded in this file.</p></noscript>
<script type="text/plain" id="kkp-grid-core">
${core}</script>
<script type="text/plain" id="kkp-grid-ui">
${ui}</script>
<script src="../receipt-signer.js"></script>
<script src="ledger-verifier.js"></script>
<script type="module">
const core = document.getElementById("kkp-grid-core").textContent.replace(/^\\n/, "");
const ui = document.getElementById("kkp-grid-ui").textContent.replace(/^\\n/, "");
const coreUrl = URL.createObjectURL(new Blob([core], { type: "text/javascript" }));
const linked = ui.replace('from "./core.js"', "from " + JSON.stringify(coreUrl));
const uiUrl = URL.createObjectURL(new Blob([linked], { type: "text/javascript" }));
await import(uiUrl);
</script>

<aside id="e47-stability-research-20261206" style="margin:1rem auto;padding:1rem;max-width:70rem;border:1px solid currentColor;border-radius:.5rem"><a href="https://nicholaskouns-create.github.io/Identity/grid/stability-formalism/" style="color:inherit">E₄₇ · Power-system stability and spectral convergence — formalism, exact data and diagrams</a></aside>

<!-- INVARIANT-TRUTH-LOCAL-20261210 --><details style="margin:1.5rem auto;padding:1rem;max-width:72ch;border:1px solid currentColor;border-radius:8px"><summary>Invariant Truth · GRID consensus</summary><p>Connected undirected graph L; P=11ᵀ/N. Under xₙ₊₁=(I−εL)xₙ with 0&lt;ε&lt;2/λmax, the mean is conserved and the disagreement contracts.</p><label>Iteration / test parameter <input type="range" min="0" max="100" value="10"></label><p><output aria-live="polite"></output></p><p><a href="https://nicholaskouns-create.github.io/Identity/leri/universal-invariant/invariant-truth/">Complete mathematical proof and reproducibility source</a></p><script>(()=>{const root=document.currentScript.parentElement,input=root.querySelector("input"),out=root.querySelector("output");function run(){const n=+input.value;out.textContent=(()=>{let x=[2,4,8,10];for(let i=0;i<n;i++)x=x.map((v,j)=>.5*v+.25*x[(j+1)%4]+.25*x[(j+3)%4]);return 'States: '+x.map(v=>v.toFixed(6))+'; mean: '+(x.reduce((s,v)=>s+v,0)/4).toFixed(6)})()}input.addEventListener("input",run);run()})();</script></details>
<aside style="margin:1rem auto;padding:.8rem;max-width:76ch;border:1px solid #c3ccc0;border-radius:8px"><a href="../forecast/saudi/hemodynamics/ar.html">Grid Hemodynamics · العربية / English ↗</a></aside><aside id="local-predictive-links" style="margin:1rem auto;padding:.8rem;max-width:76ch;border:1px solid currentColor;border-radius:8px"><strong>Research learning loop</strong> · <a href="https://nicholaskouns-create.github.io/Identity/grid/lab/forecast-e5/#predictive-fabric">GRID scored demand → local training</a> · <a href="https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/observatory/?view=learn#predictive-fabric">QGNN / neural lab</a> · <a href="https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/density-sensitivity/#temporal-research">Temporal reconstruction and replay</a> · <a href="https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/external-agents/#predictive-fabric">Local agent readout</a>. Measured targets, forecasts, simulated examples and static reference datasets remain distinct.</aside>
<script src="../global-data.js" defer></script>
</body>
</html>
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const html = build();
  writeFileSync(join(dir, "index.html"), html);
  console.log("wrote", join(dir, "index.html"), html.length);
}
