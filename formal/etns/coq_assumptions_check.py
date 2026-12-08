"""Check the `Print Assumptions` output of an ETNS Coq file.

Usage: coqc -q FILE.v > FILE.out && python3 coq_assumptions_check.py FILE.v FILE.out

Every theorem printed must be closed under the global context or rest only on the
Coq standard library's classical-reals axioms. Anything else fails, as does a file
containing Admitted, admit, Axiom or Parameter.
"""
import re
import sys

STDLIB_REALS = {
    "ClassicalDedekindReals.sig_forall_dec",
    "ClassicalDedekindReals.sig_not_dec",
    "FunctionalExtensionality.functional_extensionality_dep",
}

src_path, out_path = sys.argv[1], sys.argv[2]
src = open(src_path, encoding="utf-8").read()
out = open(out_path, encoding="utf-8").read()

problems = [m.group(0) for m in re.finditer(r"\b(Admitted|admit|Axiom|Parameter)\b", src)]
names = re.findall(r"^Print Assumptions (\S+)\.", src, re.M)
blocks = [b for b in re.split(r"(?=^Closed under the global context$|^Axioms:$)", out, flags=re.M)
          if b.strip()]
if len(blocks) != len(names):
    problems.append(f"{len(names)} Print Assumptions but {len(blocks)} outputs")

closed = 0
for name, block in zip(names, blocks):
    if block.startswith("Closed"):
        closed += 1
        print(f"  closed    {name}")
        continue
    axioms = sorted({line.split()[0] for line in block.splitlines()[1:]
                     if line and not line[0].isspace() and not line.startswith(":")})
    extra = [a for a in axioms if a not in STDLIB_REALS]
    print(f"  {'STDLIB  ' if not extra else 'FOREIGN '}  {name}  {', '.join(axioms)}")
    if extra:
        problems.append(f"{name} uses {', '.join(extra)}")

print(f"{src_path}: {len(names)} theorems, {closed} closed, "
      f"{len(names) - closed} on stdlib real-number axioms only")
if problems:
    print("FAIL:", *problems, sep="\n  ")
    sys.exit(1)
print("PASS")
