"""Unit tests for tools/kkp/kkp_cli.py and grid/lab/forecast/e4_ledger.py.

  python3 tools/kkp/test_kkp_cli.py        (needs: python3 -m pip install cryptography)
"""
import argparse
import base64
import contextlib
import hashlib
import importlib.util
import io
import json
import tempfile
import unittest
from datetime import date, datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


k = load("kkp_cli", ROOT / "tools" / "kkp" / "kkp_cli.py")
producer = load("e4_ledger", ROOT / "grid" / "lab" / "forecast" / "e4_ledger.py")
LA = ZoneInfo("America/Los_Angeles")


def quiet(fn, *args):
    with contextlib.redirect_stdout(io.StringIO()) as out:
        code = fn(*args)
    return code, out.getvalue()


def signer_receipts(n, tamper=None):
    """Receipts in grid/receipt-signer.js's exact form: canonical payload, P1363 signature, full-JWK fingerprint."""
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric import ec, utils
    key = ec.generate_private_key(ec.SECP256R1())
    nums = key.public_key().public_numbers()
    jwk = {"crv": "P-256", "ext": True, "key_ops": ["verify"], "kty": "EC",
           "x": k.b64url(nums.x.to_bytes(32, "big")), "y": k.b64url(nums.y.to_bytes(32, "big"))}
    prev, out = k.GENESIS_HASH, []
    for i in range(n):
        payload = {"instrument": "grid-lab", "created": f"2026-12-07T20:0{i}:00.000Z", "source": "https://example.test/grid/lab/",
                   "prevSha256": prev, "data": {"system": "IEEE 14-bus", "residualMW": 0.000001 * (i + 1), "angle": 1e-7}}
        data = k.canonical(payload).encode()
        r, s = utils.decode_dss_signature(key.sign(data, ec.ECDSA(hashes.SHA256())))
        out.append({"schema": "KKP-SIGNED-RECEIPT-1", "algorithm": "ECDSA-P256-SHA256", "payload": payload,
                    "sha256": hashlib.sha256(data).hexdigest(), "publicKey": jwk,
                    "keyFingerprint": hashlib.sha256(k.canonical(jwk).encode()).hexdigest(),
                    "signature": base64.b64encode(r.to_bytes(32, "big") + s.to_bytes(32, "big")).decode()})
        prev = out[-1]["sha256"]
    if tamper is not None:
        out[tamper]["payload"]["data"]["system"] = "edited"
    return out, key


class Serialization(unittest.TestCase):
    def test_numbers_follow_ecmascript(self):
        cases = {0.000001: "0.000001", 1e-7: "1e-7", 1e21: "1e+21", 1e20: "100000000000000000000",
                 123456789012345680000.0: "123456789012345680000", 0.1: "0.1", -0.0000123: "-0.0000123",
                 5e-324: "5e-324", 1.7976931348623157e308: "1.7976931348623157e+308", 2**53: "9007199254740992",
                 1.5: "1.5", -0.0: "0", 100.0: "100", 1e16: "10000000000000000", 0.0001: "0.0001", 12345.678: "12345.678"}
        for value, text in cases.items():
            self.assertEqual(k.js_number(value), text, value)

    def test_keys_sort_by_utf16_and_strings_match_json_stringify(self):
        self.assertEqual(k.canonical({"é": 1, "z": 2, "a": 3, "10": 4, "9": 5}), '{"10":4,"9":5,"a":3,"z":2,"é":1}')
        self.assertEqual(k.canonical([" ", "\x00", '"']), '[" ","\\u0000","\\""]')
        self.assertEqual(k.js_json({"b": [1, {}], "a": []}, indent=2), '{\n  "b": [\n    1,\n    {}\n  ],\n  "a": []\n}')


class Trees(unittest.TestCase):
    leaves = [hashlib.sha256(f"commitment {i}".encode()).digest() for i in range(33)]

    def test_producer_and_auditor_agree_and_proofs_verify(self):
        t = k.Tree(self.leaves)
        for n in range(len(self.leaves) + 1):
            root = t.mth(0, n)
            self.assertEqual(producer.tree_head(self.leaves[:n]), root, n)
            for m in range(n):
                path = t.path(m, 0, n)
                self.assertTrue(k.verify_inclusion(m, n, k.leaf_hash(self.leaves[m]), path, root))
                if n > 1:
                    self.assertFalse(k.verify_inclusion((m + 1) % n, n, k.leaf_hash(self.leaves[m]), path, root))
            for m in range(1, n + 1):
                path = t.subproof(m, 0, n, True)
                self.assertTrue(k.verify_consistency(m, n, t.mth(0, m), root, path))
                if path:
                    self.assertFalse(k.verify_consistency(m, n, t.mth(0, m), root, path[:-1]))

    def test_certificate_tree_proofs_are_bound(self):
        leaves = [hashlib.sha256(bytes([i])).hexdigest() for i in range(5)]
        path, root = k.v1_path(leaves, 2)
        with tempfile.TemporaryDirectory() as d:
            good = {"schema": "KKP-MERKLE-PROOF-1", "leafIndex": 2, "leafCount": 5, "leafSha256": leaves[2], "merkleRoot": root, "path": path}
            for name, proof, expect in (("good", good, 0), ("moved", {**good, "leafIndex": 4}, 1), ("short", {**good, "leafCount": 4}, 1)):
                p = Path(d) / f"{name}.json"
                p.write_text(json.dumps(proof))
                code, _ = quiet(k.cmd_verify_proof, argparse.Namespace(proof=str(p), receipt=None, cert=None))
                self.assertEqual(code, expect, name)


