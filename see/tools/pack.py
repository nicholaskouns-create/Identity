#!/usr/bin/env python3
"""Pack SEE's corpus, encoder and language model into the compact files the browser loads."""
import argparse, json, re, struct
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np
STOP = set("a an the and or but if to of in on by for at with from is are was were be been being i you he she we they it this that these those my your our their me about what who how why does do did tell show say think know can could should would please not no as have has had".split())
words = lambda t: [w for w in re.findall(r"[^\W_]+", t.lower()) if w not in STOP]
def q8(M):
    s = np.abs(M).max(1) / 127; s[s == 0] = 1e-9; return s.astype("<f4"), np.clip(np.round(M / s[:, None]), -127, 127).astype(np.int8)
def main():
    a = argparse.ArgumentParser(); a.add_argument("--work", required=True); a.add_argument("--out", required=True); a = a.parse_args()
    W, O = Path(a.work), Path(a.out); O.mkdir(parents=True, exist_ok=True)
    R = [json.loads(l) for l in open(W / "passages.jsonl")]; apps = json.loads((W / "apps.json").read_text()); ev = json.loads((W / "eval.json").read_text())
    E, V = np.load(W / "enc.npy"), np.load(W / "vec.npy"); D = E.shape[1]
    PASSIO = ("texts/passio-minor/reading-text-la-en.md", "texts/passio-maior/modern-conflated-recension-la-en.md", "Kiliani/passio-maior.html",
              "passio-minor/collation/vienna-552-transcription.md", "passio-minor/collation/boniface-discovery-and-raising.md", "passio-minor/collation/emmerich-chapter-15.md")
    # Kinds of passage, found by fixed word patterns. A tag says what a passage talks about, not what it means.
    KINDS = [("vow", r"\b(oaths?|vows?|vowed|swear\w*|swore|sworn|nazir\w*|pledge\w*|covenant\w*)\b"),
             ("name", r"\b(names?|named|naming|called|epithet\w*|spelling|signature)\b"),
             ("lineage", r"\b(sons? of|daughters? of|descend\w*|lineage|genealog\w*|ancestors?|heirs?|succession|dynast\w*|seed|generations?|forefathers?|offspring|bloodline)\b"),
             ("death", r"\b(death|died|dies|dead|martyr\w*|tombs?|graves?|buri\w*|bury|relics?|mourn\w*|lament\w*|nether ?world|elegy)\b"),
             ("memory", r"\b(remember\w*|memory|memorial|recall\w*|forget\w*|forgotten|witness\w*|record\w*|preserv\w*|archive\w*)\b"),
             ("law", r"\b(laws?|liable|permitted|forbidden|forbids?|judge\w*|courts?|decree\w*|authorit\w*|obligat\w*|rights?|canon)\b"),
             ("invariance", r"\b(same|unchang\w*|never changes?|invarian\w*|remains?|remained|kept|keeps?|fixed|constant|restor\w*|repeat\w*|repetition|again)\b")]
    KRE = [(n, re.compile(p, re.I)) for n, p in KINDS]
    def kinds(r):
        t = r["x"]; m = 0
        for b, (n, rx) in enumerate(KRE):
            c = len(rx.findall(t))
            if c >= 2 or (c == 1 and len(t) < 400): m |= 1 << b
        return m
    def kind(r):
        if any(x in r["u"] for x in PASSIO): return 5
        if r.get("p") == 3: return 2 if "Jerusalem_Talmud" in r["u"] else 3 if not r["t"].startswith(("STEP", "Brown")) else 4
        return 1 if "/Kiliani" in r["u"] else 0
    U, T, H = {}, {}, {}; ix = lambda d, k: d.setdefault(k, len(d)); P, L, post = [], [], defaultdict(list)
    for i, r in enumerate(R):
        P.append([ix(U, r["u"]), ix(T, r["t"]), ix(H, r["h"])]); w = words(r["h"] + " " + r["x"]); L.append(len(w))
        for k, c in Counter(w).items(): post[k].append((i, min(c, 255)))
    assert len(R) < 65536, "postings store passage numbers as 16-bit integers"
    terms = sorted(post); off, doc, tf = [0], [], []
    for t in terms:
        for i, c in post[t]: doc.append(i); tf.append(c)
        off.append(len(doc))
    (O / "terms.txt").write_text("\n".join(terms)); (O / "postings.bin").write_bytes(np.array(off, "<u4").tobytes() + np.array(doc, "<u2").tobytes() + np.array(tf, np.uint8).tobytes())
    s, e = q8(E); (O / "encoder.bin").write_bytes(s.tobytes() + e.tobytes())
    from importlib.util import spec_from_file_location, module_from_spec
    sp = spec_from_file_location("te", Path(__file__).with_name("train_encoder.py")); te = module_from_spec(sp); sp.loader.exec_module(te)
    def vec(t):
        v = E[te.feats(t)].sum(0); return v / np.linalg.norm(v)
    u8 = lambda M: np.clip(np.round(M * 127), -127, 127).astype(np.int8)
    (O / "vectors.bin").write_bytes(u8(V).tobytes() + u8(np.stack([vec(x["title"] + " " + x["desc"]) for x in apps])).tobytes())
    for n in range(0, len(R), 256): (O / f"text-{n//256}.json").write_text(json.dumps([r["x"] for r in R[n:n+256]], ensure_ascii=False, separators=(",", ":")))
    (O / "meta.json").write_text(json.dumps({"n": len(R), "avg": sum(L)/len(L), "blend": ev["blend_weight"], "len": L, "p": P, "c": [kind(r) for r in R], "k": [kinds(r) for r in R], "kinds": [n for n, _ in KINDS], "u": list(U), "t": list(T), "h": list(H), "apps": [{"u": x["url"], "t": x["title"], "d": x["desc"] if len(x["desc"]) <= 150 else x["desc"][:150].rsplit(" ", 1)[0] + "…"} for x in apps]}, ensure_ascii=False, separators=(",", ":")))
    rep = {"corpus": {"passages": len(R), "encoder_tested_on": ev["passages"], "characters": sum(len(r["x"]) for r in R), "pages": len(apps), "sources": len(U)}, "encoder": ev}
    if (W / "voice.pt").exists() and (W / "voice.json").exists():
        import torch
        S = {k: v.numpy() for k, v in torch.load(W / "voice.pt").items()}; b = bytearray()
        def row(M): s, q = q8(M); b.extend(s.tobytes()); b.extend(q.tobytes()); b.extend(b"\0" * (-len(b) % 4))
        f = lambda v: b.extend(v.astype("<f4").tobytes()); n = 1 + max(int(k.split(".")[1]) for k in S if k.startswith("h."))
        row(S["w.weight"]); row(S["p.weight"])
        for l in range(n):
            g = lambda k: S[f"h.{l}.{k}"]
            for k in ("n1.weight", "n1.bias", "n2.weight", "n2.bias"): f(g(k))
            for k in ("qkv", "o", "a", "b"): row(g(k + ".weight")); f(g(k + ".bias"))
        f(S["n.weight"]); f(S["n.bias"]); (O / "voice.bin").write_bytes(bytes(b))
        tk = json.loads((W / "tok.json").read_text())["model"]; vc = sorted(tk["vocab"], key=tk["vocab"].get)
        (O / "voice.json").write_text(json.dumps({"config": {"V": S["w.weight"].shape[0], "D": S["w.weight"].shape[1], "T": S["p.weight"].shape[0], "L": n, "H": 6}, "vocab": vc, "merges": [m if isinstance(m, str) else " ".join(m) for m in tk["merges"]]}, ensure_ascii=False, separators=(",", ":")))
        rep["voice"] = json.loads((W / "voice.json").read_text())
    (O / "report.json").write_text(json.dumps(rep, indent=1)); print(json.dumps({p.name: p.stat().st_size for p in O.iterdir() if not p.name.startswith("text-")}), len(terms))
if __name__ == "__main__": main()
