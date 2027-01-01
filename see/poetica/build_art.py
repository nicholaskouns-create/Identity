"""Open-access art for Poetica: The Met’s public-domain objects whose catalogue title names an image from a poem’s title.
Nick writes from the title word outward, so the title words are the images art is matched to.
Usage: python3 build_art.py MetObjects.csv motifs.json ../data/poetica/art.json
Matching is by catalogue text only (title, object name). No image is compared or copied; each entry links to the object's page.
Metadata: The Metropolitan Museum of Art Open Access, CC0."""
import csv,json,re,sys,collections
csv.field_size_limit(10**8)
M=json.load(open(sys.argv[2]))
SKIP=set("paul tom his her old part left deep long small first before still quiet find hold held feel see never reach move against way stand breathe waiting soft steady whisper knowing moment reminder space time weight step".split())
want=[w for w in M if w not in SKIP][:200]
W=set(want);hits=collections.defaultdict(list)
def forms(w):return {w,w+"s",w+"es"} | ({w[:-1]+"ies"} if w.endswith("y") else set())
F={f:w for w in want for f in forms(w)}
with open(sys.argv[1],encoding="utf-8-sig",newline="") as f:
    for r in csv.DictReader(f):
        if r.get("Is Public Domain")!="True":continue
        title=r.get("Title","");toks=re.findall(r"[a-z]+",title.lower())
        seen=set()
        for t in toks:
            w=F.get(t)
            if w and w not in seen:
                seen.add(w)
                hits[w].append((r.get("Is Highlight")=="True",len(title),{"id":r["Object ID"],"title":title,"object":r.get("Object Name",""),"artist":r.get("Artist Display Name",""),"date":r.get("Object Date",""),"culture":r.get("Culture",""),"department":r.get("Department",""),"url":r.get("Link Resource","") or "https://www.metmuseum.org/art/collection/search/"+r["Object ID"]}))
out={"note":"The Met Open Access (CC0 metadata), public-domain objects only. Matched by catalogue title to the poems' motifs; catalogue text only, no image analysis. Links go to the Met's own pages.","motifs":{}}
for w in want:
    H=hits.get(w,[])
    if len(H)<3:continue
    H.sort(key=lambda x:(not x[0],x[1]))
    out["motifs"][w]={"matches":len(H),"objects":[h[2] for h in H[:6]]}
json.dump(out,open(sys.argv[3],"w"),ensure_ascii=False,separators=(',',':'))
print(len(out["motifs"]),"motifs with art;",sorted(((v["matches"],k) for k,v in out["motifs"].items()),reverse=True)[:25])
