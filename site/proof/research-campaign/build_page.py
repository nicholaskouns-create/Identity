#!/usr/bin/env python3
"""Write the 100 stage results into index.html from manifest.json and results.json."""
import json,re,html
from pathlib import Path
from collections import Counter
H=Path(__file__).resolve().parent; e=html.escape
M=json.loads((H/'manifest.json').read_text())['packets']; D=json.loads((H/'results.json').read_text()); R=D['results']
ST=[('python','Python'),('lean','Lean'),('coq','Coq'),('quantum','Quantum'),('lie','Lie')]
Q={9:'a continuum metric result, with no quantum dynamics given in the source',12:'a scalar result, with no quantum evolution given in the source',17:'digital rounding, not a quantum channel',20:'an accounting result, with no quantum evolution given in the source'}; Q[10]=Q[9]
L={12:'a scalar result, with no Lie closure claimed',13:'a general intersection, with no symmetry algebra specified',17:'a digital operation, with no Lie closure claimed',20:'an accounting result, with no Lie closure claimed'}
C=Counter(v for r in R.values() for v in r.values()); assert sum(C.values())==100 and [p['slug'] for p in M]==list(R)
W={'pass':('✓','passed'),'not_applicable':('–','not applicable'),'fail':('✕','failed')}
def item(p):
    r=R[p['slug']]; chips=''.join(f'<span class="c {r[k]}"><i aria-hidden="true">{W[r[k]][0]}</i> {n}<span class="v"> {W[r[k]][1]}</span></span>' for k,n in ST)
    na=[f'{n} not applicable: {t[p["id"]]}.' for k,n,t in (('quantum','Quantum',Q),('lie','Lie',L)) if r[k]=='not_applicable']
    ar=''.join(f'<code>{e(b)} = {e(c)}</code>' for a,b,c in p['arithmetic'])
    return f'<li id="{p["slug"]}"><h3>{e(p["title"])}</h3><p>{e(p["scope"][0].upper()+p["scope"][1:])}.</p><div class="cs">{chips}</div>'+(f'<p class="na">{" ".join(na)}</p>' if na else '')+f'<details><summary>What Lean and Coq checked</summary>{ar}'+('<p>Also the exact inverse of the commutator matrix, modulo 101.</p>' if p['id']==3 else '')+f'</details><a class="src" href="{e(p["source"])}">Source document ↗</a></li>'
B=f'''<!-- RESULTS:start --><h1>E₄₇ · 100-stage research campaign</h1>
<p class="lead">Twenty research documents, each put through five checks: Python, Lean, Coq, quantum simulation and Lie algebra.</p>
<div class="facts"><div><b>{C["pass"]}</b>passed</div><div><b>{C["not_applicable"]}</b>not applicable</div><div><b>{C["fail"]}</b>failed</div><div><b>22,000</b>clock ticks</div></div>
<p>Run of {int(D["date"][8:])} December 2026. <a href="{D["run"]}">See the run ↗</a> · <a href="results.json">Results as data</a> · <a href="https://github.com/nicholaskouns-create/Identity/actions/workflows/research-campaign.yml">All runs ↗</a></p>
<p>Lean and Coq check the exact calculations listed under each document. The quantum stage is a matrix simulation. Each stage advances the <a href="https://nicholaskouns-create.github.io/quantum-clock/">Quantum Clock</a> by one return of 220 ticks.</p>
<ol id="packets">{"".join(map(item,M))}</ol><!-- RESULTS:end -->'''
CSS='<style id="results-css">.lead{font-size:19px}.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:22px 0}.facts div{border:1px solid #c3ccc0;border-radius:8px;padding:12px 16px;background:#eeeee5}.facts b{display:block;font:400 34px/1.15 Newsreader,Georgia,serif;color:#8c471c}#packets{padding-left:1.7em}#packets li{padding:20px 0}#packets h3{font-size:22px;line-height:1.25;margin:0 0 4px}#packets p{margin:0 0 10px}.cs{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 10px}.c{border:1px solid #07605c;border-radius:5px;padding:4px 10px;font-size:14px;color:#07605c;background:#fff}.c i{font-style:normal;font-weight:700}.c.not_applicable{border-color:#a2afa9;color:#4a5b57;background:none}.c.fail{border-color:#9c2f1c;color:#9c2f1c}.v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.na{font-size:15px;color:#4a5b57}summary{cursor:pointer;color:#07605c;padding:5px 0}details code{display:inline-block;background:#eeeee5;border-radius:4px;padding:3px 8px;margin:3px 5px 3px 0;overflow-wrap:anywhere}.src{display:inline-block;padding:5px 0}</style>'
p=H/'index.html'; s=p.read_text()
s=re.sub(r'<style id="results-css">.*?</style>\n?','',s,flags=re.S)
s=re.sub(r'<!-- RESULTS:start -->.*?<!-- RESULTS:end -->|<h1>.*?</script>',lambda m:B,s,count=1,flags=re.S)
k='<div class="sf-imprint">'; assert s.count(k)==1; p.write_text(s.replace(k,CSS+'\n'+k)); print(dict(C))
