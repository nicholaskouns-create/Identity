#!/usr/bin/env python3
"""Train SEE's search encoder on the published corpus (contrastive, CPU).

Text -> hashed words and character trigrams -> sum of learned 47-d vectors -> unit vector.
Pairs: a passage's heading, or one sentence lifted out of it, against the rest of the passage.
10% of passages are held out of training and used only for the evaluation written to eval.json.
"""
import argparse, json, math, random, re, zlib
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np, torch, torch.nn.functional as F
B, D = 16384, 47
TOK = re.compile(r"[^\W_]+", re.U)
STOP = set("a an the and or but if to of in on by for at with from is are was were be been being i you he she we they it this that these those my your our their me about what who how why does do did tell show say think know can could should would please not no as have has had".split())
def words(t): return [w for w in TOK.findall(t.lower()) if w not in STOP]
def h(s): return zlib.crc32(s.encode()) % B
def feats(t, cap=400):
    f = []
    for w in words(t)[:cap]:
        f.append(h("w" + w))
        if len(w) > 3:
            z = "<" + w + ">"; f += [h("g" + z[i:i+3]) for i in range(len(z) - 2)]
    return f or [0]
class Enc(torch.nn.Module):
    def __init__(s, idf):
        super().__init__(); s.e = torch.nn.EmbeddingBag(B, D, mode="sum"); torch.nn.init.normal_(s.e.weight, std=.1)
        s.g = torch.nn.Parameter(torch.tensor(idf, dtype=torch.float32)); s.t = torch.nn.Parameter(torch.tensor(3.0))
    def forward(s, L):
        x = torch.tensor([i for l in L for i in l]); o = torch.tensor(np.cumsum([0] + [len(l) for l in L[:-1]]))
        return F.normalize(s.e(x, o, per_sample_weights=F.softplus(s.g)[x]), dim=1)
class BM25:
    def __init__(s, docs):
        s.P = defaultdict(list); s.n = [len(d) for d in docs]; s.a = sum(s.n) / len(docs); s.N = len(docs)
        for i, d in enumerate(docs):
            for w, c in Counter(d).items(): s.P[w].append((i, c))
    def score(s, q):
        v = np.zeros(s.N, np.float32)
        for w in set(q):
            p = s.P.get(w)
            if p:
                idf = math.log(1 + (s.N - len(p) + .5) / (len(p) + .5))
                for i, c in p: v[i] += idf * c * 2.2 / (c + 1.2 * (.25 + .75 * s.n[i] / s.a))
        return v
