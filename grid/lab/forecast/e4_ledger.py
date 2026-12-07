"""GRID E4 complete-history ledger.

Each new commitment carries a `ledger` block: the RFC 9162 Merkle tree head over
the SHA-256 of every commitment.json issued before it (issuance order, every
attempt included, timestamped or not), the SHA-256 of the immediately previous
commitment, and the SHA-256 and byte length of runs.jsonl as the run found it.
The RFC 3161 token requested over the commitment therefore timestamps the whole
prior history, not one forecast. Removing, editing or reordering any earlier
commitment, or rewriting the attempt log, changes a root that a DigiCert token
already covers; restoring agreement would need new tokens, which would be dated
after the targets they claim to precede.

Standard library only, like campaign.py. The independent auditor is
tools/kkp/kkp_cli.py (e4-audit), which shares no code with this module.
"""
import hashlib
import json
from datetime import datetime
from pathlib import Path

SCHEME = "RFC9162-SHA256"


def _sha(b):
    return hashlib.sha256(b).digest()


def tree_head(leaves):
    """RFC 9162 section 2.1.1 Merkle Tree Hash over a list of leaf byte strings."""
    if not leaves:
        return _sha(b"")
    level = [_sha(b"\x00" + x) for x in leaves]
    # Iterative form of the recursive split at the largest power of two below n:
    # pairing left to right and promoting an unpaired last node gives the same root.
    while len(level) > 1:
        nxt = [_sha(b"\x01" + level[i] + level[i + 1]) for i in range(0, len(level) - 1, 2)]
        if len(level) % 2:
            nxt.append(level[-1])
        level = nxt
    return level[0]


def commitments(receipts_dir):
    """Every commitment.json under receipts/, in issuance order: (name, issued, digest)."""
    rows = []
    for p in Path(receipts_dir).glob("*/commitment.json"):
        raw = p.read_bytes()
        issued = datetime.fromisoformat(json.loads(raw)["issued"])
        rows.append((issued, p.parent.name, _sha(raw)))
    rows.sort()
    return [(name, issued, digest) for issued, name, digest in rows]


def block(receipts_dir, runs_bytes):
    """The ledger block for the next commitment, computed before its directory exists."""
    prior = commitments(receipts_dir)
    digests = [d for _, _, d in prior]
    return {
        "scheme": SCHEME,
        "size": len(digests),
        "root": tree_head(digests).hex(),
        "prev_sha256": digests[-1].hex() if digests else None,
        "runs_bytes": len(runs_bytes),
        "runs_sha256": _sha(runs_bytes).hex(),
    }
