#!/usr/bin/env python3
"""Build SEE's corpus: published pages and documents -> passages with source links.

Usage: python3 see/tools/build_corpus.py --repos /path/holding/all/clones --work /tmp/see
Reads only files already public in the repositories. Writes passages.jsonl and apps.json.
"""
import argparse, hashlib, json, re, subprocess
from pathlib import Path
from bs4 import BeautifulSoup
BASE = "https://nicholaskouns-create.github.io/"
GH = "https://github.com/nicholaskouns-create/"
# repo -> (folder that is published, public prefix); None = documents only
SITES = {"nicholaskouns-create.github.io": ("", ""), "E47-Kartekeya": ("website", "E47-Kartekeya/"),
 "Kiliani": ("docs", "Kiliani/"), "Identity": ("", "Identity/"), "Radar": ("docs", "Radar/"), "Time": ("", "Time/"),
 "Genesis": None, "auth-kernel": ("", "auth-kernel/"), "tower": ("", "tower/"),
 "spectral-sensorium": ("", "spectral-sensorium/"), "bi-a7-semimetal-proofs": ("app", "bi-a7-semimetal-proofs/"),
 "E47-Electroweak-Identities": None,
 "E47-Foundry-Lifetime-Intersection": None, "kkp-r-skills": None}
SKIP = re.compile(r"(^|/)(\.git|node_modules|vendor|third_party|lib|mathcomp[^/]*|dist|_includes|_layouts|see)(/|$)|(^|/)(LICENSE|CODE_OF_CONDUCT|THIRD_PARTY)", re.I)
WS = re.compile(r"\s+")
def clean(t): return WS.sub(" ", t.replace("\u00ad", "")).strip()
def english(t):
    a = sum(c.isascii() and c.isalpha() or c == " " for c in t)
    return a / max(1, len(t)) > .6
def split(words, size=130, over=20):
    if len(words) <= size + 40: return [words]
    out, i = [], 0
    while i < len(words):
        out.append(words[i:i+size])
        if i + size >= len(words): break
        i += size - over
    return out
def html(p):
    s = BeautifulSoup(p.read_text("utf-8", "ignore"), "lxml")
    title = clean(s.title.get_text()) if s.title else p.parent.name
    d = s.find("meta", attrs={"name": "description"}); desc = clean(d.get("content", "")) if d else ""
    for n in s(["script", "style", "noscript", "svg", "nav", "template", "select", "footer"]): n.decompose()
    secs, head, buf = [], title, []
    for n in (s.body or s).find_all(["h1","h2","h3","h4","p","li","td","th","dd","dt","blockquote","figcaption","pre","summary","label"]):
        if n.name in ("h1","h2","h3","h4"):
            if buf: secs.append((head, buf)); buf = []
            head = clean(n.get_text(" ")) or head
        elif not n.find(["p","li","td","blockquote","pre"]):
            t = clean(n.get_text(" "))
            if t: buf.append(t)
    if buf: secs.append((head, buf))
    return title, desc, [(h, " ".join(b)) for h, b in secs]
def md(p):
    t = p.read_text("utf-8", "ignore")
    t = re.sub(r"^---\n.*?\n---\n", "", t, flags=re.S); t = re.sub(r"```.*?```", " ", t, flags=re.S)
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", t); t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t); t = re.sub(r"<[^>]+>", " ", t)
    secs, head, buf, title = [], None, [], None
    for l in t.splitlines():
        m = re.match(r"#{1,5}\s+(.*)", l)
        if m:
            if buf: secs.append((head, buf)); buf = []
            head = clean(re.sub(r"[*`_]", "", m[1])); title = title or head
        else: buf.append(re.sub(r"[*`|]|^[-=\s]+$", " ", l))
    if buf: secs.append((head, buf))
    title = title or p.stem.replace("_", " ").replace("-", " ")
    return title, "", [(h or title, clean(" ".join(b))) for h, b in secs]
NAMEK = ("name", "title", "label", "place", "heading", "term", "subject", "id")
def dataset(p):
    """Readable text in a published JSON dataset: one passage per record that carries prose."""
    try: d = json.loads(p.read_text("utf-8"))
    except Exception: return None, []
    out = []
    def walk(o, ctx):
        if isinstance(o, dict):
            head = next((clean(o[k]) for k in NAMEK if isinstance(o.get(k), str) and 0 < len(o[k]) < 140), ctx)
            txt = [clean(v) for v in o.values() if isinstance(v, str) and len(v) >= 40 and " " in v and not re.match(r"^(https?:|data:)", v)]
            if txt: out.append((head, " ".join(txt)))
            for v in o.values():
                if isinstance(v, (dict, list)): walk(v, head)
        elif isinstance(o, list):
            for v in o: walk(v, ctx)
    walk(d, p.stem.replace("-", " ").replace("_", " "))
    return p.stem.replace("-", " ").replace("_", " "), out
