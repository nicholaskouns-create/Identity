#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p receipts
lean --version | tee receipts/lean-version.txt
coqc --version | tee receipts/coq-version.txt
lean DynamicContinuity.lean 2>&1 | tee receipts/lean.log
coqc -q DynamicContinuity.v 2>&1 | tee receipts/coq.log
OPENBLAS_NUM_THREADS=1 python3 validate.py | tee receipts/python.log
cp results.json receipts/results.json