def main():
    a = argparse.ArgumentParser(); a.add_argument("--work", required=True); a.add_argument("--steps", type=int, default=6000); a = a.parse_args()
    W = Path(a.work); R = [json.loads(l) for l in open(W / "passages.jsonl")]; random.seed(47); torch.manual_seed(47); torch.set_num_threads(2)
    ids = list(range(len(R))); random.shuffle(ids); k = len(ids) // 10; held, tr = ids[:k], ids[k:]
    sent = [[x for x in re.split(r"(?<=[.!?;])\s+", r["x"]) if 25 < len(x) < 260] for r in R]
    df = Counter(x for r in R for x in set(feats(r["x"]))); idf = np.array([math.log(1 + len(R) / (1 + df.get(i, 0))) for i in range(B)])
    def pair(i, rng):
        r = R[i]
        if sent[i] and len(sent[i]) > 1 and rng.random() < .6:
            s = rng.choice(sent[i]); q = words(s)
            if len(q) > 5: j = rng.randrange(len(q) - 4); q = q[j:j + rng.randint(3, 8)]
            return " ".join(q), r["x"].replace(s, " ")
        return (r["h"] if rng.random() < .7 else r["t"] + " " + r["h"]), r["x"]
    m = Enc(idf / 3); o = torch.optim.Adam(m.parameters(), 3e-3); rng = random.Random(1)
    for st in range(a.steps):
        for g in o.param_groups: g["lr"] = 3e-3 * .5 * (1 + math.cos(math.pi * st / a.steps))
        b = [pair(i, rng) for i in rng.sample(tr, 256)]
        q, d = m([feats(x) for x, _ in b]), m([feats(y, 160) for _, y in b]); S = q @ d.T * m.t.exp().clamp(max=60)
        # passages sharing a heading are not negatives of one another
        keys = torch.tensor([zlib.crc32(x.encode()) for x, _ in b]); mask = (keys[:, None] == keys[None]) & ~torch.eye(256, dtype=torch.bool)
        S = S.masked_fill(mask, -1e4); y = torch.arange(256); L = (F.cross_entropy(S, y) + F.cross_entropy(S.T, y)) / 2
        o.zero_grad(); L.backward(); o.step()
        if st % 500 == 0: print(st, round(L.item(), 3), flush=True)
    m.eval(); rng = random.Random(9); Q = []
    for i in held:
        if len(sent[i]) > 1:
            s = rng.choice(sent[i]); w = words(s)
            if len(w) >= 4: Q.append((i, " ".join(w[:8]), R[i]["x"].replace(s, " ")))
    HQ = [(i, R[i]["h"]) for i in held if len(words(R[i]["h"])) >= 2]
    def ranks(Q, texts, ws):
        bm = BM25([words(t) for t in texts]); V = torch.cat([m([feats(t, 400) for t in texts[i:i+256]]) for i in range(0, len(texts), 256)]).detach().numpy()
        ok = lambda i, j: i == j or (R[i]["h"] == R[j]["h"] and R[i]["u"] == R[j]["u"]); out = {w: [] for w in ws}
        for q in Q:
            b = bm.score(words(q[1])); d = V @ m([feats(q[1])]).detach().numpy()[0]; b = b / (b.max() + 1e-6)
            for w in ws:
                t = np.argsort(-(b if w == "bm25" else d if w == "encoder" else b + w * d))[:10]
                out[w].append(next((n + 1 for n, j in enumerate(t) if ok(q[0], int(j))), 0))
        return out
    mrr = lambda z: sum(1 / x for x in z if x) / len(z)
    rep = lambda z: {"recall@1": round(sum(x == 1 for x in z)/len(z), 4), "recall@5": round(sum(0 < x <= 5 for x in z)/len(z), 4), "recall@10": round(sum(x > 0 for x in z)/len(z), 4), "mrr@10": round(mrr(z), 4)}
    txt = [r["x"] for r in R]; held_txt = txt[:]
    for i, _, rest in Q: held_txt[i] = rest
    # blend weight chosen on the first half of the held-out queries, reported on the second half only
    WS = [.5, 1, 1.5, 2, 3, 4, 6]; dv = [ranks(Q[::2], held_txt, WS), ranks(HQ[::2], txt, WS)]
    w = max(WS, key=lambda w: mrr(dv[0][w]) + mrr(dv[1][w])); ev = {"dimensions": D, "passages": len(R), "held_out_passages": len(held), "blend_weight": w}
    for tag, q, t in (("sentence_queries", Q[1::2], held_txt), ("heading_queries_body_only", HQ[1::2], txt)):
        z = ranks(q, t, ["bm25", "encoder", w]); ev[tag] = {"queries": len(q), "keyword_bm25": rep(z["bm25"]), "learned_encoder": rep(z["encoder"]), "blend": rep(z[w])}
    print(json.dumps(ev), flush=True); (W / "eval.json").write_text(json.dumps(ev, indent=1))
    E = (m.e.weight * F.softplus(m.g)[:, None]).detach().numpy(); np.save(W / "enc.npy", E)
    V = torch.cat([m([feats(R[j]["h"] + " " + R[j]["x"]) for j in range(i, min(len(R), i + 256))]) for i in range(0, len(R), 256)]).detach().numpy(); np.save(W / "vec.npy", V)
if __name__ == "__main__": main()
