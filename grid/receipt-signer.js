// KKP local receipts. Signs with an ECDSA P-256 key that never leaves this browser, verifies any
// KKP-SIGNED-RECEIPT-1 or KKP-AUDIT-CERTIFICATE-1, and keeps an optional prevSha256-chained ledger
// per instrument. Integrity and order are proven; signer identity is not.
//
// Each new receipt also carries a second signature, ML-DSA-87 (FIPS 204), over the whole P-256 receipt, so a
// receipt made today still cannot be altered unnoticed if P-256 is ever broken. The field is additive: readers
// that know only P-256 ignore it, and older receipts still verify. The browser cannot hold an ML-DSA key as
// non-extractable, so its seed is kept in IndexedDB, readable by other pages of this site.
//
// mount(el, id, collect[, {ledger}])  wires [data-sign], input[type=file] and [data-status] inside el
// sign(id, data[, {prevSha256}])       -> receipt; verify(receipt) -> key fingerprint, or throws
// signChained(id, data, ledgerName)    -> {receipt, index, persisted, session}
// ledger(name) -> receipts in order;   key(id) -> CryptoKeyPair kept in IndexedDB "kkp-local-receipts"
(() => {
  "use strict";
  if (window.KKPReceipt) return;
  const enc = new TextEncoder();
  const GENESIS = "0".repeat(64);
  const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
  const canon = (v) => v === null || typeof v !== "object" ? JSON.stringify(v)
    : Array.isArray(v) ? "[" + v.map(canon).join(",") + "]"
    : "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
  const subtle = () => {
    if (!globalThis.crypto?.subtle) throw Error("WebCrypto needs an https:// page or localhost");
    return crypto.subtle;
  };
  const sha = async (bytes) => hex(await subtle().digest("SHA-256", bytes));
  const hash = (s) => sha(enc.encode(s));
  const b64 = (b) => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
  const unb64 = (s) => {
    s = String(s).trim().replace(/-/g, "+").replace(/_/g, "/");
    return Uint8Array.from(atob(s + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
  };

  // IEEE P1363 (r||s, what WebCrypto produces and expects) from either P1363 or DER.
  function rawSignature(sig) {
    if (sig.length === 64) return sig;
    let i = 0;
    const byte = () => { if (i >= sig.length) throw Error("Malformed DER signature"); return sig[i++]; };
    const length = () => { let n = byte(); if (n & 0x80) { let k = n & 0x7f; n = 0; while (k--) n = (n << 8) | byte(); } return n; };
    if (byte() !== 0x30) throw Error("Signature is neither IEEE P1363 nor DER");
    if (length() !== sig.length - i) throw Error("Malformed DER signature");
    const out = new Uint8Array(64);
    for (const at of [0, 32]) {
      if (byte() !== 0x02) throw Error("Malformed DER signature");
      const n = length();
      let v = sig.slice(i, i + n); i += n;
      while (v.length > 32 && v[0] === 0) v = v.slice(1);
      if (v.length > 32 || v.length === 0) throw Error("Malformed DER signature");
      out.set(v, at + 32 - v.length);
    }
    if (i !== sig.length) throw Error("Malformed DER signature");
    return out;
  }

  const request = (r) => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const finished = (tx) => new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(true); tx.onerror = () => reject(tx.error); tx.onabort = () => resolve(false);
  });
  function openStore(name, store) {
    return new Promise((resolve, reject) => {
      if (!globalThis.indexedDB) return reject(Error("IndexedDB unavailable"));
      const q = indexedDB.open(name, 1);
      q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains(store)) q.result.createObjectStore(store); };
      q.onerror = () => reject(q.error);
      q.onblocked = () => reject(Error("storage blocked by another tab"));
      q.onsuccess = () => resolve(q.result);
    });
  }

  // Persistent per-instrument key; if this browser cannot keep one, a key for this page session.
  const sessionKeys = new Map();
  async function key(id) {
    let db;
    try {
      db = await openStore("kkp-local-receipts", "keys");
      const found = await request(db.transaction("keys").objectStore("keys").get(id));
      if (found) return found;
      const pair = await subtle().generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]);
      const tx = db.transaction("keys", "readwrite"), store = tx.objectStore("keys");
      const again = await request(store.get(id));   // another tab may have stored one meanwhile
      if (!again) store.add(pair, id);
      if (!await finished(tx)) throw Error("key store write aborted");
      return again || pair;
    } catch {
      if (!sessionKeys.has(id)) {
        sessionKeys.set(id, subtle().generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"])
          .then((pair) => Object.assign(pair, { session: true })));
      }
      return sessionKeys.get(id);
    } finally {
      db?.close();
    }
  }

  // Post-quantum co-signature.
  const here = document.currentScript?.src || "";
  const PQ_CONTEXT = enc.encode("kkp-receipt co-signature v1");
  let pqModule;
  const pqLoad = () => pqModule ||= import(new URL(/\/grid\/receipt-signer\.js/.test(here) ? "../witness/core/mldsa-vendor.js" : "./mldsa-vendor.js", here || location.href).href)
    .catch((e) => { pqModule = undefined; throw e; });
  const pqBody = (b) => { const { postQuantum, ...rest } = b; return enc.encode(canon(rest)); };
  const pqSeeds = new Map();
  async function pqSeed(id) {
    const name = id + ":ml-dsa-87", fresh = () => crypto.getRandomValues(new Uint8Array(32));
    let db;
    try {
      db = await openStore("kkp-local-receipts", "keys");
      const tx = db.transaction("keys", "readwrite"), store = tx.objectStore("keys");
      let seed = await request(store.get(name));
      if (!seed) store.add(seed = fresh(), name);
      if (!await finished(tx)) throw Error("key store write aborted");
      return seed;
    } catch {
      if (!pqSeeds.has(name)) pqSeeds.set(name, fresh());
      return pqSeeds.get(name);
    } finally {
      db?.close();
    }
  }
  async function coSign(id, b) {
    const { ml_dsa87 } = await pqLoad(), { publicKey, secretKey } = ml_dsa87.keygen(await pqSeed(id));
    return { algorithm: "ML-DSA-87", context: "kkp-receipt co-signature v1", publicKey: b64(publicKey),
      signature: b64(ml_dsa87.sign(pqBody(b), secretKey, { context: PQ_CONTEXT })) };
  }
  async function checkCoSignature(b) {
    const q = b.postQuantum;
    if (q === undefined) return false;
    if (q?.algorithm !== "ML-DSA-87") throw Error("Unsupported post-quantum signature");
    const { ml_dsa87 } = await pqLoad().catch(() => { throw Error("The ML-DSA-87 verifier could not be loaded"); });
    let good = false;
    try { good = ml_dsa87.verify(unb64(q.signature), pqBody(b), unb64(q.publicKey), { context: PQ_CONTEXT }); } catch { /* malformed */ }
    if (!good) throw Error("Post-quantum signature mismatch");
    return true;
  }
  const pqNote = (b) => b.postQuantum ? " · ML-DSA-87 post-quantum signature verified" : " · no post-quantum signature";

  async function verify(b) {
    if (!b || typeof b !== "object" || !["KKP-SIGNED-RECEIPT-1", "KKP-AUDIT-CERTIFICATE-1"].includes(b.schema)
        || b.algorithm !== "ECDSA-P256-SHA256") throw Error("Unsupported receipt format");
    const pk = b.publicKey;
    if (!pk || pk.kty !== "EC" || pk.crv !== "P-256" || typeof pk.x !== "string" || typeof pk.y !== "string") {
      throw Error("Public key is not an EC P-256 JWK");
    }
    const k = await subtle().importKey("jwk", { kty: "EC", crv: "P-256", x: pk.x, y: pk.y, ext: true },
      { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]);
    const forms = [await hash(canon(pk)), await hash(canon({ crv: pk.crv, kty: pk.kty, x: pk.x, y: pk.y })),
      await sha(await subtle().exportKey("spki", k))];
    if (!forms.includes(String(b.keyFingerprint).toLowerCase())) throw Error("Key fingerprint mismatch");
    const want = String(b.sha256).toLowerCase();
    let s = canon(b.payload);
    if (await hash(s) !== want) {
      s = JSON.stringify(b.payload);
      if (await hash(s) !== want) throw Error("Digest mismatch");
    }
    if (!await subtle().verify({ name: "ECDSA", hash: "SHA-256" }, k, rawSignature(unb64(b.signature)), enc.encode(s))) {
      throw Error("Signature mismatch");
    }
    await checkCoSignature(b);
    return b.keyFingerprint;
  }

  async function sign(id, data, extra = {}) {
    const k = await key(id);
    const publicKey = await subtle().exportKey("jwk", k.publicKey);
    const payload = { instrument: id, created: new Date().toISOString(), source: location.origin + location.pathname, data };
    if (extra.prevSha256 !== undefined) payload.prevSha256 = extra.prevSha256;
    const s = canon(payload);
    const b = {
      schema: "KKP-SIGNED-RECEIPT-1", algorithm: "ECDSA-P256-SHA256", payload, sha256: await hash(s),
      publicKey, keyFingerprint: await hash(canon(publicKey)),
      signature: b64(await subtle().sign({ name: "ECDSA", hash: "SHA-256" }, k.privateKey, enc.encode(s))),
    };
    try { b.postQuantum = await coSign(id, b); } catch { /* offline or an old browser: the P-256 receipt stands alone */ }
    await verify(b);
    if (k.session) Object.defineProperty(b, "sessionKey", { value: true });
    return b;
  }

  // Chained ledgers live in their own database, so the key store above is never migrated.
  const memoryLedgers = new Map();
  const ledgers = {};
  const range = (name) => IDBKeyRange.bound([name, 0], [name, Infinity]);
  async function readLedger(name) {
    let db;
    try {
      db = await openStore("kkp-receipt-ledgers", "entries");
      return { entries: await request(db.transaction("entries").objectStore("entries").getAll(range(name))), persisted: true };
    } catch {
      return { entries: [...(memoryLedgers.get(name) || [])], persisted: false };
    } finally {
      db?.close();
    }
  }
  async function appendLedger(name, seq, receipt, persisted) {
    if (!persisted) {
      const list = memoryLedgers.get(name) || [];
      if (list.length !== seq) return false;
      memoryLedgers.set(name, [...list, receipt]);
      return true;
    }
    const db = await openStore("kkp-receipt-ledgers", "entries");
    try {
      const tx = db.transaction("entries", "readwrite"), store = tx.objectStore("entries");
      const last = await request(store.openCursor(range(name), "prev"));
      if ((last ? last.key[1] : -1) !== seq - 1) { tx.abort(); await finished(tx); return false; }
      store.add(receipt, [name, seq]);
      return await finished(tx);
    } finally {
      db.close();
    }
  }
  function publish(name, entries) {
    ledgers[name] = entries;
    if (name === "grid-lab") {
      window.gridLabLedger = entries;
      window.latestGridLabReceipt = entries[entries.length - 1] || null;
    }
  }
  async function ledger(name) {
    const { entries } = await readLedger(name);
    publish(name, entries);
    return entries;
  }
  async function signChained(id, data, name) {
    const run = async () => {
      for (let attempt = 0; attempt < 5; attempt++) {
        const { entries, persisted } = await readLedger(name);
        const prev = entries.length ? String(entries[entries.length - 1].sha256).toLowerCase() : GENESIS;
        const receipt = await sign(id, data, { prevSha256: prev });
        if (await appendLedger(name, entries.length, receipt, persisted)) {
          publish(name, [...entries, receipt]);
          window.dispatchEvent(new CustomEvent("kkp:receipt-generated", { detail: receipt }));
          return { receipt, index: entries.length, persisted, session: !!receipt.sessionKey };
        }
      }
      throw Error("the ledger kept changing in another tab; try again");
    };
    return navigator.locks?.request ? navigator.locks.request("kkp-ledger:" + name, run) : run();
  }

  function download(b) {
    const u = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = "kkp-" + String(b.payload?.instrument || "receipt").replace(/[^\w.-]+/g, "-") + "-" + String(b.sha256).slice(0, 12) + ".signed.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 3000);
  }

  function mount(el, id, collect, opts = {}) {
    if (!el || el.dataset.receiptMounted) return;
    el.dataset.receiptMounted = "1";
    const btn = el.querySelector("[data-sign]"), file = el.querySelector("input[type=file]"), out = el.querySelector("[data-status]");
    const say = (t) => { if (out) out.textContent = t; };
    if (opts.ledger) ledger(opts.ledger).catch(() => {});
    if (btn) btn.onclick = async () => {
      btn.disabled = true;
      try {
        const data = await collect();
        if (opts.ledger) {
          const r = await signChained(id, data, opts.ledger);
          download(r.receipt);
          say(`Signed, chained as #${r.index + 1} and verified · ${r.receipt.sha256}` + pqNote(r.receipt)
            + (r.persisted ? "" : " · ledger kept for this tab only") + (r.session ? " · session key (browser storage unavailable)" : ""));
        } else {
          const b = await sign(id, data);
          download(b);
          say("Signed and verified · " + b.sha256 + pqNote(b));
        }
      } catch (e) {
        say("Export failed: " + (e?.message || e));
      } finally {
        btn.disabled = false;
      }
    };
    if (file) file.onchange = async () => {
      try {
        const f = file.files[0];
        if (!f) return;
        if (f.size > 10000000) throw Error("File exceeds 10 MB");
        const b = JSON.parse(await f.text());
        const fp = await verify(b);
        say((b.schema === "KKP-AUDIT-CERTIFICATE-1" ? "Certificate signature verified · auditor key " : "Integrity verified · key ")
          + fp + pqNote(b) + " · signer identity not authenticated");
      } catch (e) {
        say("Verification failed: " + (e?.message || e));
      } finally {
        file.value = "";
      }
    };
  }

  window.KKPReceipt = { mount, sign, verify, download, key, ledger, signChained, ledgers, GENESIS };
})();
