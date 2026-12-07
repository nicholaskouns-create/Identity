# KKP auditor

`kkp_cli.py` verifies KKP receipts, chained ledgers, audit certificates and Merkle proofs, and audits the GRID E4 campaign end to end. `kkp-merkle-proof.js` is its browser counterpart for proofs; `grid/lab/ledger-verifier.js` is the in-page verifier for receipts and certificates. Tests: `python3 tools/kkp/test_kkp_cli.py`.

## GRID E4 (standard library and openssl only)

```
python3 tools/kkp/kkp_cli.py e4-audit grid/lab/forecast
python3 tools/kkp/kkp_cli.py e4-prove grid/lab/forecast --target 20261204T150000Z --out proof.json
python3 tools/kkp/kkp_cli.py e4-verify-proof proof.json --commitment grid/lab/forecast/receipts/20261204T150000Z/commitment.json --anchor-dir grid/lab/forecast/receipts/ANCHOR
python3 tools/kkp/kkp_cli.py e4-consistency grid/lab/forecast --old EARLIER_ANCHOR --new LATER_ANCHOR
```

`e4-audit` verifies every RFC 3161 token and its window (issued ≤ token ≤ start − 30 min), re-derives every forecast from its frozen CAISO snapshot in exact rational arithmetic and every actual from its observation file, re-derives the scorecard, and checks the complete-history ledger.

Each commitment issued after the 2026-12-07 protocol amendment carries the RFC 9162 tree head over every earlier commitment, and the SHA-256 of `runs.jsonl` as its run found it. Its token therefore fixes the whole prior history. Removing, editing or reordering an earlier commitment, or rewriting the attempt log, fails the audit, and restoring agreement would need tokens dated after the targets. The newest commitment rests on publication until the next run; the GRID E4 audit workflow records it in Sigstore's public log.

The tree code here is written independently of `grid/lab/forecast/e4_ledger.py`, the producer. The two, and the JavaScript verifier, agree on every root, inclusion proof and consistency proof for trees of 0 to 40 leaves.

## Receipts, certificates and proofs (`pip install cryptography`)

```
python3 tools/kkp/kkp_cli.py verify ledger.jsonl
python3 tools/kkp/kkp_cli.py prove ledger.jsonl --index 2 --out proof.json
python3 tools/kkp/kkp_cli.py verify-proof proof.json --receipt receipt.json --cert certificate.json
KKP_SIGNING_KEY_PEM="$(cat key.pem)" python3 tools/kkp/kkp_cli.py certify ledgers/*.jsonl --out cert.json --strict
```

- Key fingerprints are accepted in the three forms in use: SHA-256 of the canonical JWK as embedded (what `grid/receipt-signer.js` writes), of the RFC 7638 members, and of the SPKI DER.
- Payloads are re-serialized by RFC 8785 rules, so the bytes match what the browser signed.
- `verify-proof` verifies the receipt's signature and binds the path to its index and to the certificate's signed entries and count.
- `certify` evaluates chains inside each file, signs in IEEE P1363 form so browsers can verify the certificate, and checks its own output before writing.
