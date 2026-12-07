/**
 * KKP Merkle proofs for the browser (and Node 19+, which has globalThis.crypto.subtle).
 *
 * KKPMerkleProof     KKP-MERKLE-PROOF-1 over the KKP-AUDIT-CERTIFICATE-1 tree:
 *                    SHA-256(`${left}:${right}`) on lowercase hex, an odd node paired with itself.
 *                    Verification binds the path to leafIndex and leafCount, and to the signed
 *                    certificate's entries when one is supplied.
 * KKPMerkle9162      KKP-MERKLE-PROOF-2 (GRID E4): RFC 9162 leaf/node domain separation,
 *                    inclusion and consistency verification.
 */
const KKPMerkleProof = (() => {
  const GENESIS_HASH = "0".repeat(64);
  const encoder = new TextEncoder();
  const subtle = () => (globalThis.window?.crypto || globalThis.crypto).subtle;
  const toHex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  const hashPair = async (l, r) =>
    toHex(await subtle().digest("SHA-256", encoder.encode(`${String(l).toLowerCase()}:${String(r).toLowerCase()}`)));
  const leafOf = (item) => (typeof item === "string" ? item : String(item?.sha256 || GENESIS_HASH)).toLowerCase();

  /** Positions an honest proof for leaf `index` of `count` must carry; `self` marks an odd node paired with itself. */
  function expectedSteps(index, count) {
    const steps = [];
    for (let idx = index, n = count; n > 1; idx = Math.floor(idx / 2), n = Math.ceil(n / 2)) {
      steps.push(idx % 2 ? { position: "left", self: false } : { position: "right", self: idx + 1 >= n });
    }
    return steps;
  }

  async function generateInclusionProof(ledger, targetIndex, auditCert = null) {
    if (!Array.isArray(ledger) || !ledger.length) throw new Error("Ledger must be a non-empty array of receipts or hashes.");
    if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= ledger.length) {
      throw new Error(`Target index ${targetIndex} out of bounds (0..${ledger.length - 1}).`);
    }
    let level = ledger.map(leafOf);
    const leafSha256 = level[targetIndex];
    const path = [];
    for (let idx = targetIndex; level.length > 1; idx = Math.floor(idx / 2)) {
      const sib = idx % 2 ? idx - 1 : idx + 1;
      path.push({ position: idx % 2 ? "left" : "right", hash: sib < level.length ? level[sib] : level[idx] });
      const next = [];
      for (let i = 0; i < level.length; i += 2) next.push(await hashPair(level[i], i + 1 < level.length ? level[i + 1] : level[i]));
      level = next;
    }
    const merkleRoot = level[0];
    const certRoot = auditCert?.payload?.merkleRoot?.toLowerCase() || null;
    if (certRoot && certRoot !== merkleRoot) {
      throw new Error(`Computed root (${merkleRoot.slice(0, 12)}…) does not match certificate root (${certRoot.slice(0, 12)}…).`);
    }
    return {
      schema: "KKP-MERKLE-PROOF-1", hashAlgorithm: "SHA-256", pairRule: "SHA256(left + ':' + right)",
      leafIndex: targetIndex, leafCount: ledger.length, leafSha256, merkleRoot,
      certificateSha256: auditCert?.sha256 || null, path,
    };
  }

  /**
   * @param proofObj  KKP-MERKLE-PROOF-1
   * @param receiptOrHash  optional; a receipt's signature must be verified separately (KKPVerifier) before trusting it
   * @param cert  optional KKP-AUDIT-CERTIFICATE-1 whose signature has been verified; binds count, entry and root
   */
  async function verifyInclusionProof(proofObj, receiptOrHash = null, cert = null) {
    const fail = (reason) => ({ valid: false, reason });
    if (proofObj?.schema !== "KKP-MERKLE-PROOF-1") return fail("Unsupported or missing KKP-MERKLE-PROOF-1 schema.");
    const { leafIndex: idx, leafCount: count } = proofObj;
    if (!Number.isInteger(idx) || !Number.isInteger(count) || idx < 0 || idx >= count) return fail(`leafIndex ${idx} is not inside leafCount ${count}.`);
    const leaf = String(proofObj.leafSha256 || "").toLowerCase();
    if (receiptOrHash && leafOf(receiptOrHash) !== leaf) return fail("Receipt sha256 does not match proof.leafSha256.");
    const steps = expectedSteps(idx, count);
    const path = proofObj.path || [];
    if (path.length !== steps.length) return fail(`A tree of ${count} leaves needs ${steps.length} steps; the proof has ${path.length}.`);
    let cur = leaf;
    for (let i = 0; i < path.length; i++) {
      const sib = String(path[i].hash || "").toLowerCase();
      if (path[i].position !== steps[i].position) return fail(`Step ${i} says ${path[i].position}; leaf ${idx} of ${count} requires ${steps[i].position}.`);
      if (steps[i].self && sib !== cur) return fail(`Step ${i} must pair the node with itself.`);
      cur = steps[i].position === "left" ? await hashPair(sib, cur) : await hashPair(cur, sib);
    }
    if (cur !== String(proofObj.merkleRoot || "").toLowerCase()) return fail("Computed root differs from proof.merkleRoot.");
    if (cert) {
      const p = cert.payload || {};
      const entries = p.entries || [];
      if (entries.length !== count || p.counts?.total !== count) return fail(`Proof claims ${count} leaves; the certificate holds ${entries.length}.`);
      if (String(entries[idx]?.sha256 || "").toLowerCase() !== leaf) return fail(`Certificate entry ${idx} is not the proof leaf.`);
      if (cur !== String(p.merkleRoot || "").toLowerCase()) return fail("Computed root differs from the certificate root.");
    }
    return { valid: true, computedRoot: cur, steps: path.length, reason: cert ? "Bound to the certificate entry, count and root." : "Path verified; leaf count unauthenticated without a certificate." };
  }

  return { generateInclusionProof, verifyInclusionProof, expectedSteps };
})();

