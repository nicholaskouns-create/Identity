#!/usr/bin/env python3
"""
KKP ledger, Merkle proof and GRID E4 auditor.

Receipts and certificates (needs: python3 -m pip install cryptography)
  verify FILE                          KKP-SIGNED-RECEIPT-1, single or prevSha256-chained; KKP-AUDIT-CERTIFICATE-1
  prove LEDGER --index I [--out P]     KKP-MERKLE-PROOF-1 inclusion proof in the certificate tree
  verify-proof PROOF [--receipt R] [--cert C]
  certify FILES... --out C [--tag T] [--source S] [--strict] [--key PEM | --ephemeral]

GRID E4 campaign (standard library and openssl only)
  e4-audit DIR [--ca BUNDLE]           tokens, windows, forecasts and scores re-derived from the raw
                                       CAISO snapshots, scorecard, complete-history ledger
  e4-prove DIR --target NAME [--anchor NAME] [--out P]
  e4-verify-proof PROOF --commitment FILE --anchor-dir DIR [--ca BUNDLE]
  e4-consistency DIR --old NAME --new NAME [--out P]

JSON is re-serialized by RFC 8785 rules (ECMAScript number text, UTF-16 key order), the rules
the browser signer follows, so bytes signed in a browser are rebuilt here exactly. The E4 tree
is RFC 9162, implemented here independently of grid/lab/forecast/e4_ledger.py.
"""

import argparse
import base64
import csv
import hashlib
import io
import json
import math
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, time, timedelta, timezone
from fractions import Fraction
from pathlib import Path

GENESIS_HASH = "0" * 64
UTC = timezone.utc
SUPPORTED = ("KKP-SIGNED-RECEIPT-1", "KKP-AUDIT-CERTIFICATE-1")
DEFAULT_CA = "/etc/ssl/certs/ca-certificates.crt"


# --------------------------------------------------------------- RFC 8785 / ECMAScript JSON
def js_number(x):
    if isinstance(x, bool):
        return "true" if x else "false"
    if isinstance(x, int):
        if abs(x) < 10**21:
            return str(x)
        x = float(x)
    if x != x or x in (float("inf"), float("-inf")):
        return "null"
    if x == 0:
        return "0"
    mant, _, exp = repr(abs(x)).partition("e")
    whole, _, frac = mant.partition(".")
    digits = whole + frac
    point = len(whole) + (int(exp) if exp else 0)
    s = digits.lstrip("0")
    point -= len(digits) - len(s)
    s = s.rstrip("0")
    k, n = len(s), point
    if k <= n <= 21:
        out = s + "0" * (n - k)
    elif 0 < n <= 21:
        out = s[:n] + "." + s[n:]
    elif -6 < n <= 0:
        out = "0." + "0" * -n + s
    else:
        e = n - 1
        out = s[0] + ("." + s[1:] if k > 1 else "") + "e" + ("+" if e >= 0 else "-") + str(abs(e))
    return ("-" if x < 0 else "") + out


def js_string(s):
    out = json.dumps(s, ensure_ascii=False)
    return re.sub("[\ud800-\udfff]", lambda m: "\\u%04x" % ord(m.group()), out)


def js_json(v, sort=False, indent=None, level=0):
    """JSON.stringify(v[, null, indent]); sort=True gives the canonical form the signers use."""
    if v is None:
        return "null"
    if isinstance(v, (bool, int, float)):
        return js_number(v)
    if isinstance(v, str):
        return js_string(v)
    pad, inner = ("\n" + " " * (indent * level), "\n" + " " * (indent * (level + 1))) if indent else ("", "")
    if isinstance(v, list):
        items = [js_json(x, sort, indent, level + 1) for x in v]
        return "[" + inner + ("," + inner).join(items) + pad + "]" if items else "[]"
    keys = sorted(v, key=lambda k: k.encode("utf-16-be")) if sort else list(v)
    sep = ": " if indent else ":"
    items = [js_string(k) + sep + js_json(v[k], sort, indent, level + 1) for k in keys]
    return "{" + inner + ("," + inner).join(items) + pad + "}" if items else "{}"


def canonical(v):
    return js_json(v, sort=True)


def sha256_hex(b):
    return hashlib.sha256(b).hexdigest()


def b64decode_any(s):
    s = str(s).strip()
    pad = "=" * (-len(s) % 4)
    return base64.urlsafe_b64decode(s + pad) if ("-" in s or "_" in s) else base64.b64decode(s + pad)


