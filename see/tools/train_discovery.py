"""From Identity root run OPENBLAS_NUM_THREADS=1 python see/tools/train_discovery.py"""
from pathlib import Path
from urllib.parse import unquote
from collections import Counter
import re, json, zlib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize
from sklearn.decomposition import TruncatedSVD
from sklearn.linear_model import LogisticRegression

D=Path(__file__).resolve().parents[1]/'data'
meta=json.loads((D/'meta.json').read_text())
texts=sum([json.loads((D/f'text-{i}.json').read_text()) for i in range((meta['n']+255)//256)],[])
assert len(texts)==meta['n']
urls=meta['u']
n=len(urls)
by=[[] for _ in urls]
titles=['']*n
for i,(u,t,h) in enumerate(meta['p']):
    by[u].append(i)
    titles[u]=meta['t'][t]
def key(url):
    return unquote(re.split('[?#]',url)[0]).lower().removesuffix('/index.html').rstrip('/.,);]')
lookup={key(u):i for i,u in enumerate(urls)}
raw=[' '.join(texts[i] for i in ids) for ids in by]
link=r'https?://[^\s<>\x22\x27\[\]]+'
edges=set()
for i,t in enumerate(raw):
    for u in re.findall(link,t):
        j=lookup.get(key(u))
        if j is not None and i!=j:edges.add(tuple(sorted([i,j])))
print(len(texts),n,len(edges),len(set(i for e in edges for i in e)))
print(Counter(len(x) for x in by).most_common(5))
# Each source has two views made from alternating passages. Keep URLs out of text features.
clean=[re.sub(link,' ',t).lower() for t in texts]
vectors=np.fromfile(D/'vectors.bin',dtype='i1',count=len(texts)*47).reshape(-1,47)/127
rng=np.random.default_rng(47)
eligible=[i for i,ids in enumerate(by) if len(ids)>=4 and len(raw[i])>700]
rng.shuffle(eligible)
cut=len(eligible)*4//5
train=eligible[:cut]
test=eligible[cut:]
groups=[by[i][parity::2] for parity in (0,1) for i in eligible]+by
docs=[' '.join(clean[k] for k in ids)[:40000] for ids in groups]
m=len(eligible)
fit=train # fit vocabulary and topics on training sources only
fitdocs=[docs[2*m+i] for i in fit]
kw=dict(stop_words='english',sublinear_tf=True,token_pattern=r'(?u)\b[^\W\d_][^\W_]{2,24}\b',max_df=.40,min_df=2)
word=TfidfVectorizer(**kw).fit(fitdocs)
X=word.transform(docs)
char=TfidfVectorizer(analyzer='char_wb',ngram_range=(3,4),min_df=4,max_features=18000,sublinear_tf=True).fit(fitdocs)
Y=char.transform(docs)
Z=normalize(TruncatedSVD(47,random_state=47).fit(X[2*m+np.array(train)]).transform(X))
E=normalize(np.array([vectors[ids].mean(axis=0) for ids in groups]))
def similarities(a,b):
    def gram(M):
        g=M[a]@M[b].T
        return g.toarray() if hasattr(g,'toarray') else g
    return np.stack([gram(M) for M in (X,Y,Z,E)],axis=-1)
def evaluate(S,truth):
    return [int(np.sum((np.argsort(-S,axis=1)[:,:k]==truth[:,None]).any(axis=1))) for k in (1,10)]
A=similarities(slice(0,cut),slice(m,m+cut))
diff=[]
for i,row in enumerate(A):
    negatives=set(np.argsort(-row,axis=0)[:7].ravel())|set(rng.integers(cut,size=12))
    diff.extend(row[i]-row[j] for j in sorted(negatives) if j!=i)
model=LogisticRegression(fit_intercept=False,C=1.0,random_state=47)
model.fit(np.vstack((diff,-np.array(diff))),np.repeat([1,0],len(diff)))
w=model.coef_[0]
def bench(A):
    return {label:evaluate(scores,np.arange(len(A))) for label,scores in zip(['words','characters','topics47','encoder47','combined','random'],[*A.transpose(2,0,1),A@w,rng.random(A.shape[:2])])}
B=similarities(slice(cut,m),slice(m+cut,2*m))
stats=dict(passages=len(texts),sources=n,training=cut,pairs=len(diff),held=len(test),weights=w.tolist(),split=bench(B),links=len(edges))
print(stats,flush=True)
# Use full documents only after the split evaluation.
F=similarities(slice(2*m,None),slice(2*m,None))
scores=F@w
np.fill_diagonal(scores,-np.inf)
def linkhits(S):
    a=S.copy()
    np.fill_diagonal(a,-np.inf)
    top=np.argsort(-a,axis=1)[:,:10]
    return sum(int(j in top[i] or i in top[j]) for i,j in edges)
stats['linkHitsEitherDirection']={name:linkhits(s) for name,s in zip(['words','characters','topics47','encoder47','combined','random'],[*F.transpose(2,0,1),scores,rng.random(scores.shape)])}
print(stats['linkHitsEitherDirection'],flush=True)

# Preserve the independent lexical view and the best split retriever alongside the fit.
def ranks(a): return np.argsort(np.argsort(-a,axis=1),axis=1)+1
lex=ranks(F[:,:,0]); enc=ranks(F[:,:,3]); learned=ranks(scores)
fusion=1/(10+lex)+1/(10+enc)+1/(10+learned)
stats['linkHitsEitherDirection']['fusion']=linkhits(fusion)
links=set(edges)
for i,t in enumerate(raw):
    for j in np.argsort(-fusion[i])[:55]:
        if i==j:continue
        if len(titles[j])>=16 and titles[j].lower() in t.lower():
            links.add(tuple(sorted([i,int(j)])))
# Only ship compact references to real passages. Exclude common boilerplate and navigation.
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS
stop=set('museum gift metropolitan institutional domain login email copied shall date size terms imprint main example directory links essays home click uploaded supplied decorative catalogue copyright public bulletin content press available decimal float false published journal accountid nicholas shane kouns mathematical city see home identity source sources page pages view download version run original open data github true false value values file research title description read index return following json https http www html result results null document public published main work works new model used use code university field number time like let does key type status text image images reference notes example date doi rights object records record https name available file proof note author list found date table report test tests section data content file path output input site local links click link map project checked check evidence archive computed length repository label id art year url dataset case set cases based paper numbers information details access tools time updated line method study author authors figure press create right left verified app show given knowledge issue source documents total passes pass form years make result reason includes documentation file files metadata missing file download stored keywords abstract content script command python'.split())|set(ENGLISH_STOP_WORDS)
tok=re.compile(r'\b[^\W\d_][^\W\d_]{3,20}\b')
sets=[set(tok.findall(t))-stop for t in clean]
freq=Counter(w for s in sets for w in s)
sets=[{w for w in s if 2<=freq[w]<=450} for s in sets]
def valid(i):
    return (len(clean[i])>=76 and len(sets[i])>=4 and 'sha256' not in clean[i] and len(re.findall(r'[a-zA-Z]{3,}',clean[i]))>10)
validids=[[i for i in ids if valid(i)] for ids in by]
def evidence(i,j):
    best=0;out=None
    for a in validids[i][:42]:
        for b in validids[j][:42]:
            common=sets[a]&sets[b]
            if len(common)<2:continue
            ratio=len(common)/min(len(sets[a]),len(sets[b]))
            if ratio>.82:continue
            top=sorted(common,key=lambda w:(freq[w],w))[:4]
            val=sum(np.log(500/freq[w]) for w in top)/(1+abs(len(clean[a])+len(clean[b])-700)/2000)
            if val>best:best=val;out=[a,b,top]
    return out
out=[[] for _ in urls]
cache={}
for i in range(n):
    if not validids[i]:continue
    for j in np.argsort(-fusion[i])[:36]:
        j=int(j)
        if i==j or titles[i]==titles[j] or not validids[j]:continue
        pair=tuple(sorted((i,j)))
        if pair in links or F[i,j,0]>.79 or F[i,j,1]>.92:continue
        if pair not in cache:cache[pair]=evidence(*pair)
        hit=cache[pair]
        if hit:
            a,b,terms=hit
            if i>j:a,b=b,a
            out[i].append([a,b,terms,int(lex[i,j]),int(enc[i,j]),int(learned[i,j])])
        if len(out[i])==5:break
stats.update(index=zlib.crc32(('\n'.join(urls)+'|'+','.join(str(p[0]) for p in meta['p'])).encode()),covered=sum(bool(r) for r in out),candidates=sum(map(len,out)))
print(stats,flush=True)
(D/'discovery.json').write_text(json.dumps(dict(stats=stats,rows=out),ensure_ascii=False,separators=(',',':')))