const KKPMerkle9162 = (() => {
  const subtle = () => (globalThis.window?.crypto || globalThis.crypto).subtle;
  const H = async (bytes) => new Uint8Array(await subtle().digest("SHA-256", bytes));
  const cat = (...parts) => {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  };
  const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  const unhex = (s) => Uint8Array.from(String(s).match(/../g) || [], (h) => parseInt(h, 16));
  const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const leafHash = (data) => H(cat(Uint8Array.of(0), data));
  const nodeHash = (l, r) => H(cat(Uint8Array.of(1), l, r));

  /** Tree head over leaf data (each a Uint8Array); left-to-right pairing with promotion equals RFC 9162 MTH. */
  async function treeHead(leaves) {
    if (!leaves.length) return H(new Uint8Array());
    let level = await Promise.all(leaves.map(leafHash));
    while (level.length > 1) {
      const next = [];
      for (let i = 0; i + 1 < level.length; i += 2) next.push(await nodeHash(level[i], level[i + 1]));
      if (level.length % 2) next.push(level[level.length - 1]);
      level = next;
    }
    return level[0];
  }

  /** RFC 9162 section 2.1.3.2. */
  async function verifyInclusion(index, size, leaf, path, root) {
    if (!(Number.isInteger(index) && Number.isInteger(size) && index >= 0 && index < size)) return false;
    let fn = index, sn = size - 1, r = leaf;
    for (const p of path) {
      if (sn === 0) return false;
      if (fn & 1 || fn === sn) {
        r = await nodeHash(p, r);
        while (!(fn & 1) && fn) { fn >>>= 1; sn >>>= 1; }
      } else {
        r = await nodeHash(r, p);
      }
      fn >>>= 1; sn >>>= 1;
    }
    return sn === 0 && eq(r, root);
  }

  /** RFC 9162 section 2.1.4.2. */
  async function verifyConsistency(first, second, firstHash, secondHash, path) {
    if (first === second) return path.length === 0 && eq(firstHash, secondHash);
    if (!(first > 0 && first < second) || !path.length) return false;
    path = [...path];
    if ((first & (first - 1)) === 0) path.unshift(firstHash);
    let fn = first - 1, sn = second - 1;
    while (fn & 1) { fn >>>= 1; sn >>>= 1; }
    let fr = path[0], sr = path[0];
    for (const c of path.slice(1)) {
      if (sn === 0) return false;
      if (fn & 1 || fn === sn) {
        fr = await nodeHash(c, fr);
        sr = await nodeHash(c, sr);
        while (!(fn & 1) && fn) { fn >>>= 1; sn >>>= 1; }
      } else {
        sr = await nodeHash(sr, c);
      }
      fn >>>= 1; sn >>>= 1;
    }
    return eq(fr, firstHash) && eq(sr, secondHash) && sn === 0;
  }

  /**
   * Verify a KKP-MERKLE-PROOF-2 from the bytes of the target commitment.json and the anchor commitment.json.
   * The anchor's RFC 3161 token is checked by `kkp_cli.py e4-verify-proof` (openssl); this checks the tree.
   */
  async function verifyE4Proof(proof, commitmentBytes, anchorBytes) {
    const fail = (reason) => ({ valid: false, reason });
    if (proof?.schema !== "KKP-MERKLE-PROOF-2" || proof.scheme !== "RFC9162-SHA256") return fail("Not a KKP-MERKLE-PROOF-2 / RFC9162-SHA256 proof.");
    const digest = await H(commitmentBytes);
    if (hex(digest) !== proof.leaf?.commitment_sha256) return fail("The commitment is not the proof's leaf.");
    const ok = await verifyInclusion(proof.leafIndex, proof.treeSize, await leafHash(digest), (proof.path || []).map(unhex), unhex(proof.root));
    if (!ok) return fail("Inclusion path does not reach the root at that index and size.");
    if (hex(await H(anchorBytes)) !== proof.anchor?.commitment_sha256) return fail("The anchor file is not the proof's anchor.");
    const ledger = JSON.parse(new TextDecoder().decode(anchorBytes)).ledger || {};
    if (ledger.size !== proof.treeSize || ledger.root !== proof.root) return fail("The anchor's ledger does not state this root and size.");
    return { valid: true, reason: `Commitment ${proof.leafIndex + 1} of ${proof.treeSize}, fixed by ${proof.anchor.target} (${proof.anchor.timestamp}); ${proof.path.length} hashes.` };
  }

  return { treeHead, verifyInclusion, verifyConsistency, verifyE4Proof, leafHash, nodeHash, hex, unhex };
})();

if (typeof module !== "undefined") module.exports = { KKPMerkleProof, KKPMerkle9162 };
if (typeof window !== "undefined") Object.assign(window, { KKPMerkleProof, KKPMerkle9162 });
