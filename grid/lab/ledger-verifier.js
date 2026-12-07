// GRID laboratory · chained ledger verifier and signed audit certificate exporter.
// Verifies KKP-SIGNED-RECEIPT-1 receipts, prevSha256-chained ledgers and KKP-AUDIT-CERTIFICATE-1
// certificates in this browser; nothing is uploaded. Values read from receipts reach the page only as
// text. A pass proves integrity and order, not who signed. tools/kkp/kkp_cli.py runs the same checks.
(() => {
  "use strict";
  const root = document.getElementById("kkp-verifier");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "1";

  const GENESIS = "0".repeat(64);
  const LIMITS = { bytes: 20e6, records: 20000, files: 50, rows: 5000 };
  const SCHEMAS = ["KKP-SIGNED-RECEIPT-1", "KKP-AUDIT-CERTIFICATE-1"];
  const enc = new TextEncoder();
  const subtle = () => {
    if (!globalThis.crypto?.subtle) throw Error("WebCrypto needs an https:// page or localhost");
    return crypto.subtle;
  };
  const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
  const sha = async (bytes) => hex(await subtle().digest("SHA-256", bytes));
  const hash = (s) => sha(enc.encode(s));
  const canon = (v) => v === null || typeof v !== "object" ? JSON.stringify(v)
    : Array.isArray(v) ? "[" + v.map(canon).join(",") + "]"
    : "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
  const b64 = (b) => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
  const unb64 = (s) => {
    s = String(s).trim().replace(/-/g, "+").replace(/_/g, "/");
    return Uint8Array.from(atob(s + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
  };
  const short = (h) => (h ? String(h).slice(0, 10) + "…" : "—");
  const lower = (v) => String(v ?? "").toLowerCase();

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

  // ------------------------------------------------------------------ verification
  async function verifyEnvelope(doc, index = 0) {
    const r = { index, cryptoValid: false, fpMatch: false, fpForm: null, shaMatch: false, sigValid: false,
      format: null, reason: "", receipt: doc && typeof doc === "object" ? doc : {} };
    try {
      if (!doc || typeof doc !== "object" || !SCHEMAS.includes(doc.schema)) throw Error(`Unsupported schema: ${doc?.schema ?? "missing"}`);
      if (doc.algorithm !== "ECDSA-P256-SHA256") throw Error(`Unsupported algorithm: ${doc.algorithm ?? "missing"}`);
      const pk = doc.publicKey;
      if (!pk || pk.kty !== "EC" || pk.crv !== "P-256" || typeof pk.x !== "string" || typeof pk.y !== "string") {
        throw Error("Public key is not an EC P-256 JWK");
      }
      if (typeof doc.signature !== "string") throw Error("Signature missing");
      const key = await subtle().importKey("jwk", { kty: "EC", crv: "P-256", x: pk.x, y: pk.y, ext: true },
        { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]);
      const forms = [
        ["canonical JWK as embedded", await hash(canon(pk))],   // what grid/receipt-signer.js writes
        ["RFC 7638 members", await hash(canon({ crv: pk.crv, kty: pk.kty, x: pk.x, y: pk.y }))],
        ["SPKI DER", await sha(await subtle().exportKey("spki", key))],
      ];
      r.fpForm = forms.find(([, h]) => h === lower(doc.keyFingerprint))?.[0] ?? null;
      r.fpMatch = !!r.fpForm;
      const want = lower(doc.sha256);
      let bytes = null;
      for (const [fmt, text] of [["canonical", canon(doc.payload)], ["compact", JSON.stringify(doc.payload)],
        ["pretty2", JSON.stringify(doc.payload, null, 2)]]) {
        if (typeof text !== "string") continue;
        const b = enc.encode(text);
        if (await sha(b) === want) { bytes = b; r.format = fmt; break; }
      }
      if (!bytes) throw Error("Payload SHA-256 mismatch");
      r.shaMatch = true;
      r.sigValid = await subtle().verify({ name: "ECDSA", hash: "SHA-256" }, key, rawSignature(unb64(doc.signature)), bytes);
      r.cryptoValid = r.fpMatch && r.sigValid;
      if (!r.cryptoValid) {
        r.reason = [!r.fpMatch && "key fingerprint matches no accepted form", !r.sigValid && "ECDSA signature invalid"]
          .filter(Boolean).join("; ");
      }
    } catch (e) {
      r.reason = e?.message || String(e);
    }
    return r;
  }

  function chainLink(prev, doc, index) {
    const p = doc?.payload?.prevSha256;
    if (p === undefined || p === null) return { chainState: "UNCHAINED", chainValid: true, chainNote: "standalone (no prevSha256)" };
    const ph = lower(p);
    if (index === 0) {
      if (ph === GENESIS) return { chainState: "GENESIS", chainValid: true, chainNote: "genesis (64 zeros)" };
      if (/^[0-9a-f]{64}$/.test(ph)) return { chainState: "ANCHORED", chainValid: true, chainNote: `anchored to ${short(ph)}` };
      return { chainState: "BROKEN", chainValid: false, chainNote: "malformed prevSha256 on the first record" };
    }
    const expected = lower(prev?.sha256);
    if (ph === expected) return { chainState: "LINKED", chainValid: true, chainNote: `linked to #${index} (${short(ph)})` };
    return { chainState: "BROKEN", chainValid: false, chainNote: `broken link: expected ${short(expected)}, got ${short(ph)}` };
  }

  // KKP-AUDIT-CERTIFICATE-1 tree: SHA-256 of "left:right" on lowercase hex, an odd node paired with itself.
  async function merkleRoot(leaves) {
    if (!leaves.length) return GENESIS;
    let level = leaves.map((x) => lower(x || GENESIS));
    while (level.length > 1) {
      const next = [];
      for (let i = 0; i < level.length; i += 2) next.push(await hash(`${level[i]}:${i + 1 < level.length ? level[i + 1] : level[i]}`));
      level = next;
    }
    return level[0];
  }

  async function certificateNotes(doc) {
    const p = doc.payload || {}, entries = Array.isArray(p.entries) ? p.entries : [];
    const notes = [];
    if (await merkleRoot(entries.map((e) => e?.sha256 || GENESIS)) !== lower(p.merkleRoot)) notes.push("entries do not fold to the stated merkleRoot");
    if (p.counts?.total !== entries.length) notes.push(`counts.total ${p.counts?.total} differs from ${entries.length} entries`);
    if (p.verdict !== "PASS") notes.push(`attested verdict ${p.verdict ?? "missing"}`);
    return notes;
  }

  function parse(text) {
    const t = String(text ?? "").replace(/^﻿/, "").trim();
    if (!t) throw Error("Paste or load one or more receipts first.");
    if (t.length > LIMITS.bytes) throw Error(`Input exceeds ${LIMITS.bytes / 1e6} MB.`);
    try {
      const v = JSON.parse(t);
      return Array.isArray(v) ? v : Array.isArray(v?.receipts) ? v.receipts : [v];
    } catch (whole) {
      const lines = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) throw Error(`Not valid JSON: ${whole.message}`);
      return lines.map((l, i) => {
        try { return JSON.parse(l); } catch (e) { throw Error(`Line ${i + 1} is not valid JSON: ${e.message}`); }
      });
    }
  }

  // Receipts loaded as separate files arrive in file-picker order; restore chain order when the links define one.
  function chainOrder(items) {
    if (items.length < 2 || !items.every((x) => x?.schema === "KKP-SIGNED-RECEIPT-1" && x?.payload?.prevSha256 != null)) return null;
    const bySha = new Map(items.map((x) => [lower(x.sha256), x]));
    if (bySha.size !== items.length) return null;
    const heads = items.filter((x) => !bySha.has(lower(x.payload.prevSha256)));
    if (heads.length !== 1) return null;
    const next = new Map(items.map((x) => [lower(x.payload.prevSha256), x]));
    if (next.size !== items.length) return null;
    const out = [heads[0]];
    while (out.length < items.length) {
      const n = next.get(lower(out[out.length - 1].sha256));
      if (!n) return null;
      out.push(n);
    }
    return out;
  }

  async function verifyBatch(input) {
    const items = Array.isArray(input) ? input : parse(input);
    if (!items.length) throw Error("No records found.");
    if (items.length > LIMITS.records) throw Error(`More than ${LIMITS.records} records; split the ledger.`);
    const raw = await Promise.all(items.map((it, i) => verifyEnvelope(it, i)));
    const results = [];
    for (let i = 0; i < raw.length; i++) {
      const r = raw[i], link = chainLink(raw[i - 1]?.receipt, r.receipt, i);
      const certNotes = r.cryptoValid && r.receipt.schema === "KKP-AUDIT-CERTIFICATE-1" ? await certificateNotes(r.receipt) : [];
      results.push({ ...r, ...link, certNotes, valid: r.cryptoValid && link.chainValid && !certNotes.length,
        reason: [r.reason, link.chainValid ? "" : link.chainNote, ...certNotes].filter(Boolean).join(" · ") });
    }
    const seen = new Map(), keys = new Set();
    let keyChanges = 0, duplicates = 0;
    results.forEach((r, i) => {
      const s = lower(r.receipt.sha256), k = lower(r.receipt.keyFingerprint);
      if (s) { if (seen.has(s)) { r.duplicateOf = seen.get(s); duplicates++; } else seen.set(s, i); }
      if (k) keys.add(k);
      if (i && r.chainState === "LINKED" && k !== lower(results[i - 1].receipt.keyFingerprint)) keyChanges++;
    });
    const passed = results.filter((r) => r.valid).length;
    return {
      total: results.length, passed, failed: results.length - passed,
      brokenLinks: results.filter((r) => !r.chainValid).length,
      chainMode: results.some((r) => r.chainState !== "UNCHAINED") ? "CHAINED" : "UNCHAINED",
      signerKeys: keys.size, keyChanges, duplicates, allValid: passed === results.length, results,
    };
  }

  // ------------------------------------------------------------------ signed audit certificate
  async function auditorKey() {
    try {
      const k = window.KKPReceipt?.key ? await window.KKPReceipt.key("grid-lab-auditor") : null;
      if (k) return { pair: k, kind: k.session ? "session key (this browser could not keep one)" : "persistent in this browser" };
    } catch { /* fall through to a one-off key */ }
    return { pair: await subtle().generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]), kind: "one-off key" };
  }

  async function generateSignedAuditCertificate(summary, existingKeyPair = null) {
    const { pair, kind } = existingKeyPair ? { pair: existingKeyPair, kind: "supplied key" } : await auditorKey();
    const results = summary.results;
    const val = (v) => (v === undefined ? null : v);
    const payload = {
      certificateType: "KKP-GRID-LEDGER-AUDIT",
      auditedAt: new Date().toISOString(),
      auditorSource: location.origin + location.pathname,
      verdict: summary.allValid ? "PASS" : "FAIL",
      chainMode: summary.chainMode,
      counts: { total: summary.total, passed: summary.passed, failed: summary.failed, brokenLinks: summary.brokenLinks },
      signerKeys: summary.signerKeys,
      merkleRoot: await merkleRoot(results.map((r) => r.receipt?.sha256 || GENESIS)),
      headSha256: val(results[0]?.receipt?.sha256),
      tailSha256: val(results[results.length - 1]?.receipt?.sha256),
      entries: results.map((r) => ({
        index: r.index, valid: r.valid, chainState: r.chainState,
        created: val(r.receipt?.payload?.created), instrument: val(r.receipt?.payload?.instrument),
        system: val(r.receipt?.payload?.data?.system), sha256: val(r.receipt?.sha256),
        prevSha256: val(r.receipt?.payload?.prevSha256), keyFingerprint: val(r.receipt?.keyFingerprint),
        checks: { keyFingerprintMatch: r.fpMatch, sha256Match: r.shaMatch, signatureValid: r.sigValid, chainValid: r.chainValid },
        notes: r.reason || r.chainNote,
      })),
    };
    const bytes = enc.encode(canon(payload));
    const cert = {
      schema: "KKP-AUDIT-CERTIFICATE-1", algorithm: "ECDSA-P256-SHA256", payload, sha256: await sha(bytes),
      publicKey: await subtle().exportKey("jwk", pair.publicKey),
      keyFingerprint: await sha(await subtle().exportKey("spki", pair.publicKey)),
      signature: b64(await subtle().sign({ name: "ECDSA", hash: "SHA-256" }, pair.privateKey, bytes)),
    };
    const check = await verifyEnvelope(cert);
    if (!check.cryptoValid) throw Error("certificate self-check failed: " + check.reason);
    return Object.defineProperty(cert, "auditorKeyKind", { value: kind });
  }

  function downloadJson(obj, name) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  // ------------------------------------------------------------------ interface
  const CSS = `
.kkp-dock { margin: 0 18px 40px 214px; }
@media (max-width: 860px) { .kkp-dock { margin: 0 14px 32px; } }
#kkp-verifier .kkp-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 10px 16px; margin-bottom: 12px; }
#kkp-verifier .kkp-head h2 { margin: 0; }
#kkp-verifier .kkp-sub { color: var(--muted); font-size: 13px; margin: 4px 0 0; max-width: 64ch; }
#kkp-verifier .kkp-drop { border: 1px dashed var(--line); border-radius: 10px; background: #0c1014; padding: 8px 10px; transition: border-color .15s, background .15s; }
#kkp-verifier .kkp-drop.dragover { border-color: var(--accent); background: rgba(157, 231, 217, .06); }
#kkp-verifier textarea { display: block; width: 100%; min-height: 132px; resize: vertical; border: 0; outline: 0; background: transparent; color: var(--text); font: 12px/1.5 var(--mono); }
#kkp-verifier .kkp-controls { margin-top: 10px; }
#kkp-verifier .btn:disabled { opacity: .45; cursor: not-allowed; }
#kkp-verifier .kkp-hint { margin: 10px 0 0; }
#kkp-verifier .kkp-out { margin-top: 12px; border: 1px solid var(--line); border-left: 3px solid var(--line); border-radius: 10px; padding: 12px 14px; background: var(--surface-2); }
#kkp-verifier .kkp-out.pass { border-left-color: var(--ok); }
#kkp-verifier .kkp-out.fail { border-left-color: var(--danger); }
#kkp-verifier .kkp-verdict { font-family: var(--mono); font-size: 12px; letter-spacing: .1em; text-transform: uppercase; margin: 0 0 10px; }
#kkp-verifier .kkp-out.pass .kkp-verdict { color: var(--ok); }
#kkp-verifier .kkp-out.fail .kkp-verdict { color: var(--danger); }
#kkp-verifier .kkp-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 6px 16px; font-size: 13px; color: var(--muted); }
#kkp-verifier .kkp-stats b { color: var(--text); font-family: var(--mono); font-weight: 500; }
#kkp-verifier .kkp-reason { margin: 10px 0 0; font-size: 13px; color: var(--danger); overflow-wrap: anywhere; }
#kkp-verifier .kkp-tablewrap { margin-top: 12px; overflow-x: auto; }
#kkp-verifier .kkp-tablewrap td, #kkp-verifier .kkp-tablewrap th { white-space: nowrap; font-size: 12.5px; }
#kkp-verifier .kkp-tablewrap td.kkp-mono { font-family: var(--mono); }
#kkp-verifier .kkp-tablewrap td.kkp-notes { white-space: normal; min-width: 24ch; color: var(--muted); overflow-wrap: anywhere; }
#kkp-verifier .kkp-pill { display: inline-block; font-family: var(--mono); font-size: 10.5px; letter-spacing: .08em; padding: 2px 7px; border-radius: 999px; border: 1px solid currentColor; }
#kkp-verifier .kkp-pill.pass { color: var(--ok); }
#kkp-verifier .kkp-pill.warn { color: var(--brass); }
#kkp-verifier .kkp-pill.fail { color: var(--danger); }
#kkp-verifier .kkp-meta { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line); font-size: 12.5px; color: var(--muted); overflow-wrap: anywhere; }
#kkp-verifier .kkp-meta code { font-family: var(--mono); color: var(--accent); }
`;
  const style = document.createElement("style");
  style.id = "kkp-verifier-style";
  style.textContent = CSS;
  document.head.appendChild(style);

  const h = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids) if (c != null) n.append(c);
    return n;
  };
  const button = (id, label, extra = {}) => h("button", { type: "button", class: "btn", id, ...extra, text: label });

  const labBtn = button("kkp-verify-in-lab-btn", "◇ Verify latest in lab", { "data-kkp-verify-latest": true });
  const ledgerBtn = button("kkp-audit-ledger-btn", "⛓ Audit chained ledger", { "data-kkp-audit-ledger": true });
  const input = h("textarea", { id: "kkp-input", spellcheck: "false", "aria-label": "Receipts to verify",
    placeholder: "Paste a receipt, a ledger array, or one receipt per line, or drop .json / .jsonl files here." });
  const drop = h("div", { id: "kkp-dropzone", class: "kkp-drop" }, input);
  const verifyBtn = button("kkp-verify-btn", "Verify", { class: "btn primary" });
  const fileInput = h("input", { type: "file", id: "kkp-file", accept: ".json,.jsonl,.ndjson,application/json", multiple: true, hidden: true });
  const loadBtn = button("kkp-load-btn", "Load files…");
  const exportBtn = button("kkp-export-cert-btn", "↓ Export signed certificate", { disabled: true });
  const clearBtn = button("kkp-clear-btn", "Clear");
  const out = h("div", { id: "kkp-output", class: "kkp-out", role: "status", "aria-live": "polite", hidden: true });

  root.classList.add("panel", "kkp-card");
  root.replaceChildren(
    h("div", { class: "kkp-head" },
      h("div", {},
        h("h2", { text: "⛓ Chained ledger verifier" }),
        h("p", { class: "kkp-sub", text: "KKP-SIGNED-RECEIPT-1 receipts, prevSha256 ledgers and KKP-AUDIT-CERTIFICATE-1 certificates · ECDSA P-256. Runs in this browser; nothing is uploaded." })),
      h("div", { class: "row" }, labBtn, ledgerBtn)),
    drop,
    h("div", { class: "row kkp-controls" }, verifyBtn, loadBtn, fileInput, exportBtn, clearBtn),
    h("p", { class: "note kkp-hint", text: "A pass means untampered and in order. It does not show who signed: each browser makes its own key." }),
    out);

  // Every action runs in order on one queue, so no click is lost while an earlier check is still running.
  // Checks the page starts itself (a receipt just signed) run in the background and leave the buttons enabled.
  const noCrypto = !globalThis.crypto?.subtle;
  let lastSummary = null, queue = Promise.resolve(), foreground = 0;
  const actions = [labBtn, ledgerBtn, verifyBtn, loadBtn];
  const refresh = () => {
    actions.forEach((b) => { b.disabled = noCrypto || foreground > 0; });
    exportBtn.disabled = noCrypto || foreground > 0 || !lastSummary;
  };

  const stat = (label, value) => h("div", {}, label + " ", h("b", { text: String(value) }));
  const pill = (cls, text) => h("span", { class: "kkp-pill " + cls, text });

  function render(summary, note = "") {
    lastSummary = summary;
    out.hidden = false;
    out.className = "kkp-out " + (summary.allValid ? "pass" : "fail");
    const one = summary.total === 1 ? summary.results[0] : null;
    const verdict = summary.allValid
      ? (one ? "Pass · receipt and chain link verified" : `Pass · all ${summary.total} records and hash links verified`)
      : (one ? "Fail · verification rejected" : `Fail · ${summary.failed} of ${summary.total} records failed (${summary.brokenLinks} broken links)`);
    const parts = [h("p", { class: "kkp-verdict", text: verdict })];
    if (one) {
      const p = one.receipt?.payload || {};
      parts.push(h("div", { class: "kkp-stats" },
        stat("Key fingerprint", one.fpMatch ? "match" : "mismatch"),
        stat("Payload SHA-256", one.shaMatch ? "match" : "mismatch"),
        stat("ECDSA P-256", one.sigValid ? "valid" : "invalid"),
        stat("Chain", one.chainState)));
      if (one.reason) parts.push(h("p", { class: "kkp-reason", text: "Reason: " + one.reason }));
      parts.push(h("div", { class: "kkp-meta" },
        `${one.receipt?.schema ?? "—"} · ${String(p.instrument ?? p.certificateType ?? "—")} · ${one.chainNote}`,
        one.fpForm ? ` · key form: ${one.fpForm} · ` : " · ",
        h("code", { text: "key " + short(one.receipt?.keyFingerprint) })));
    } else {
      parts.push(h("div", { class: "kkp-stats" },
        stat("Records", summary.total), stat("Passed", summary.passed), stat("Broken links", summary.brokenLinks),
        stat("Ledger", summary.chainMode), stat("Signer keys", summary.signerKeys),
        stat("Key changes", summary.keyChanges), stat("Duplicates", summary.duplicates)));
      const rows = summary.results.slice(0, LIMITS.rows).map((r) => {
        const p = r.receipt?.payload || {};
        const chainCls = r.chainValid ? (r.chainState === "UNCHAINED" ? "warn" : "pass") : "fail";
        return h("tr", {},
          h("td", { text: "#" + (r.index + 1) }),
          h("td", {}, pill(r.valid ? "pass" : "fail", r.valid ? "PASS" : "FAIL")),
          h("td", {}, pill(chainCls, r.chainState)),
          h("td", { class: "kkp-mono", text: String(p.created ?? p.auditedAt ?? "—") }),
          h("td", { class: "kkp-mono", text: short(r.receipt?.sha256) }),
          h("td", { class: "kkp-mono", text: `${r.fpMatch ? "ok" : "err"} / ${r.shaMatch ? "ok" : "err"} / ${r.sigValid ? "ok" : "err"}` }),
          h("td", { class: "kkp-notes", text: (r.reason || r.chainNote) + (r.duplicateOf !== undefined ? ` · duplicate of #${r.duplicateOf + 1}` : "") }));
      });
      parts.push(h("div", { class: "kkp-tablewrap" }, h("table", {},
        h("thead", {}, h("tr", {}, ...["#", "Status", "Chain", "Created (UTC)", "SHA-256", "Key / hash / sig", "Linkage and notes"].map((t) => h("th", { text: t })))),
        h("tbody", {}, ...rows))));
      if (summary.total > LIMITS.rows) parts.push(h("p", { class: "kkp-meta", text: `Showing the first ${LIMITS.rows} of ${summary.total} records; the verdict covers all of them.` }));
    }
    if (note) parts.push(h("p", { class: "kkp-meta", text: note }));
    out.replaceChildren(...parts);
  }

  function renderError(err) {
    lastSummary = null;
    out.hidden = false;
    out.className = "kkp-out fail";
    out.replaceChildren(h("p", { class: "kkp-verdict", text: "Not verified" }), h("p", { class: "kkp-reason", text: err?.message || String(err) }));
  }

  function renderMessage(text, extra = null) {
    out.hidden = false;
    out.className = "kkp-out";
    out.replaceChildren(h("p", { class: "kkp-meta", text }), ...(extra ? [extra] : []));
  }

  const reveal = () => root.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });

  function run(task, { background = false } = {}) {
    const job = async () => {
      if (!background) { foreground++; refresh(); }
      try { await task(); } catch (e) { renderError(e); } finally { if (!background) foreground--; refresh(); }
    };
    queue = queue.then(job, job);
    return queue;
  }

  async function loadAndVerify(data, { scroll = true, note = "" } = {}) {
    input.value = typeof data === "string" ? data : JSON.stringify(data, null, 2);
    if (scroll) reveal();
    try {
      const summary = await verifyBatch(input.value);
      render(summary, note);
      return summary;
    } catch (e) {
      renderError(e);
      throw e;
    }
  }

  async function labLedger() {
    try {
      if (window.KKPReceipt?.ledger) {
        const l = await window.KKPReceipt.ledger("grid-lab");
        if (Array.isArray(l) && l.length) return l;
      }
    } catch { /* fall back to what the page already holds */ }
    if (Array.isArray(window.gridLabLedger) && window.gridLabLedger.length) return window.gridLabLedger;
    return window.latestGridLabReceipt ? [window.latestGridLabReceipt] : [];
  }

  const verifyLatest = () => run(async () => {
    const l = await labLedger();
    const latest = l[l.length - 1] || window.latestGridLabReceipt;
    if (!latest) { reveal(); return renderMessage("No signed receipt in this browser yet. Sign one in Twin or Proof, then verify it here."); }
    await loadAndVerify(latest, { note: "Latest receipt in this browser's Grid Lab ledger." });
  });
  const auditLedger = () => run(async () => {
    const l = await labLedger();
    if (!l.length) { reveal(); return renderMessage("This browser's Grid Lab ledger is empty. Each receipt you sign in Twin or Proof is chained to the one before it."); }
    await loadAndVerify(l, { note: `This browser's Grid Lab ledger, ${l.length} receipt(s), in signing order.` });
  });

  async function handleFiles(list) {
    const files = Array.from(list || []);
    if (!files.length) return;
    if (files.length > LIMITS.files) throw Error(`Load at most ${LIMITS.files} files at once.`);
    const total = files.reduce((n, f) => n + f.size, 0);
    if (total > LIMITS.bytes) throw Error(`Files exceed ${LIMITS.bytes / 1e6} MB together.`);
    const items = [];
    for (const f of files) {
      try { items.push(...parse(await f.text())); } catch (e) { throw Error(`${f.name}: ${e.message}`); }
    }
    const ordered = files.length > 1 ? chainOrder(items) : null;
    const same = ordered && ordered.every((x, i) => x === items[i]);
    await loadAndVerify(items.length === 1 ? items[0] : (ordered || items), {
      scroll: false,
      note: ordered && !same ? `${files.length} files, placed in chain order by their hash links.` : files.length > 1 ? `${files.length} files, in the order loaded.` : "",
    });
  }

  document.addEventListener("click", (ev) => {
    const t = ev.target?.closest?.("[data-kkp-verify-latest],[data-kkp-audit-ledger]");
    if (!t) return;
    ev.preventDefault();
    if (t.hasAttribute("data-kkp-verify-latest")) verifyLatest(); else auditLedger();
  });
  verifyBtn.addEventListener("click", () => run(async () => {
    if (!input.value.trim()) throw Error("Paste or load one or more receipts first.");
    await loadAndVerify(input.value, { scroll: false });
  }));
  loadBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => run(async () => {
    try { await handleFiles(fileInput.files); } finally { fileInput.value = ""; }
  }));
  clearBtn.addEventListener("click", () => {
    input.value = "";
    lastSummary = null;
    exportBtn.disabled = true;
    out.hidden = true;
    out.replaceChildren();
  });
  exportBtn.addEventListener("click", () => run(async () => {
    if (!lastSummary) return;
    const cert = await generateSignedAuditCertificate(lastSummary);
    downloadJson(cert, `kkp-audit-certificate-${cert.payload.auditedAt.replace(/[:.]/g, "-")}.json`);
    const extra = h("p", { class: "kkp-meta" }, `Certificate signed (${cert.auditorKeyKind}) · auditor `, h("code", { text: short(cert.keyFingerprint) }),
      ` · merkleRoot `, h("code", { text: short(cert.payload.merkleRoot) }), ` · verdict ${cert.payload.verdict}.`);
    out.append(extra);
  }));
  for (const type of ["dragenter", "dragover"]) {
    drop.addEventListener(type, (e) => {
      if ([...(e.dataTransfer?.types || [])].includes("Files")) { e.preventDefault(); drop.classList.add("dragover"); }
    });
  }
  drop.addEventListener("dragleave", (e) => { if (!drop.contains(e.relatedTarget)) drop.classList.remove("dragover"); });
  drop.addEventListener("drop", (e) => {
    drop.classList.remove("dragover");
    if (e.dataTransfer?.files?.length) { e.preventDefault(); run(() => handleFiles(e.dataTransfer.files)); }
  });
  window.addEventListener("kkp:receipt-generated", (e) => {
    const d = e.detail;
    if (!d || typeof d !== "object" || d.schema !== "KKP-SIGNED-RECEIPT-1") return;
    window.latestGridLabReceipt = d;
    run(() => loadAndVerify(d, { scroll: false, note: "Just signed in this browser." }), { background: true });
  });
  refresh();
  if (noCrypto) renderMessage("WebCrypto is unavailable on this page. Open it over https:// or from http://localhost to verify signatures.");

  window.KKPVerifier = { loadAndVerify, verifyBatch, verifySingleReceipt: verifyEnvelope, verifyEnvelope, generateSignedAuditCertificate, chainOrder };
})();
