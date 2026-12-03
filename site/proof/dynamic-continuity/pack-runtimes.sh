#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p runtime-pack
cp DynamicContinuity.lean DynamicContinuity.v validate.py results.json index.html lean.html coq.html serve.py README.md runtime-pack/
cd runtime-pack
npm init -y >/dev/null
npm install --ignore-scripts --save-exact lean4.js@0.0.2 jscoq@0.17.1 fflate@0.8.2
mkdir -p lean-wasm
for f in lean.js lean.wasm lean-lib.tar.gz; do
  curl --fail --location --retry 3 "https://lean4-wasm.timqian.com/v0.0.0/$f" -o "lean-wasm/$f"
done
sha256sum lean-wasm/* > SHA256SUMS
npm ls --all --json > npm-inventory.json
cd ..
tar -czf dynamic-proof-runtimes.tar.gz runtime-pack
sha256sum dynamic-proof-runtimes.tar.gz > dynamic-proof-runtimes.tar.gz.sha256
