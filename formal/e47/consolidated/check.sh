#!/usr/bin/env bash
# Recompile every proof in formal/e47/consolidated/ outside the repository (fail closed).
# Coq: coqc -q (8.20.x).  Lean: Lean 4.35.0; the Mathlib files use the existing
# formal/e47-concrete Lake project (Mathlib v4.35.0, run `lake exe cache get` there first).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../.." && pwd)"
command -v coqc >/dev/null || { echo "ERROR: coqc not installed" >&2; exit 127; }
command -v lake >/dev/null || { echo "ERROR: Lean/lake not installed" >&2; exit 127; }
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
cp -r "$here"/. "$work"/
echo "Coq: $(coqc --version | head -n 1)"
for f in kartekeya/KKPSpectralBridge.v kartekeya/U5Closure.v genesis/M.v time/SpinFlowBridge.v drive/PQC_NTT_SHOE.v; do
  ( cd "$work/$(dirname "$f")" && coqc -q "$(basename "$f")" > /dev/null ) && echo "PASS coq  $f"
done
# Lean 4.35.0 with Mathlib v4.35.0 from a Lake project (default: formal/e47-concrete;
# override with MATHLIB_PROJECT=/path/to/project). Run `lake exe cache get` there first.
proj="${MATHLIB_PROJECT:-$repo/formal/e47-concrete}"
LP="$(cd "$proj" && lake env printenv LEAN_PATH)"
echo "leanprover/lean4:v4.35.0" > "$work/lean-toolchain"
echo "Lean: $(cd "$work" && lean --version)"
# Core-only Lean (no Mathlib). Witness and Certificate are imported by the later files.
kr="$work/kartekeya/kernel-residual"; mkdir -p "$kr/.olean"
for m in Witness Certificate Algebra Bounds; do
  ( cd "$kr" && LEAN_PATH="$LP:$kr/.olean" lean -o "$kr/.olean/$m.olean" "$m.lean" > /dev/null ) && echo "PASS lean kartekeya/kernel-residual/$m.lean"
done
# Mathlib files.
for f in kartekeya/KKPSpectralBridge.lean time/SpinFlowBridge.lean time/E47BlockCasimir.lean drive/omega-a5/A5Contraction.lean; do
  ( cd "$work/$(dirname "$f")" && LEAN_PATH="$LP" lean "$(basename "$f")" > /dev/null ) && echo "PASS lean $f"
done
echo "PASS: all consolidated proofs compiled"
