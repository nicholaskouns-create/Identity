#!/usr/bin/env python3
"""Train CITY VOICE: a small transformer language model, from random weights, on the published corpus.

Needs torch and tokenizers==0.21.4 (1.x has no trainers)."""
import argparse, json, math, random, time, zlib
from pathlib import Path
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from tokenizers import Tokenizer, models, pre_tokenizers, decoders
from tokenizers.trainers import BpeTrainer
V, D, H, L, T = 4096, 192, 6, 5, 160
class Block(nn.Module):
    def __init__(s): super().__init__(); s.n1, s.n2 = nn.LayerNorm(D), nn.LayerNorm(D); s.qkv, s.o = nn.Linear(D, 3*D), nn.Linear(D, D); s.a, s.b = nn.Linear(D, 4*D), nn.Linear(4*D, D)
    def forward(s, x, p):
        B, N, _ = x.shape; q, k, v = [z.view(B, N, H, D//H).transpose(1, 2) for z in s.qkv(s.n1(x)).chunk(3, -1)]
        y = F.scaled_dot_product_attention(q, k, v, is_causal=True, dropout_p=p if s.training else 0).transpose(1, 2).reshape(B, N, D)
        x = x + F.dropout(s.o(y), p, s.training); return x + F.dropout(s.b(F.relu(s.a(s.n2(x)))), p, s.training)
class GPT(nn.Module):
    def __init__(s):
        super().__init__(); s.w, s.p = nn.Embedding(V, D), nn.Embedding(T, D); s.h = nn.ModuleList(Block() for _ in range(L)); s.n = nn.LayerNorm(D)
        for m in s.modules():
            if isinstance(m, (nn.Linear, nn.Embedding)): nn.init.normal_(m.weight, std=.02)
            if isinstance(m, nn.Linear): nn.init.zeros_(m.bias)
    def hid(s, x, p=0.):
        z = F.dropout(s.w(x) + s.p(torch.arange(x.shape[1])), p, s.training)
        for b in s.h: z = b(z, p)
        return s.n(z)
    def forward(s, x, p=0.): return s.hid(x, p) @ s.w.weight.T
def main():
    a = argparse.ArgumentParser(); a.add_argument("--work", required=True); a.add_argument("--minutes", type=float, default=45); a.add_argument("--resume", action="store_true"); a.add_argument("--lr", type=float, default=2e-3); a = a.parse_args()
    W = Path(a.work); R = [json.loads(l) for l in open(W / "passages.jsonl")]; random.seed(47); torch.manual_seed(47); torch.set_num_threads(2)
    # hold out whole documents, so validation text comes from pages the model never saw
    docs = {}
    for r in R: docs.setdefault(r["u"], []).append(r)
    # held-out documents stay held out across rebuilds: the first run's set, plus 1 in 20 of documents added later
    vf = W / "val_urls.json"; old = set(json.loads(vf.read_text())) if vf.exists() else None
    if old is None: U = sorted(docs); random.shuffle(U); old = set(U[:len(U) // 20]); vf.write_text(json.dumps(sorted(old)))
    first = set(json.loads((W / "first_urls.json").read_text())) if (W / "first_urls.json").exists() else set(docs)
    val = sorted(u for u in docs if u in old or (u not in first and zlib.crc32(u.encode()) % 20 == 0)); tr = sorted(set(docs) - set(val)); random.shuffle(tr)
    text = lambda us: ["<|doc|>" + docs[u][0]["t"] + "\n" + "\n".join(r["x"] for r in docs[u]) for u in us]
    resume = a.resume and (W / "tok.json").exists() and (W / "voice.pt").exists()
    if resume: tk = Tokenizer.from_file(str(W / "tok.json"))
    else:
      tk = Tokenizer(models.BPE()); tk.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False); tk.decoder = decoders.ByteLevel()
      tk.train_from_iterator(text(tr), BpeTrainer(vocab_size=V, special_tokens=["<|doc|>"], initial_alphabet=pre_tokenizers.ByteLevel.alphabet())); tk.save(str(W / "tok.json"))
    enc = lambda us: torch.tensor([i for e in tk.encode_batch(text(us)) for i in e.ids]); X, Y = enc(tr), enc(val); m = GPT()
    if resume: m.load_state_dict(torch.load(W / "voice.pt")); print("resumed from the saved checkpoint", flush=True)
    print("tokens", len(X), len(Y), "params", sum(p.numel() for p in m.parameters()), flush=True)
    o = torch.optim.AdamW(m.parameters(), 1e-3, betas=(.9, .98), weight_decay=.05); t0 = time.time(); best = 9e9; st = 0; log = []
    def ev():
        m.eval()
        with torch.no_grad():
            n = (len(Y) - 1) // T; l = [F.cross_entropy(m(Y[i*T:i*T+T][None]).view(-1, V), Y[i*T+1:i*T+T+1]).item() for i in range(min(n, 200))]
        m.train(); return sum(l) / len(l)
    log.append({"step": 0, "val": round(ev(), 4)}); print(log[-1])
    while (fr := (time.time() - t0) / (a.minutes * 60)) < 1:
        for g in o.param_groups: g["lr"] = a.lr * min(1, (st + 1) / 200) * (.05 + .95 * .5 * (1 + math.cos(math.pi * fr)))
        i = torch.randint(len(X) - T - 1, (24,)); x = torch.stack([X[j:j+T] for j in i]); y = torch.stack([X[j+1:j+T+1] for j in i])
        l = F.cross_entropy(m(x, .1).view(-1, V), y.view(-1)); o.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.); o.step(); st += 1
        if st % 400 == 0:
            v = ev(); log.append({"step": st, "train": round(l.item(), 4), "val": round(v, 4), "min": round((time.time()-t0)/60, 1)}); print(log[-1], flush=True)
            if v < best: best = v; torch.save(m.state_dict(), W / "voice.pt")
    v = ev(); log.append({"step": st, "val": round(v, 4)})
    if v < best: best = v; torch.save(m.state_dict(), W / "voice.pt")
    (W / "voice.json").write_text(json.dumps({"params": sum(p.numel() for p in m.parameters()), "train_tokens": len(X), "held_out_tokens": len(Y), "held_out_documents": len(val), "resumed": bool(resume), "minutes": round((time.time() - t0) / 60, 1), "best_val_loss": round(best, 4), "uniform_loss": round(math.log(V), 4), "log": log}, indent=1)); print("done", best)
if __name__ == "__main__": main()
