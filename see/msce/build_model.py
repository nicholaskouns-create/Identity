"""Builds model.json and targem.cjs for the Mnemosyne Semantic Continuity Engine from Kiliani's own Targem files.
Usage: python3 build_model.py KILIANI_DIR   (writes next to this script; model.json is large, so it is not committed)"""
import sys,json,gzip,pathlib,shutil
K=pathlib.Path(sys.argv[1])/"docs";here=pathlib.Path(__file__).parent
M={lang:json.load(gzip.open(K/f))["phrases"] for lang,f in [("arc","data/talmud/targem.json.gz"),("sux","data/tongues/sux.json.gz"),("akk","data/tongues/akk.json.gz"),("syc","data/tongues/syc.json.gz")]}
json.dump(M,open(here/"model.json","w"),ensure_ascii=False);shutil.copy(K/"assets/targem.js",here/"targem.cjs")