ROWSETS = {"talmud": "Jerusalem Talmud, English of H. W. Guggenheimer", "etcsl": "Sumerian literature, English of the Oxford editors (ETCSL)", "step": "STEP Bible lexicons (CC BY 4.0, STEPBible.org)", "bdb": "Brown, Driver and Briggs, Hebrew lexicon (text public domain)"}
def rowsets(root):
    """The Bibliotheca's ancient texts: rows of [reference, title, original, english, link, note]. English only, grouped by work."""
    import gzip
    out = []
    for p in sorted((root / "docs/assets/texts").glob("*.json.gz")):
        k = p.name.split("-")[0]
        if k not in ROWSETS: continue
        rows = json.load(gzip.open(p)); cur = None
        for ref, title, orig, eng, link, note in rows:
            text = clean(eng if k in ("talmud", "etcsl", "step") else orig)
            if len(text) < 20: continue
            key = title if k in ("talmud", "etcsl") else k + ref[:3]
            if not cur or cur["key"] != key or len(cur["words"]) > 150:
                if cur: out.append(cur)
                url, name = BASE + "Kiliani/bibliotheca.html#ancient-texts", (title if k == "etcsl" else ROWSETS[k])
                m = re.match(r"(https://www\.sefaria\.org/Jerusalem_Talmud_[^.]+)\.(\d+)\.", str(link)) if k == "talmud" else None
                if m: url, name = m[1] + "." + m[2], re.sub(r"\s+\d+:\d+:\d+$", "", title) + " " + m[2]   # one source per chapter
                cur = {"key": key, "k": k, "t": name[:140], "h": ref[:140], "u": url, "words": []}
            cur["words"] += ((title + ": ") if k in ("step", "bdb") else "").split() + text.split()
        if cur: out.append(cur)
    return [{"u": c["u"], "t": c["t"], "h": c["h"], "x": " ".join(c["words"])[:4000], "r": "Kiliani", "p": 3} for c in out]
def main():
    a = argparse.ArgumentParser(); a.add_argument("--repos", required=True); a.add_argument("--work", required=True); a = a.parse_args()
    W = Path(a.work); W.mkdir(parents=True, exist_ok=True); seen, rows, apps = set(), [], []
    for repo, site in SITES.items():
        root = Path(a.repos) / repo
        if not root.is_dir(): continue
        for p in sorted(root.rglob("*")):
            rel = p.relative_to(root).as_posix()
            if p.suffix == ".json" and site is not None and (not site[0] or rel.startswith(site[0] + "/")) and not SKIP.search(rel) and "assets/share" not in rel and p.stat().st_size < 20e6:
                sub = rel[len(site[0]) + 1:] if site[0] else rel
                title, secs = dataset(p)
                if secs: title = (title + " · dataset")[:140]; url = BASE + site[1] + sub
                if "/geographia/places-" in url: url, title = BASE + "Kiliani/geographia/", "Geographia Sacra · places"
                for h, t in secs:
                    for w in split(t.split()):
                        x = " ".join(w)
                        if len(x) < 60 or not english(x): continue
                        k = hashlib.sha1(re.sub(r"\W+", "", x.lower()).encode()).hexdigest()
                        if k in seen: continue
                        seen.add(k); rows.append({"u": url, "t": title, "h": (h or title)[:140], "x": x, "r": repo, "p": 2})
                continue
            if p.suffix not in (".html", ".md") or SKIP.search(rel) or not p.is_file() or p.stat().st_size > 3e6: continue
            page = p.suffix == ".html"
            if page:
                if site is None or (site[0] and not rel.startswith(site[0] + "/")): continue
                sub = rel[len(site[0]) + 1:] if site[0] else rel
                url = BASE + site[1] + re.sub(r"(^|/)index\.html$", r"\1", sub)
                title, desc, secs = html(p)
            else:
                url = GH + repo + "/blob/main/" + rel.replace(" ", "%20"); title, desc, secs = md(p)
            if page and len(title) > 2 and "http-equiv=\"refresh\"" not in p.read_text("utf-8", "ignore")[:4000]:
                apps.append({"url": url, "title": title[:140], "desc": desc[:300], "repo": repo})
            if desc: secs.insert(0, (title, desc))
            for h, t in secs:
                for w in split(t.split()):
                    s = " ".join(w)
                    if len(s) < 60 or len(s) > 4000 or not english(s): continue
                    k = hashlib.sha1(re.sub(r"\W+", "", s.lower()).encode()).hexdigest()
                    if k in seen: continue
                    seen.add(k); rows.append({"u": url, "t": title[:140], "h": h[:140], "x": s, "r": repo, "p": int(page)})
    if (Path(a.repos) / "Kiliani").is_dir():
        for r in rowsets(Path(a.repos) / "Kiliani"):
            k = hashlib.sha1(re.sub(r"\W+", "", r["x"].lower()).encode()).hexdigest()
            if k not in seen and len(r["x"]) >= 60: seen.add(k); rows.append(r)
    (W / "passages.jsonl").write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows))
    (W / "apps.json").write_text(json.dumps(apps, ensure_ascii=False, indent=1))
    from collections import Counter
    print(len(rows), "passages", sum(len(r["x"]) for r in rows), "chars", len(apps), "pages", Counter(r["r"] for r in rows))
if __name__ == "__main__": main()
