"""The Targem bridge map. Usage: python3 build_originals.py KILIANI_DIR PASSAGES.jsonl OUT.json
1. Recover each ancient passage's original text from Kiliani's docs/assets/texts (same grouping as build_corpus.py).
2. Tokenise it with Kiliani's own assets/targem.js, so words are read exactly as Targem reads them.
3. Read Targem's phrase tables backwards: English word -> original words, scored sqrt(P(e|o)P(o|e)) > 0.12, top 3.
4. Keep original words found in 5% of passages or fewer, with their passage lists stored as gaps."""
import sys,json,gzip,math,re,collections,pathlib,subprocess,tempfile,importlib.util as iu
K,P,OUT=map(pathlib.Path,sys.argv[1:4]);here=pathlib.Path(__file__).parent
sp=iu.spec_from_file_location('bc',here/'build_corpus.py');bc=iu.module_from_spec(sp);sys.argv=['x'];sp.loader.exec_module(bc)
groups=[]
for p in sorted((K/"docs/assets/texts").glob("*.json.gz")):
    k=p.name.split("-")[0]
    if k not in("talmud","etcsl"):continue
    cur=None
    for ref,title,orig,eng,link,note in json.load(gzip.open(p)):
        t=bc.clean(eng)
        if len(t)<20:continue
        if not cur or cur["key"]!=title or len(cur["w"])>150:
            if cur:groups.append(cur)
            cur={"key":title,"k":k,"w":[],"o":[]}
        cur["w"]+=t.split();cur["o"].append(orig or "")
    if cur:groups.append(cur)
byx={" ".join(g["w"])[:4000]:(g["k"]," ".join(g["o"])) for g in groups}
orig={"talmud":{},"etcsl":{}}
for i,l in enumerate(open(P)):
    r=json.loads(l)
    if r.get('p')==3 and r['x'] in byx:k,o=byx[r['x']];orig[k][i]=o
tmp=pathlib.Path(tempfile.mkdtemp());json.dump(orig,open(tmp/"o.json","w"),ensure_ascii=False)
subprocess.run(["node",str(here/"originals_tok.js"),str(K/"docs/assets/targem.js"),str(tmp/"o.json"),str(tmp/"t.json")],check=True)
T=json.load(open(tmp/"t.json"))
STOP=set("the a an of to and in that is it he she they his her for on be was with as by at this from or not but are which who one".split())
src={'talmud':K/'docs/data/talmud/targem.json.gz','etcsl':K/'docs/data/tongues/sux.json.gz'}
out={"note":"English to original-language words from Kiliani's Targem phrase tables (scored both ways); guesses, with how often each original word occurs. Passage lists are stored as gaps between passage numbers.","tables":{}}
for k,f in src.items():
    ph=json.load(gzip.open(f))['phrases'];df=collections.Counter(w for ws in T[k].values() for w in ws);rev=collections.defaultdict(list)
    for o,lst in ph.items():
        if ' ' in o or df[o]<2 or len(o)<2:continue
        for e,pf,pb,*_ in lst:
            e=e.strip().lower()
            if re.fullmatch(r"[a-z]{3,}",e) and e not in STOP:
                s=math.sqrt(math.exp(pf)*math.exp(pb))
                if s>0.12:rev[e].append([o,round(s,2)])
    rev={e:sorted(v,key=lambda x:-x[1])[:3] for e,v in rev.items()};post={o:[] for v in rev.values() for o,_ in v}
    for i,ws in T[k].items():
        for w in ws:
            if w in post:post[w].append(int(i))
    post={o:sorted(v) for o,v in post.items() if len(v)<=0.05*len(T[k])}
    rev={e:[x for x in v if x[0] in post] for e,v in rev.items()};rev={e:v for e,v in rev.items() if v}
    post={o:[v[0]]+[b-a for a,b in zip(v,v[1:])] for o,v in post.items()}
    out["tables"][k]={"lang":"arc" if k=="talmud" else "sux","rev":rev,"post":post}
OUT.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