class ReceiptsAndCertificates(unittest.TestCase):
    def test_signer_form_chains_and_alternative_encodings(self):
        from cryptography.hazmat.primitives.asymmetric import utils
        receipts, _ = signer_receipts(4)
        results = k.audit_records(receipts)
        self.assertTrue(all(r["valid"] for r in results))
        self.assertEqual([r["chain_state"] for r in results], ["GENESIS", "LINKED", "LINKED", "LINKED"])
        self.assertEqual(results[0]["fp_form"], "canonical JWK as embedded")
        der = dict(receipts[1])
        raw = base64.b64decode(der["signature"])
        der["signature"] = base64.urlsafe_b64encode(utils.encode_dss_signature(int.from_bytes(raw[:32], "big"), int.from_bytes(raw[32:], "big"))).decode().rstrip("=")
        self.assertTrue(k.verify_envelope(der)["crypto_valid"])
        swapped = [receipts[0], receipts[2], receipts[1], receipts[3]]
        self.assertIn("BROKEN", [r["chain_state"] for r in k.audit_records(swapped)])

    def test_certify_round_trip_and_strict_refusal(self):
        receipts, _ = signer_receipts(3)
        bad, _ = signer_receipts(3, tamper=1)
        with tempfile.TemporaryDirectory() as d:
            good_file, bad_file = Path(d) / "ledger.jsonl", Path(d) / "bad.jsonl"
            good_file.write_text("".join(json.dumps(r) + "\n" for r in receipts))
            bad_file.write_text("".join(json.dumps(r) + "\n" for r in bad))
            cert = Path(d) / "cert.json"
            ns = argparse.Namespace(files=[str(good_file)], out=str(cert), tag="t", source="s", strict=True, key=None, ephemeral=True)
            self.assertEqual(quiet(k.cmd_certify, ns)[0], 0)
            self.assertEqual(quiet(k.cmd_verify, argparse.Namespace(file=str(cert)))[0], 0)
            leaves = Path(d) / "leaves.json"
            leaves.write_text(json.dumps([{"sha256": r["sha256"]} for r in receipts]))
            proof = Path(d) / "p.json"
            quiet(k.cmd_prove, argparse.Namespace(ledger=str(leaves), index=1, out=str(proof)))
            rec = Path(d) / "r.json"
            rec.write_text(json.dumps(receipts[1]))
            self.assertEqual(quiet(k.cmd_verify_proof, argparse.Namespace(proof=str(proof), receipt=str(rec), cert=str(cert)))[0], 0)
            refused = Path(d) / "refused.json"
            ns = argparse.Namespace(files=[str(bad_file)], out=str(refused), tag=None, source=None, strict=True, key=None, ephemeral=True)
            self.assertEqual(quiet(k.cmd_certify, ns)[0], 1)
            self.assertFalse(refused.exists())


class E4(unittest.TestCase):
    def test_caiso_rows_dst_and_closing_midnight(self):
        clock = [f"{h:02d}:{m:02d}" for h in range(0, 2) for m in range(0, 60, 5)] + [f"01:{m:02d}" for m in range(0, 60, 5)] + \
                [f"{h:02d}:{m:02d}" for h in range(2, 24) for m in range(0, 60, 5)] + ["00:00"]
        csv_text = "Time,Day ahead forecast,Hour ahead forecast,Current demand,Demand response\n" + \
                   "".join(f"{t},1,1,{20000 + n},\n" for n, t in enumerate(clock))
        rows = k.caiso_rows(csv_text.encode(), date(2026, 11, 1))
        local = sorted(t.astimezone(LA) for t in rows)
        self.assertFalse([t for t in local if t.date() == date(2026, 11, 1) and t.hour == 1])
        self.assertEqual(local[-1].date(), date(2026, 11, 2))
        self.assertEqual(local[0].strftime("%H:%M"), "00:00")
        self.assertEqual(rows[local[0].astimezone(timezone.utc)], 20000)

    def test_real_commitments_rederive_and_producer_block_matches_auditor(self):
        base = ROOT / "grid" / "lab" / "forecast"
        entries, broken = k.e4_entries(base)
        if not entries:
            self.skipTest("no E4 commitments in this checkout")
        self.assertFalse(broken)
        for e in entries:
            if (e["dir"] / "input.csv").exists():
                pred, samples, missing, spaced = k.rederive_forecast(e["c"], (e["dir"] / "input.csv").read_bytes(), e["issued"])
                self.assertFalse(missing, e["name"])
                self.assertLess(abs(pred - e["c"]["candidate"]), 1e-6, e["name"])
        block = producer.block(base / "receipts", b"x\n")
        self.assertEqual(block["size"], len(entries))
        self.assertEqual(block["root"], k.Tree([e["digest"] for e in entries]).mth(0, len(entries)).hex())
        self.assertEqual(block["prev_sha256"], entries[-1]["digest"].hex())


if __name__ == "__main__":
    unittest.main(verbosity=1)
