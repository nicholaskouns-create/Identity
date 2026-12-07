# GRID laboratory

Additive instrument on the [live Grid monitor](https://nicholaskouns-create.github.io/Identity/grid/).

Open it at **https://nicholaskouns-create.github.io/Identity/grid/lab/**.

The same page is the local mirror. `index.html` embeds `core.js`, `ui.js` and `lab.css` unchanged, so opening that file from a clone of the repository runs the identical instrument, including where a browser will not load an ES module from `file://`. Rebuild the page with `node grid/lab/embed.mjs` after editing the siblings; it reproduces the published `index.html` byte for byte, including the E4 campaign clock and the receipt and verifier scripts, and `node --test grid/lab/core.test.mjs` fails if the two ever differ. The tests import the siblings, not the page.

It does not replace the map, the outage feed or the certified spectral monitor. It adds the next layer: a numerical twin, a forecast, a dispatch, a comparison of two solvers, and a joint kernel whose dimension is computed.

## What actually runs

| Section | What the browser does | What it does not do |
|---|---|---|
| Twin | DC power flow on the pinned IEEE 14-bus file. Two assemblies: incidence matrix with Gaussian elimination, and a stamped reduced matrix with conjugate gradient. | AC power flow. pandapower, PyPSA and MATPOWER are not executed. Resistance is not in the pinned file. |
| Forecast | Open-Meteo hourly temperature, 10 m wind and shortwave radiation. Stated wind and solar capacity factors and a stated temperature-shaped load. | NOAA HRRR, the National Water Model and HEFS. Those stay in the registry. |
| Optimize | Illustrative quadratic economic dispatch and a median storage heuristic. | A utility bid stack or an optimal power flow. |
| Temporal | The same IEEE 14 network with injections scaled to each hour’s model demand. | A historical SCADA archive. |
| Proof | Angle gap, flow gap, power-balance residual, and a SHA-256 receipt of the canonical JSON. | The five-replica certificate on the main monitor. That one is unchanged. |
| Emergence | Five path Laplacians plus couplings `BᵀB`. Kernel dimension from the eigenvalues, checked against the coupling graph. E₄₇ is shown only as the reference construction. | A claim that the dimension is 47. |
| Efficiency | LBNL-2001637 (2023): 176 TWh, 66 billion litres on-site, 800 billion litres associated with generation. Savings are proportional. | A site-specific cooling or generation-mix model. |

Tests: `node --test grid/lab/core.test.mjs` from the Identity repository root.

## GRID × E₄₇ spectral continuity · independently runnable proof

[Read the proof and quantum dilation companion](https://nicholaskouns-create.github.io/Identity/grid/lab/spectral-continuity/) · [Python validator source](spectral-continuity/grid_quantum_validation.py).

The Python reconstruction computes the IEEE 14-bus weighted Laplacian from 20 branches by independent incidence and stamp assemblies, verifies the unique reduced DC solution with Gauss/direct and conjugate-gradient solvers, checks conservation, measures λ₂ and λₘₐₓ, and validates the exact optimal contraction ‖(I − ε⋆B)ⁿ − Π₀‖₂ = ρ⋆ⁿ. The 14-dimensional carrier embeds into four qubits, with one ancillary qubit providing a 32×32 unitary dilation; NumPy/SciPy numerically verify unitarity and postselected evolution. The executed sample uses a deterministic seeded state and an ephemeral ECDSA P-256 signature/tamper check. This is a classical simulation, not a hardware quantum experiment, RFC3161 timestamp, or independently witnessed E4 forecast. GRID and E₄₇ instantiate the same spectral theorem on different carriers; the script executes GRID only.

Run from repository root: `python -m pip install numpy scipy cryptography && python grid/lab/spectral-continuity/grid_quantum_validation.py`.

## Chained ledger and verifier

**Sign current twin receipt** (Twin and Proof views) signs a KKP-SIGNED-RECEIPT-1 with a key that never leaves the browser and chains it to the previous receipt through `prevSha256`. The ledger lives in this browser's IndexedDB, survives reloads, and stays a single chain when several tabs sign at once. The verifier below the laboratory (`ledger-verifier.js`) checks receipts, ledgers and KKP-AUDIT-CERTIFICATE-1 certificates in the browser:

- every accepted key-fingerprint form, digest form and signature encoding;
- links between receipts, and receipts loaded as separate files are put back in chain order;
- a certificate's own entries against its Merkle root and verdict.

It also exports a signed audit certificate under an auditor key that stays the same in this browser. Nothing is uploaded, and values from a receipt are shown only as text. A pass proves integrity and order, not who signed. `tools/kkp/kkp_cli.py verify` runs the same checks offline. `tools/grid/test_lab_verifier_browser.mjs` exercises all of it in a real browser.

## Detached signed receipt export (KKP-GRID-LAB-RECEIPT-1)

The Proof view now has a **Download signed receipt + RO-Crate** button. It signs the exact downloaded UTF-8 receipt payload with browser WebCrypto ECDSA P-256, verifies the result immediately, and downloads the receipt JSON, a detached signature envelope (public JWK, IEEE-P1363 signature, SHA-256), and RO-Crate 1.1 JSON-LD metadata. The private key is ephemeral and is not exported. This provides independent content-integrity checking relative to the embedded public key, not authenticated identity or post-quantum security. Browser multi-download permissions may need to be enabled. HTTPS is required for WebCrypto.

Related research: [AES × KKP-R spectral constraint instrument](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/aes-spectral/). This is additive and does not change the separate live GRID landing page.

## E4 complete-history ledger (protocol amendment, 2026-12-07)

From the first commitment issued after this amendment, each E4 commitment carries the RFC 9162 tree head over every earlier commitment and the SHA-256 of `runs.jsonl` as its run found it. Its DigiCert RFC 3161 token therefore timestamps the complete history, not one forecast. Model, targets, windows and scoring are unchanged. `python3 tools/kkp/kkp_cli.py e4-audit grid/lab/forecast` checks everything, and the GRID E4 audit workflow runs it after every campaign run.

## Evidence

The same marks as the monitor. ● live means Open-Meteo answered. ○ stand-in means it did not, and the page says so. △ model means the formula is the one printed on the page. ■ published means LBNL-2001637 or the pinned IEEE topology.
