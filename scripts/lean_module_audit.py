#!/usr/bin/env python3
"""
Compile Lean files and audit the axioms of every theorem they declare.

scripts/axiom_ledger.py reads the `#print axioms` lines a file already
contains, so a file without such lines compiles but is never audited. This
script closes that gap without touching the sources: each file is compiled to
a module, the module is imported into a small audit file, and Lean itself
lists every user-declared theorem in it (anything with a source position)
together with `Lean.collectAxioms` for that theorem. Verdicts reuse
axiom_ledger.classify, so CLEAN / STANDARD / NATIVE / BROKEN mean exactly what
they mean in the existing ledger.

Run it inside the Lake environment that provides Mathlib, for example

    cd formal/e47-concrete
    lake env python3 ../../scripts/lean_module_audit.py --out ../../report.json FILE...

Exit status is 1 if any file fails to compile, is killed, or carries a BROKEN
theorem (sorryAx or a declared axiom), or a NATIVE theorem outside
--allow-native.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from axiom_ledger import check_source, classify  # noqa: E402

AUDIT = """import Lean
import {mod}
open Lean in
#eval show CoreM Unit from do
  let env ← getEnv
  let some idx := env.getModuleIdx? `{mod} | throwError "module not found"
  for n in env.header.moduleData[idx.toNat]!.constNames do
    if let some (.thmInfo _) := env.find? n then
      if (← findDeclarationRanges? n).isSome then
        let axs ← Lean.collectAxioms n
        IO.println s!"AXIOMS {{n}} :: {{axs.toList}}"
"""


def run(cmd: list[str], cwd: Path, extra_path: Path, timeout: int) -> tuple[object, str, float]:
    env = dict(os.environ)
    env["LEAN_PATH"] = os.pathsep.join(filter(None, [str(extra_path), env.get("LEAN_PATH", "")]))
    t = time.time()
    try:
        p = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=timeout)
        return p.returncode, p.stdout + p.stderr, round(time.time() - t, 1)
    except subprocess.TimeoutExpired:
        return "timeout", f"TIMEOUT after {timeout}s", round(time.time() - t, 1)


def audit_file(src: Path, work: Path, timeout: int, allow_native: set[str]) -> dict:
    rec: dict = {"file": str(src), "module": src.stem, "source_problems": check_source(src)}
    work.mkdir(parents=True, exist_ok=True)
    rc, out, secs = run(["lean", f"--root={src.parent}", "-o", str(work / f"{src.stem}.olean"), str(src)],
                        src.parent, work, timeout)
    rec.update(compile_exit=rc, compile_seconds=secs)
    lines = out.splitlines()
    rec["errors"] = [l for l in lines if ": error" in l][:20]
    rec["sorry_warnings"] = [l for l in lines if "declaration uses 'sorry'" in l]
    if rc != 0:
        rec["status"] = "KILLED (memory)" if rc in (137, -9) else ("TIMEOUT" if rc == "timeout" else "DID NOT COMPILE")
        rec["output_tail"] = out[-4000:]
        return rec
    audit = work / f"Audit_{src.stem}.lean"
    audit.write_text(AUDIT.format(mod=src.stem))
    arc, aout, _ = run(["lean", str(audit)], work, work, timeout)
    rec["audit_exit"] = arc
    theorems = []
    for l in aout.splitlines():
        if l.startswith("AXIOMS "):
            name, _, rest = l[len("AXIOMS "):].partition(" :: ")
            inner = rest.strip()[1:-1].strip()
            axioms = [a.strip() for a in inner.split(",")] if inner else []
            theorems.append({"name": name, "axioms": axioms, "verdict": classify(axioms)})
    rec["theorems"] = theorems
    tally = {"CLEAN": 0, "STANDARD": 0, "NATIVE": 0, "BROKEN": 0}
    for t in theorems:
        tally[t["verdict"]] += 1
    rec["tally"] = tally
    native_ok = src.name in allow_native
    if arc != 0:
        rec["status"] = "AUDIT FAILED"
        rec["output_tail"] = aout[-2000:]
    elif tally["BROKEN"] or rec["sorry_warnings"]:
        rec["status"] = "COMPILES, CONTAINS sorry/axiom"
    elif tally["NATIVE"] and not native_ok:
        rec["status"] = "COMPILES, native_decide"
    else:
        rec["status"] = "PASS" + (" (native_decide tracked)" if tally["NATIVE"] else "")
    return rec


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--out", required=True)
    ap.add_argument("--allow-native", action="append", default=[])
    ap.add_argument("--timeout", type=int, default=2700)
    ap.add_argument("--workers", type=int, default=2)
    args = ap.parse_args()
    allow = {Path(a).name for a in args.allow_native}
    root = Path(tempfile.mkdtemp(prefix="lean-module-audit-"))
    srcs = [Path(f).resolve() for f in args.files]
    with ThreadPoolExecutor(max_workers=args.workers) as ex:
        recs = list(ex.map(lambda ip: audit_file(ip[1], root / f"{ip[0]:02d}_{ip[1].stem}", args.timeout, allow),
                           enumerate(srcs)))

    repo = Path(__file__).resolve().parent.parent
    for r in recs:
        try:
            r["file"] = str(Path(r["file"]).relative_to(repo))
        except ValueError:
            pass
    out = Path(args.out)
    out.write_text(json.dumps({"lean": subprocess.run(["lean", "--version"], capture_output=True, text=True).stdout.strip(),
                               "files": recs}, indent=1) + "\n")

    md = ["| File | Status | Theorems | Clean | Standard | Native | Broken | Seconds |", "|---|---|---|---|---|---|---|---|"]
    for r in recs:
        t = r.get("tally", {})
        md.append(f"| `{r['file']}` | {r['status']} | {len(r.get('theorems', []))} | {t.get('CLEAN', '')} | "
                  f"{t.get('STANDARD', '')} | {t.get('NATIVE', '')} | {t.get('BROKEN', '')} | {r['compile_seconds']} |")
    for r in recs:
        if r["status"] != "PASS" and not r["status"].startswith("PASS"):
            md.append(f"\n**{r['file']}** — {r['status']}")
            for e in (r["errors"] or r["sorry_warnings"] or r["source_problems"])[:8]:
                md.append(f"    {e[:300]}")
    text = "\n".join(md) + "\n"
    out.with_suffix(".md").write_text(text)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a") as fh:
            fh.write(text)
    print(text)
    bad = [r for r in recs if not r["status"].startswith("PASS")]
    for r in bad:
        if r.get("output_tail"):
            print(f"----- {r['file']}: compiler output (tail) -----")
            print(r["output_tail"])
    print(f"{len(recs) - len(bad)}/{len(recs)} files PASS")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
