// Rebuild grid/lab/index.html from the original modules.
// The page contains those files unchanged so GitHub Pages and a local open run the same code.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const core = readFileSync(join(dir, "core.js"), "utf8");
const ui = readFileSync(join(dir, "ui.js"), "utf8");
const css = readFileSync(join(dir, "lab.css"), "utf8");

for (const [name, src] of [["core.js", core], ["ui.js", ui]]) {
  if (/<\/script/i.test(src)) throw new Error(`${name} contains a script end tag and cannot be embedded raw`);
}
if (/<\/style/i.test(css)) throw new Error("lab.css contains a style end tag");
if (!ui.includes('from "./core.js"')) throw new Error("ui.js no longer imports ./core.js");

const html = `<!doctype html>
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
</head>
<body>
<a class="skip" href="#main">Skip to the laboratory</a>
<header class="bar">
  <div>
    <a class="kicker" href="../">◇ Grid · live monitor</a>
    <h1>GRID</h1>
    <span class="tagline">Observation, then a twin, then a proof. The kernel dimension is computed.</span>
  </div>
  <ol class="arc" aria-label="What this laboratory does">
    <li>Observe</li><li>Reconstruct</li><li>Anticipate</li><li>Simulate</li><li>Verify</li><li>Discover</li>
  </ol>
</header>
<div class="shell">
  <nav class="modes" id="modes" aria-label="Laboratory sections"></nav>
  <main id="main" tabindex="-1">
    <p class="lead">Opening the laboratory.</p>
  </main>
</div>
<noscript><p class="banner">This laboratory runs in the browser and needs JavaScript. The original modules are embedded in this file.</p></noscript>
<script type="text/plain" id="kkp-grid-core">
${core}</script>
<script type="text/plain" id="kkp-grid-ui">
${ui}</script>
<script type="module">
const core = document.getElementById("kkp-grid-core").textContent.replace(/^\\n/, "");
const ui = document.getElementById("kkp-grid-ui").textContent.replace(/^\\n/, "");
const coreUrl = URL.createObjectURL(new Blob([core], { type: "text/javascript" }));
const linked = ui.replace('from "./core.js"', "from " + JSON.stringify(coreUrl));
const uiUrl = URL.createObjectURL(new Blob([linked], { type: "text/javascript" }));
await import(uiUrl);
</script>
</body>
</html>
`;

writeFileSync(join(dir, "index.html"), html);
console.log("wrote", join(dir, "index.html"), html.length);