def b64url(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def load_records(path):
    raw = Path(path).read_text(encoding="utf-8").strip()
    if not raw:
        raise ValueError(f"file is empty: {path}")
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        out = []
        for n, line in enumerate(raw.splitlines(), 1):
            if line.strip():
                try:
                    out.append(json.loads(line))
                except json.JSONDecodeError as exc:
                    raise ValueError(f"malformed JSON on line {n} of {path}: {exc}") from exc
        return out
    if isinstance(parsed, list):
        return parsed
    if isinstance(parsed, dict) and isinstance(parsed.get("receipts"), list):
        return parsed["receipts"]
    return [parsed]


# --------------------------------------------------------------- receipts and certificates
def _crypto():
    try:
        from cryptography.exceptions import InvalidSignature
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import ec, utils
    except ImportError:
        sys.exit("this command needs the cryptography package: python3 -m pip install cryptography")
    return hashes, serialization, ec, utils, InvalidSignature


def verify_envelope(doc, index=0):
    """Digest, key fingerprint and ECDSA P-256 signature of one receipt or certificate."""
    res = dict(index=index, crypto_valid=False, fp_match=False, fp_form=None, sha_match=False,
               sig_valid=False, format=None, reason="", doc=doc if isinstance(doc, dict) else {})
    schema = doc.get("schema") if isinstance(doc, dict) else None
    if schema not in SUPPORTED:
        res["reason"] = f"unsupported schema: {schema!r}"
        return res
    hashes, serialization, ec, utils, InvalidSignature = _crypto()
    try:
        jwk = doc["publicKey"]
        if jwk.get("kty") != "EC" or jwk.get("crv") != "P-256":
            raise ValueError("publicKey is not an EC P-256 JWK")
        pub = ec.EllipticCurvePublicNumbers(int.from_bytes(b64decode_any(jwk["x"]), "big"),
                                            int.from_bytes(b64decode_any(jwk["y"]), "big"),
                                            ec.SECP256R1()).public_key()
        spki = pub.public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
        forms = {
            # grid/receipt-signer.js hashes the whole exported JWK (crv, ext, key_ops, kty, x, y)
            "canonical JWK as embedded": sha256_hex(canonical(jwk).encode()),
            "RFC 7638 members": sha256_hex(canonical({k: jwk[k] for k in ("crv", "kty", "x", "y")}).encode()),
            "SPKI DER": sha256_hex(spki),
        }
        stated = str(doc.get("keyFingerprint", "")).lower()
        res["fp_form"] = next((f for f, h in forms.items() if h == stated), None)
        res["fp_match"] = res["fp_form"] is not None
        payload = doc["payload"]
        want = str(doc.get("sha256", "")).lower()
        for fmt, text in (("canonical", canonical(payload)), ("compact", js_json(payload)),
                          ("pretty2", js_json(payload, indent=2))):
            data = text.encode("utf-8")
            if sha256_hex(data) == want:
                res["sha_match"], res["format"] = True, fmt
                break
        else:
            res["reason"] = "payload SHA-256 mismatch"
            return res
        sig = b64decode_any(doc["signature"])
        if len(sig) == 64:   # IEEE P1363 r||s, what WebCrypto produces
            der = utils.encode_dss_signature(int.from_bytes(sig[:32], "big"), int.from_bytes(sig[32:], "big"))
        else:
            utils.decode_dss_signature(sig)   # accept DER too; raises if it is neither
            der = sig
        try:
            pub.verify(der, data, ec.ECDSA(hashes.SHA256()))
            res["sig_valid"] = True
        except InvalidSignature:
            pass
        res["crypto_valid"] = res["fp_match"] and res["sig_valid"]
        if not res["crypto_valid"]:
            res["reason"] = "; ".join(m for m, bad in (("key fingerprint matches no accepted form", not res["fp_match"]),
                                                     ("ECDSA signature invalid", not res["sig_valid"])) if bad)
    except Exception as exc:
        res["reason"] = f"{type(exc).__name__}: {exc}"
    return res


def chain_link(prev_doc, doc, first):
    prev = (doc.get("payload") or {}).get("prevSha256") if isinstance(doc, dict) else None
    if prev is None:
        return "UNCHAINED", True, "standalone (no prevSha256)"
    prev = str(prev).lower()
    if first:
        if prev == GENESIS_HASH:
            return "GENESIS", True, "genesis (64 zeros)"
        if re.fullmatch(r"[0-9a-f]{64}", prev):
            return "ANCHORED", True, f"anchored to {prev[:12]}..."
        return "BROKEN", False, "malformed prevSha256 on first record"
    expected = str((prev_doc or {}).get("sha256", "")).lower()
    if prev == expected:
        return "LINKED", True, f"linked to previous ({prev[:12]}...)"
    return "BROKEN", False, f"broken link: expected {expected[:12]}..., got {prev[:12]}..."


def audit_records(records):
    out = []
    for i, rec in enumerate(records):
        r = verify_envelope(rec, i)
        r["chain_state"], r["chain_valid"], r["chain_note"] = chain_link(records[i - 1] if i else None, rec, i == 0)
        r["valid"] = r["crypto_valid"] and r["chain_valid"]
        out.append(r)
    return out


# Certificate tree (KKP-AUDIT-CERTIFICATE-1): SHA-256 over "left:right" lowercase hex, odd node paired with itself.
def v1_pair(left, right):
    return sha256_hex(f"{left.lower()}:{right.lower()}".encode())


def v1_root(leaves):
    level = [str(h).lower() for h in leaves]
    if not level:
        return GENESIS_HASH
    while len(level) > 1:
        level = [v1_pair(level[i], level[i + 1] if i + 1 < len(level) else level[i]) for i in range(0, len(level), 2)]
    return level[0]


def v1_positions(index, count):
    """The (position, sibling-is-self) sequence an honest proof for leaf `index` of `count` must have."""
    steps, idx, n = [], index, count
    while n > 1:
        steps.append(("left", False) if idx % 2 else ("right", idx + 1 >= n))
        idx, n = idx // 2, (n + 1) // 2
    return steps


def v1_path(leaves, index):
    level, idx, path = [str(h).lower() for h in leaves], index, []
    while len(level) > 1:
        sib = idx - 1 if idx % 2 else idx + 1
        path.append({"position": "left" if idx % 2 else "right", "hash": level[sib] if sib < len(level) else level[idx]})
        level = [v1_pair(level[i], level[i + 1] if i + 1 < len(level) else level[i]) for i in range(0, len(level), 2)]
        idx //= 2
    return path, level[0]


def print_results(results, label=""):
    ok = True
    for r in results:
        doc = r["doc"]
        ok &= r["valid"]
        notes = " | ".join(x for x in (r["reason"], r["chain_note"]) if x)
        fp = f" | key form: {r['fp_form']}" if r["fp_form"] else ""
        print(f"[{'PASS' if r['valid'] else 'FAIL'}] {label}#{r['index'] + 1:03d} | {doc.get('schema')} | "
              f"{r['chain_state']:<9} | sha256={str(doc.get('sha256', ''))[:12]}... | {notes}{fp}")
    return ok


def check_certificate_body(doc):
    """A certificate's own claims: entry digests fold to its merkleRoot, and the verdict it attests."""
    p = doc.get("payload", {})
    entries = p.get("entries") or []
    root = v1_root([e.get("sha256") or GENESIS_HASH for e in entries])
    ok_root = root == str(p.get("merkleRoot", "")).lower()
    ok_count = (p.get("counts") or {}).get("total") == len(entries)
    print(f"  [{'OK' if ok_root else 'FAIL'}] merkleRoot re-derived from {len(entries)} entries: {root}")
    if not ok_count:
        print(f"  [FAIL] counts.total {(p.get('counts') or {}).get('total')} != {len(entries)} entries")
    verdict = p.get("verdict")
    print(f"  [{'OK' if verdict == 'PASS' else 'FAIL'}] attested verdict: {verdict}")
    return ok_root and ok_count and verdict == "PASS"


def cmd_verify(args):
    records = load_records(args.file)
    results = audit_records(records)
    ok = print_results(results)
    for r in results:
        if r["doc"].get("schema") == "KKP-AUDIT-CERTIFICATE-1" and r["crypto_valid"]:
            ok &= check_certificate_body(r["doc"])
    if len(records) > 1:
        print(f"\nCertificate-tree root ({len(records)} records): {v1_root([r.get('sha256') or GENESIS_HASH for r in records])}")
    return 0 if ok else 1


def cmd_prove(args):
    records = load_records(args.ledger)
    if not 0 <= args.index < len(records):
        print(f"error: index {args.index} out of range 0..{len(records) - 1}", file=sys.stderr)
        return 1
    leaves = [str(r.get("sha256") or GENESIS_HASH).lower() for r in records]
    path, root = v1_path(leaves, args.index)
    proof = {"schema": "KKP-MERKLE-PROOF-1", "hashAlgorithm": "SHA-256", "pairRule": "SHA256(left + ':' + right)",
             "leafIndex": args.index, "leafCount": len(leaves), "leafSha256": leaves[args.index],
             "merkleRoot": root, "certificateSha256": None, "path": path}
    text = json.dumps(proof, indent=2)
    if args.out:
        Path(args.out).write_text(text + "\n", encoding="utf-8")
        print(f"wrote KKP-MERKLE-PROOF-1 for leaf {args.index} to {args.out}")
    else:
        print(text)
    return 0


def cmd_verify_proof(args):
    proof = json.loads(Path(args.proof).read_text(encoding="utf-8"))
    if proof.get("schema") == "KKP-MERKLE-PROOF-2":
        print("FAIL: KKP-MERKLE-PROOF-2 is an E4 proof; use e4-verify-proof")
        return 1
    if proof.get("schema") != "KKP-MERKLE-PROOF-1":
        print("FAIL: unsupported proof schema")
        return 1
    idx, count = proof.get("leafIndex"), proof.get("leafCount")
    leaf, path = str(proof.get("leafSha256", "")).lower(), proof.get("path") or []
    if not (isinstance(idx, int) and isinstance(count, int) and 0 <= idx < count):
        print(f"FAIL: leafIndex {idx} is not inside leafCount {count}")
        return 1
    expected = v1_positions(idx, count)
    if len(path) != len(expected):
        print(f"FAIL: a tree of {count} leaves needs {len(expected)} steps, the proof has {len(path)}")
        return 1
    cur = leaf
    for n, (step, (pos, is_self)) in enumerate(zip(path, expected)):
        sib = str(step.get("hash", "")).lower()
        if step.get("position") != pos:
            print(f"FAIL: step {n} says {step.get('position')}, leaf {idx} of {count} requires {pos}")
            return 1
        if is_self and sib != cur:
            print(f"FAIL: step {n} must pair the node with itself")
            return 1
        cur = v1_pair(sib, cur) if pos == "left" else v1_pair(cur, sib)
    if cur != str(proof.get("merkleRoot", "")).lower():
        print(f"FAIL: path folds to {cur}, proof states {proof.get('merkleRoot')}")
        return 1
    if args.receipt:
        r = verify_envelope(load_records(args.receipt)[0])
        if not r["crypto_valid"]:
            print(f"FAIL: receipt does not verify ({r['reason']})")
            return 1
        if str(r["doc"].get("sha256", "")).lower() != leaf:
            print("FAIL: receipt sha256 differs from the proof leaf")
            return 1
    if args.cert:
        cert = load_records(args.cert)[0]
        c = verify_envelope(cert)
        if not c["crypto_valid"]:
            print(f"FAIL: certificate does not verify ({c['reason']})")
            return 1
        p = cert.get("payload", {})
        entries = p.get("entries") or []
        if v1_root([e.get("sha256") or GENESIS_HASH for e in entries]) != str(p.get("merkleRoot", "")).lower():
            print("FAIL: the certificate's own entries do not fold to its merkleRoot")
            return 1
        if (p.get("counts") or {}).get("total") != count or len(entries) != count:
            print(f"FAIL: proof claims {count} leaves, the signed certificate holds {len(entries)}")
            return 1
        if str(entries[idx].get("sha256", "")).lower() != leaf:
            print(f"FAIL: signed entry {idx} is {entries[idx].get('sha256')}, not the proof leaf")
            return 1
        if cur != str(p.get("merkleRoot", "")).lower():
            print("FAIL: root differs from the signed certificate root")
            return 1
        print(f"PASS: leaf {idx} of {count} is entry {idx} of the signed certificate (root {cur})"
              + ("; receipt signature verified" if args.receipt else ""))
        return 0
    print(f"PASS: leaf {idx} of {count} folds to {cur}"
          + ("; receipt signature verified" if args.receipt else "; leaf count unauthenticated without --cert"))
    return 0


def load_signing_key(args):
    hashes, serialization, ec, utils, _ = _crypto()
    if args.ephemeral:
        return ec.generate_private_key(ec.SECP256R1())
    pem = Path(args.key).read_bytes() if args.key else os.environ.get("KKP_SIGNING_KEY_PEM", "").encode()
    if not pem.strip():
        sys.exit("certify: no signing key. Pass --key FILE, set KKP_SIGNING_KEY_PEM, or --ephemeral for a throwaway test key")
    key = serialization.load_pem_private_key(pem, password=None)
    if not isinstance(key, ec.EllipticCurvePrivateKey) or key.curve.name != "secp256r1":
        sys.exit("certify: the key must be an EC P-256 private key")
    return key


def cmd_certify(args):
    hashes, serialization, ec, utils, _ = _crypto()
    results, files = [], []
    for f in args.files:
        records = load_records(f)
        files.append({"path": str(f), "sha256": sha256_hex(Path(f).read_bytes()), "records": len(records)})
        for r in audit_records(records):   # chains are evaluated inside each file, never across files
            r["file"] = str(f)
            results.append(r)
    failed = [r for r in results if not r["valid"]]
    if args.strict and failed:
        for r in failed:
            print(f"[FAIL] {r['file']} #{r['index'] + 1}: {' | '.join(x for x in (r['reason'], r['chain_note']) if x)}")
        print(f"certify --strict: {len(failed)} of {len(results)} records failed; no certificate written")
        return 1
    leaves = [str(r["doc"].get("sha256") or GENESIS_HASH).lower() for r in results]
    payload = {
        "certificateType": "KKP-LEDGER-AUDIT",
        "auditedAt": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "auditorSource": args.source or "",
        "tag": args.tag or "",
        "verdict": "FAIL" if failed else "PASS",
        "chainMode": "CHAINED" if any(r["chain_state"] != "UNCHAINED" for r in results) else "UNCHAINED",
        "counts": {"total": len(results), "passed": len(results) - len(failed), "failed": len(failed),
                   "brokenLinks": sum(not r["chain_valid"] for r in results)},
        "merkleRoot": v1_root(leaves),
        "headSha256": leaves[0] if leaves else None,
        "tailSha256": leaves[-1] if leaves else None,
        "files": files,
        "entries": [{
            "file": r["file"], "index": r["index"], "valid": r["valid"], "chainState": r["chain_state"],
            "created": (r["doc"].get("payload") or {}).get("created"),
            "instrument": (r["doc"].get("payload") or {}).get("instrument"),
            "system": ((r["doc"].get("payload") or {}).get("data") or {}).get("system") if isinstance((r["doc"].get("payload") or {}).get("data"), dict) else None,
            "sha256": r["doc"].get("sha256"), "prevSha256": (r["doc"].get("payload") or {}).get("prevSha256"),
            "keyFingerprint": r["doc"].get("keyFingerprint"),
            "checks": {"keyFingerprintMatch": r["fp_match"], "sha256Match": r["sha_match"],
                       "signatureValid": r["sig_valid"], "chainValid": r["chain_valid"]},
            "notes": " | ".join(x for x in (r["reason"], r["chain_note"]) if x),
        } for r in results],
    }
    key = load_signing_key(args)
    pub = key.public_key()
    nums = pub.public_numbers()
    jwk = {"crv": "P-256", "kty": "EC", "x": b64url(nums.x.to_bytes(32, "big")), "y": b64url(nums.y.to_bytes(32, "big"))}
    spki = pub.public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
    data = canonical(payload).encode("utf-8")
    r_, s_ = utils.decode_dss_signature(key.sign(data, ec.ECDSA(hashes.SHA256())))
    cert = {"schema": "KKP-AUDIT-CERTIFICATE-1", "algorithm": "ECDSA-P256-SHA256", "payload": json.loads(canonical(payload)),
            "sha256": sha256_hex(data), "publicKey": jwk, "keyFingerprint": sha256_hex(spki),
            "signature": base64.b64encode(r_.to_bytes(32, "big") + s_.to_bytes(32, "big")).decode()}
    check = verify_envelope(cert)
    if not check["crypto_valid"]:
        print(f"certify: self-check failed ({check['reason']}); nothing written")
        return 1
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(cert, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {args.out}: {payload['verdict']} over {len(results)} records from {len(files)} file(s); "
          f"root {payload['merkleRoot'][:16]}...; signer {cert['keyFingerprint'][:16]}..." + (" (ephemeral key)" if args.ephemeral else ""))
    return 0 if payload["verdict"] == "PASS" or not args.strict else 1


# --------------------------------------------------------------- RFC 9162 Merkle tree
def _H(b):
    return hashlib.sha256(b).digest()


def leaf_hash(data):
    return _H(b"\x00" + data)


def node_hash(left, right):
    return _H(b"\x01" + left + right)


def _split(n):
    k = 1
    while k << 1 < n:
        k <<= 1
    return k


class Tree:
    """Recursive MTH over a fixed leaf list (RFC 9162 section 2.1.1), memoised by range."""

    def __init__(self, leaves):
        self.D, self.memo = leaves, {}

    def mth(self, lo, hi):
        key = (lo, hi)
        if key not in self.memo:
            n = hi - lo
            if n == 0:
                self.memo[key] = _H(b"")
            elif n == 1:
                self.memo[key] = leaf_hash(self.D[lo])
            else:
                k = _split(n)
                self.memo[key] = node_hash(self.mth(lo, lo + k), self.mth(lo + k, hi))
        return self.memo[key]

    def path(self, m, lo, hi):   # PATH(m, D[lo:hi]), section 2.1.3.1
        n = hi - lo
        if n <= 1:
            return []
        k = _split(n)
        if m < k:
            return self.path(m, lo, lo + k) + [self.mth(lo + k, hi)]
        return self.path(m - k, lo + k, hi) + [self.mth(lo, lo + k)]

    def subproof(self, m, lo, hi, b):   # SUBPROOF(m, D[lo:hi], b), section 2.1.4.1
        n = hi - lo
        if m == n:
            return [] if b else [self.mth(lo, hi)]
        k = _split(n)
        if m <= k:
            return self.subproof(m, lo, lo + k, b) + [self.mth(lo + k, hi)]
        return self.subproof(m - k, lo + k, hi, False) + [self.mth(lo, lo + k)]


def verify_inclusion(index, size, leaf, path, root):
    """RFC 9162 section 2.1.3.2; `leaf` is the leaf hash HASH(0x00 || data)."""
    if not 0 <= index < size:
        return False
    fn, sn, r = index, size - 1, leaf
    for p in path:
        if sn == 0:
            return False
        if fn & 1 or fn == sn:
            r = node_hash(p, r)
            while not fn & 1 and fn:
                fn, sn = fn >> 1, sn >> 1
        else:
            r = node_hash(r, p)
        fn, sn = fn >> 1, sn >> 1
    return sn == 0 and r == root


def verify_consistency(first, second, first_hash, second_hash, path):
    """RFC 9162 section 2.1.4.2."""
    if first == second:
        return not path and first_hash == second_hash
    if not 0 < first < second or not path:
        return False
    path = list(path)
    if first & (first - 1) == 0:
        path.insert(0, first_hash)
    fn, sn = first - 1, second - 1
    while fn & 1:
        fn, sn = fn >> 1, sn >> 1
    fr = sr = path[0]
    for c in path[1:]:
        if sn == 0:
            return False
        if fn & 1 or fn == sn:
            fr, sr = node_hash(c, fr), node_hash(c, sr)
            while not fn & 1 and fn:
                fn, sn = fn >> 1, sn >> 1
        else:
            sr = node_hash(sr, c)
        fn, sn = fn >> 1, sn >> 1
    return fr == first_hash and sr == second_hash and sn == 0


# --------------------------------------------------------------- GRID E4 campaign
def _la():
    from zoneinfo import ZoneInfo
    return ZoneInfo("America/Los_Angeles")


def _need_openssl(ca):
    if not shutil.which("openssl"):
        sys.exit("the E4 commands need the openssl command line tool")
    if not Path(ca).is_file():
        sys.exit(f"CA bundle not found: {ca}")


def caiso_rows(raw, day):
    """CAISO Outlook demand CSV -> {UTC instant: MW}. DST-ambiguous and nonexistent local times are
    skipped. Only a backwards jump of more than twelve hours (the closing 00:00 row) starts the next
    day, so the repeated hour on the autumn DST day stays on its own date."""
    la, rows, last, shift = _la(), {}, None, 0
    for row in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
        m = re.fullmatch(r"(\d{1,2}):(\d{2})", (row.get("Time") or "").strip())
        if not m or int(m[1]) > 23 or int(m[2]) > 59:
            continue
        minutes = int(m[1]) * 60 + int(m[2])
        if last is not None and last - minutes > 720:
            shift += 1
        last = minutes
        naive = datetime.combine(day + timedelta(days=shift), time(int(m[1]), int(m[2])))
        a, b = naive.replace(tzinfo=la, fold=0), naive.replace(tzinfo=la, fold=1)
        value = (row.get("Current demand") or "").replace(",", "").strip()
        if a.utcoffset() != b.utcoffset() or not value:
            continue
        try:
            v = float(value)
        except ValueError:
            continue
        if math.isfinite(v) and v > 0:
            rows[a.astimezone(UTC)] = v
    return rows


def ts_time(data_path, tsr_path, ca):
    """Verify an RFC 3161 token over a file with openssl; return (time, error)."""
    if not Path(tsr_path).is_file():
        return None, "no token file"
    try:
        run = subprocess.run(["openssl", "ts", "-verify", "-data", str(data_path), "-in", str(tsr_path), "-CAfile", ca],
                             capture_output=True, text=True, timeout=60)
        if run.returncode or "Verification: OK" not in run.stdout:
            return None, ((run.stdout + run.stderr).strip().splitlines() or ["openssl ts -verify failed"])[-1]
        text = subprocess.run(["openssl", "ts", "-reply", "-in", str(tsr_path), "-text"],
                              capture_output=True, text=True, timeout=60).stdout
    except (OSError, subprocess.TimeoutExpired) as exc:
        return None, f"openssl: {exc}"
    m = re.search(r"^Time stamp: (\w{3})\s+(\d+) (\d\d):(\d\d):(\d\d)(?:\.\d+)? (\d{4}) GMT", text, re.M)
    if not m:
        return None, "token has no readable genTime"
    stamp = datetime.strptime(f"{m[1]} {m[2]} {m[3]}:{m[4]}:{m[5]} {m[6]}", "%b %d %H:%M:%S %Y").replace(tzinfo=UTC)
    return stamp, None


def e4_entries(base):
    """Readable commitments in issuance order, and the ones that cannot be read."""
    out, broken = [], []
    for p in sorted((Path(base) / "receipts").glob("*/commitment.json")):
        try:
            raw = p.read_bytes()
            c = json.loads(raw)
            if not isinstance(c, dict):
                raise ValueError("not a JSON object")
            issued = datetime.fromisoformat(c["issued"])
            if issued.tzinfo is None:
                raise ValueError("issued carries no UTC offset")
            out.append({"name": p.parent.name, "dir": p.parent, "raw": raw, "c": c, "issued": issued, "digest": _H(raw)})
        except Exception as exc:
            broken.append((p.parent.name, f"{type(exc).__name__}: {exc}"))
    out.sort(key=lambda e: (e["issued"], e["name"]))
    return out, broken


def rederive_forecast(c, raw, issued):
    """temporal-linear-v1 from the frozen snapshot, in exact rational arithmetic."""
    samples = [(datetime.fromisoformat(t), v) for t, v in c["samples"]]
    if len(samples) < 2:
        raise ValueError("fewer than two samples")
    day, missing = issued.astimezone(_la()).date(), None
    for d in (day, day - timedelta(days=1)):   # a run that starts just before local midnight reads the earlier day
        snap = caiso_rows(raw, d)
        miss = [t.isoformat() for t, v in samples if snap.get(t) != v]
        if missing is None or len(miss) < len(missing):
            missing = miss
        if not miss:
            break
    t0 = samples[0][0]
    xs = [Fraction(int((t - t0).total_seconds()), 300) for t, _ in samples]
    ys = [Fraction(v) for _, v in samples]
    xb, yb = sum(xs) / len(xs), sum(ys) / len(ys)
    slope = sum((x - xb) * (y - yb) for x, y in zip(xs, ys)) / sum((x - xb) ** 2 for x in xs)
    target = Fraction(int((datetime.fromisoformat(c["end"]) - t0).total_seconds()), 300)
    spaced = all(b[0] - a[0] == timedelta(minutes=5) for a, b in zip(samples, samples[1:]))
    return float(yb + slope * (target - xb)), samples, missing, spaced


def e4_metrics(rows, key):
    e = [x[key] - x["actual"] for x in rows]
    sign = lambda v: (v > 0) - (v < 0)
    n = len(rows)
    return {"mae": sum(map(abs, e)) / n, "rmse": math.sqrt(sum(v * v for v in e) / n),
            "directional_accuracy": sum(sign(x[key] - x["baseline"]) == sign(x["actual"] - x["baseline"]) for x in rows) / n,
            "tolerance_hit_rate": sum(abs(v) <= 250 for v in e) / n}


def _check_commitment(i, e, entries, tree, runs_raw, ca, fail, notes, scored):
    """All checks for one commitment; returns the token time if the token is valid and prospective."""
    c, d = e["c"], e["dir"]
    start = datetime.fromisoformat(c["start"])
    if e["name"] != start.astimezone(UTC).strftime("%Y%m%dT%H%M%SZ"):
        fail("directory name differs from the commitment's target start")
    stamp = None
    if (d / "timestamp.tsr").exists():
        stamp, err = ts_time(d / "commitment.json", d / "timestamp.tsr", ca)
        if err:
            fail(f"token: {err}")
            stamp = None
        elif not e["issued"].replace(microsecond=0) <= stamp <= start - timedelta(minutes=30):
            fail(f"token time {stamp:%Y-%m-%dT%H:%M:%SZ} outside issued..start-30m")
            stamp = None
        else:
            notes.append(f"token {stamp:%m-%d %H:%M:%SZ}")
        if stamp is not None and (d / "verified.json").exists():
            said = json.loads((d / "verified.json").read_text()).get("timestamp")
            if said and datetime.fromisoformat(said) != stamp:
                fail(f"verified.json says {said}, the token says {stamp:%Y-%m-%dT%H:%M:%SZ}")
    elif (d / "verified.json").exists() or (d / "score.json").exists():
        fail("marked verified or scored without a token")
    else:
        notes.append("attempt without token (retained)")
    if (d / "input.csv").exists():
        raw = (d / "input.csv").read_bytes()
        if sha256_hex(raw) != c.get("input_sha256"):
            fail("input.csv hash differs from commitment")
        pred, samples, missing, spaced = rederive_forecast(c, raw, e["issued"])
        if missing:
            fail(f"{len(missing)} samples absent from the frozen snapshot")
        if len(samples) != 12 or not spaced or samples[-1][0] > e["issued"] or e["issued"] - samples[-1][0] > timedelta(minutes=15):
            fail("sample chronology")
        if abs(pred - c["candidate"]) > 1e-6 or samples[-1][1] != c["baseline"]:
            fail(f"forecast re-derives to {pred:.6f}, commitment says {c['candidate']}")
        else:
            notes.append(f"forecast re-derived (|d| {abs(pred - c['candidate']):.0e} MW)")
    elif stamp is not None:
        fail("input.csv missing; the forecast cannot be re-derived")
    if (d / "score.json").exists():
        if (d / "missing.json").exists():
            fail("both score.json and missing.json present")
        s = json.loads((d / "score.json").read_text())
        end = datetime.fromisoformat(c["end"])
        actual = caiso_rows((d / "observation.csv").read_bytes(), end.astimezone(_la()).date()).get(end) \
            if (d / "observation.csv").exists() else None
        if stamp is None:
            fail("scored without a valid prospective token")
        if actual is None or actual != s.get("actual") or s.get("candidate") != c["candidate"] \
                or s.get("baseline") != c["baseline"] or s.get("target") != c["end"]:
            fail(f"score does not re-derive (observation gives {actual}, score.json {s.get('actual')})")
        else:
            notes.append(f"actual {actual:.0f} re-derived")
            scored.append({"actual": actual, "candidate": c["candidate"], "baseline": c["baseline"]})
    led = c.get("ledger")
    if led is None:
        return stamp, False
    if not isinstance(led, dict) or led.get("error") or led.get("scheme") != "RFC9162-SHA256":
        fail(f"ledger block unusable: {led.get('error') if isinstance(led, dict) else led!r}")
    elif led.get("size") != i:
        fail(f"ledger covers {led.get('size')} earlier commitments; {i} precede it now")
    elif led.get("root") != tree.mth(0, i).hex():
        fail("ledger root differs: an earlier commitment was removed, edited or reordered")
    elif led.get("prev_sha256") != (entries[i - 1]["digest"].hex() if i else None):
        fail("prev_sha256 differs from the previous commitment")
    elif not isinstance(led.get("runs_bytes"), int) or led["runs_bytes"] > len(runs_raw) \
            or sha256_hex(runs_raw[:led["runs_bytes"]]) != led.get("runs_sha256"):
        fail("runs.jsonl was rewritten before this commitment (prefix hash differs)")
    else:
        notes.append(f"ledger over #1-#{i} OK")
        return stamp, True
    return stamp, False


def cmd_e4_audit(args):
    _need_openssl(args.ca)
    base = Path(args.dir)
    entries, broken = e4_entries(base)
    tree = Tree([e["digest"] for e in entries])
    runs_path = base / "runs.jsonl"
    runs_raw = runs_path.read_bytes() if runs_path.is_file() else b""
    fails, scored, anchor, ledgered = [], [], None, 0
    print(f"GRID E4 audit · {base} · {len(entries) + len(broken)} commitments")
    for name, err in broken:
        fails.append(f"{name}: commitment.json unreadable ({err})")
        print(f"  ?? {name}  FAIL commitment.json unreadable ({err})")
    for i, e in enumerate(entries):
        notes = []

        def fail(msg, name=e["name"], notes=notes):
            fails.append(f"{name}: {msg}")
            notes.append("FAIL " + msg)

        ledgered += e["c"].get("ledger") is not None
        try:
            stamp, ledger_ok = _check_commitment(i, e, entries, tree, runs_raw, args.ca, fail, notes, scored)
            if ledger_ok and stamp is not None:
                anchor = (i, e["name"], stamp, e["c"]["ledger"]["runs_bytes"])
        except Exception as exc:
            fail(f"could not be checked ({type(exc).__name__}: {exc})")
        print(f"  #{i + 1:02d} {e['name']}  " + " · ".join(notes))

    R = base / "receipts"
    try:
        card = json.loads((base / "scorecard.json").read_text())
        counts = {"verified_scored_cases": len(list(R.glob("*/score.json"))), "verified_e4_receipts": len(list(R.glob("*/verified.json"))),
                  "missing": len(list(R.glob("*/missing.json")))}
        counts["pending"] = sum(not (p.parent / "score.json").exists() and not (p.parent / "missing.json").exists() for p in R.glob("*/verified.json"))
        bad = [k for k, v in counts.items() if card.get(k) != v]
        if scored:
            for key in ("candidate", "baseline"):
                for k, v in e4_metrics(scored, key).items():
                    if not math.isclose(v, card["metrics"][key][k], rel_tol=1e-9, abs_tol=1e-9):
                        bad.append(f"{key}.{k}")
            pmd = sum(abs(x["candidate"] - x["actual"]) - abs(x["baseline"] - x["actual"]) for x in scored) / len(scored)
            if not math.isclose(pmd, card["metrics"]["paired_mae_difference"], rel_tol=1e-9, abs_tol=1e-9):
                bad.append("paired_mae_difference")
    except Exception as exc:
        bad = [f"unreadable ({type(exc).__name__}: {exc})"]
    if bad:
        fails.append("scorecard: " + ", ".join(bad))
    print(f"scorecard: {'re-derived from ' + str(len(scored)) + ' re-derived scores, all fields match' if not bad else 'MISMATCH ' + ', '.join(bad)}")
    if anchor and not broken:
        i, name, stamp, rb = anchor
        tail = len(entries) - i - 1
        print(f"completeness: commitments #1-#{i} and the first {rb} bytes of runs.jsonl are fixed by the token on "
              f"{name} ({stamp:%Y-%m-%dT%H:%M:%SZ}); removing, editing or reordering any of them is detectable."
              + (f" {tail} newer commitment(s) rest on publication until the next ledgered run." if tail else ""))
    elif ledgered:
        print(f"completeness: {ledgered} ledgered commitment(s) present and none is consistent with these files under a valid "
              "token; the history has been altered")
    else:
        print("completeness: no ledgered commitment yet; the set of commitments rests on git history")
    print(f"{'PASS' if not fails else 'FAIL'}: {len(fails)} failure(s)")
    for f in fails:
        print(f"  - {f}")
    return 0 if not fails else 1


def _e4_entries_or_exit(base):
    entries, broken = e4_entries(base)
    if broken:
        sys.exit("unreadable commitments (" + ", ".join(n for n, _ in broken) + "); run e4-audit")
    return entries


def _e4_anchor(entries, name=None, after=-1, ca=DEFAULT_CA):
    """Latest (or named) commitment with a verified token and a valid ledger block covering index `after`."""
    tree = Tree([e["digest"] for e in entries])
    for i in range(len(entries) - 1, -1, -1):
        e = entries[i]
        led = e["c"].get("ledger") if isinstance(e["c"].get("ledger"), dict) else {}
        if name and e["name"] != name:
            continue
        if led.get("size") != i or led.get("root") != tree.mth(0, i).hex() or i <= after:
            if name:
                sys.exit(f"{name} is not a usable anchor (ledger missing, stale, or does not cover the target)")
            continue
        stamp, err = ts_time(e["dir"] / "commitment.json", e["dir"] / "timestamp.tsr", ca)
        if not err and not e["issued"].replace(microsecond=0) <= stamp <= datetime.fromisoformat(e["c"]["start"]) - timedelta(minutes=30):
            err = "token outside its commitment window"
        if err:
            if name:
                sys.exit(f"{name}: token does not verify ({err})")
            continue
        return i, e, stamp, tree
    sys.exit("no timestamped ledgered commitment covers that target yet")


def cmd_e4_prove(args):
    _need_openssl(args.ca)
    entries = _e4_entries_or_exit(args.dir)
    idx = next((i for i, e in enumerate(entries) if e["name"] == args.target), None)
    if idx is None:
        sys.exit(f"no commitment named {args.target}")
    a, anchor, stamp, tree = _e4_anchor(entries, args.anchor, after=idx, ca=args.ca)
    proof = {"schema": "KKP-MERKLE-PROOF-2", "scheme": "RFC9162-SHA256",
             "leaf": {"target": args.target, "commitment_sha256": entries[idx]["digest"].hex()},
             "leafIndex": idx, "treeSize": a, "path": [h.hex() for h in tree.path(idx, 0, a)],
             "root": tree.mth(0, a).hex(),
             "anchor": {"target": anchor["name"], "commitment_sha256": anchor["digest"].hex(),
                        "timestamp": stamp.isoformat().replace("+00:00", "Z")}}
    text = json.dumps(proof, indent=2)
    if args.out:
        Path(args.out).write_text(text + "\n")
        print(f"wrote {args.out}: {args.target} is commitment {idx + 1} of {a}; {len(proof['path'])} hashes; "
              f"anchored by {anchor['name']} at {proof['anchor']['timestamp']}")
    else:
        print(text)
    return 0


def cmd_e4_verify_proof(args):
    _need_openssl(args.ca)
    try:
        proof = json.loads(Path(args.proof).read_text())
        if proof.get("schema") != "KKP-MERKLE-PROOF-2" or proof.get("scheme") != "RFC9162-SHA256":
            print("FAIL: not a KKP-MERKLE-PROOF-2 / RFC9162-SHA256 proof")
            return 1
        raw = Path(args.commitment).read_bytes()
        if _H(raw).hex() != proof["leaf"]["commitment_sha256"]:
            print("FAIL: the commitment file is not the proof's leaf")
            return 1
        root = bytes.fromhex(proof["root"])
        if not verify_inclusion(proof["leafIndex"], proof["treeSize"], leaf_hash(_H(raw)),
                                [bytes.fromhex(h) for h in proof["path"]], root):
            print("FAIL: inclusion path does not reach the root at that index and size")
            return 1
        adir = Path(args.anchor_dir)
        araw = (adir / "commitment.json").read_bytes()
        if _H(araw).hex() != proof["anchor"]["commitment_sha256"]:
            print("FAIL: the anchor directory does not hold the proof's anchor commitment")
            return 1
        c = json.loads(araw)
        led = c.get("ledger") if isinstance(c.get("ledger"), dict) else {}
        if led.get("size") != proof["treeSize"] or led.get("root") != proof["root"]:
            print("FAIL: the anchor commitment's ledger does not state this root and size")
            return 1
        stamp, err = ts_time(adir / "commitment.json", adir / "timestamp.tsr", args.ca)
        if err:
            print(f"FAIL: anchor token: {err}")
            return 1
        if not datetime.fromisoformat(c["issued"]).replace(microsecond=0) <= stamp <= datetime.fromisoformat(c["start"]) - timedelta(minutes=30):
            print("FAIL: anchor token outside its commitment window")
            return 1
        own = Path(args.commitment).parent / "timestamp.tsr"
        own_note = ""
        if own.exists():
            t, e = ts_time(Path(args.commitment), own, args.ca)
            own_note = f"; its own token {t:%Y-%m-%dT%H:%M:%SZ}" if t else f"; its own token FAILS ({e})"
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(f"FAIL: could not read the proof or its files ({type(exc).__name__}: {exc})")
        return 1
    print(f"PASS: {proof['leaf']['target']} is commitment {proof['leafIndex'] + 1} of the {proof['treeSize']} fixed by "
          f"{proof['anchor']['target']}'s RFC 3161 token at {stamp:%Y-%m-%dT%H:%M:%SZ} ({len(proof['path'])} hashes){own_note}")
    return 0


def cmd_e4_consistency(args):
    _need_openssl(args.ca)
    entries = _e4_entries_or_exit(args.dir)
    i_old, old, t_old, tree = _e4_anchor(entries, args.old, ca=args.ca)
    i_new, new, t_new, _ = _e4_anchor(entries, args.new, ca=args.ca)
    if i_old > i_new:
        sys.exit("--old must be issued before --new")
    path = tree.subproof(i_old, 0, i_new, True) if i_old else []
    ok = i_old == 0 or verify_consistency(i_old, i_new, tree.mth(0, i_old), tree.mth(0, i_new), path)
    proof = {"schema": "KKP-CONSISTENCY-PROOF-1", "scheme": "RFC9162-SHA256",
             "old": {"target": old["name"], "size": i_old, "root": tree.mth(0, i_old).hex(), "timestamp": t_old.isoformat()},
             "new": {"target": new["name"], "size": i_new, "root": tree.mth(0, i_new).hex(), "timestamp": t_new.isoformat()},
             "path": [h.hex() for h in path]}
    if args.out:
        Path(args.out).write_text(json.dumps(proof, indent=2) + "\n")
    print(f"{'PASS' if ok else 'FAIL'}: the {i_new} commitments fixed at {t_new:%Y-%m-%dT%H:%M:%SZ} extend the {i_old} fixed at "
          f"{t_old:%Y-%m-%dT%H:%M:%SZ} without change ({len(path)} hashes)")
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser(description="KKP ledger, Merkle proof and GRID E4 auditor")
    sub = ap.add_subparsers(dest="command", required=True)
    p = sub.add_parser("verify", help="verify receipts, chained ledgers or audit certificates")
    p.add_argument("file")
    p.set_defaults(func=cmd_verify)
    p = sub.add_parser("prove", help="KKP-MERKLE-PROOF-1 inclusion proof")
    p.add_argument("ledger")
    p.add_argument("--index", type=int, required=True)
    p.add_argument("--out")
    p.set_defaults(func=cmd_prove)
    p = sub.add_parser("verify-proof", help="verify a KKP-MERKLE-PROOF-1")
    p.add_argument("proof")
    p.add_argument("--receipt")
    p.add_argument("--cert")
    p.set_defaults(func=cmd_verify_proof)
    p = sub.add_parser("certify", help="sign a KKP-AUDIT-CERTIFICATE-1 over receipt files")
    p.add_argument("files", nargs="+")
    p.add_argument("--out", required=True)
    p.add_argument("--tag")
    p.add_argument("--source")
    p.add_argument("--strict", action="store_true", help="write nothing if any record fails")
    p.add_argument("--key", help="PEM EC P-256 private key file (default: env KKP_SIGNING_KEY_PEM)")
    p.add_argument("--ephemeral", action="store_true", help="throwaway key, for tests only")
    p.set_defaults(func=cmd_certify)
    for name, fn, helptext in (("e4-audit", cmd_e4_audit, "audit the GRID E4 campaign end to end"),
                               ("e4-prove", cmd_e4_prove, "KKP-MERKLE-PROOF-2 for one E4 commitment"),
                               ("e4-consistency", cmd_e4_consistency, "prove a later E4 tree head extends an earlier one")):
        p = sub.add_parser(name, help=helptext)
        p.add_argument("dir")
        p.add_argument("--ca", default=DEFAULT_CA)
        if name == "e4-prove":
            p.add_argument("--target", required=True)
            p.add_argument("--anchor")
            p.add_argument("--out")
        if name == "e4-consistency":
            p.add_argument("--old", required=True)
            p.add_argument("--new", required=True)
            p.add_argument("--out")
        p.set_defaults(func=fn)
    p = sub.add_parser("e4-verify-proof", help="verify a KKP-MERKLE-PROOF-2")
    p.add_argument("proof")
    p.add_argument("--commitment", required=True)
    p.add_argument("--anchor-dir", required=True)
    p.add_argument("--ca", default=DEFAULT_CA)
    p.set_defaults(func=cmd_e4_verify_proof)
    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
