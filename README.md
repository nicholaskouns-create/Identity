
> **[Universal Recursive Identity Theorem](https://nicholaskouns-create.github.io/Identity/leri/universal-invariant/)** — Complete continuous invariant factorization, quotient identity and 125→47→5 spectral descent. Analytic proof and computational exhibit; new formal compiler status separate.

**[LERI · Law of Emergent Recursive Identity](https://nicholaskouns-create.github.io/Identity/leri/)** — First-principles computational identity proof · [independent Python/quantum validation](leri/validate.py) · [original source texts](leri/source/) · [Lean/Coq certificates](leri/formal/). [Alternative page](https://nicholaskouns-create.github.io/Identity/site/leri/).

**[QUALIA — KKP-R](https://nicholaskouns-create.github.io/Identity/leri/qualia/)** — 15 operational lemmas; [formalism](leri/qualia/FORMALISM.md), [validator](leri/qualia/qualia_validation.py), [receipt](leri/qualia/qualia_validation_receipt.json), [supplemental audit](leri/qualia/qualia_audit_receipt.json).

> ⚛️ **[NEW · Φ₄ QUANTUM CIRCUIT THEATER](https://nicholaskouns-create.github.io/qsvt-phi4/)** — Full 125D Clebsch–Gordan → 250D QSP → 500D two-ancilla LCU circuit · [Interactive instrument](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/qsvt-phi4-circuit/) · [Exact derivation + executable 14-check certificate](https://github.com/nicholaskouns-create/E47-Kartekeya/tree/main/research/e47/qsp_phi4). E0 algebra / E1 NumPy; hardware not asserted.

# Identity

> **The paper:** N. S. Kouns, [Moment selection in tensor powers of SU(2) representations: Fibonacci–Lucas carriers and a Pell ladder](https://doi.org/10.5281/zenodo.25579297), preprint, 2026. DOI 10.5281/zenodo.25579297.

> **Current license:** [All Rights Reserved](LICENSE) for owned original material. No new reuse permission, except for the proof files. Earlier licenses and third-party/public-domain rights remain unaffected.
>
> **Proof files are open:** the Lean and Coq proofs here are licensed under [Apache 2.0](LICENSE-PROOFS). Use them, share them and build on them.


**[→ Enter the research laboratory](https://nicholaskouns-create.github.io/Identity/)** · The front page: the E47 construction, the certificate ledger by evidence tier, the live instruments, and the open problems — all searchable.

**[Verity companion proof poster](https://nicholaskouns-create.github.io/Identity/site/proof/lean-coq/verity-poster.html)** · Print-oriented companion to the [responsive Lean/Coq explainer](https://nicholaskouns-create.github.io/Identity/site/proof/lean-coq/); evidence levels remain explicitly separated.
A first-principles research laboratory exploring identity, consciousness, and continuity through spectral algebra, quantum clocks, recursive dynamics, formal proofs, and executable simulations. Home to Mnemosyne, where mathematics, computation, philosophy, and the humanities converge.

**[Explore the public Lean/Coq proof explainer](https://nicholaskouns-create.github.io/Identity/site/proof/lean-coq/)** · A lay-audience guide to machine-checked mathematics, the eight accepted scalar/surrogate modules, exact E47 validation, and the concrete-matrix verification boundary.

## 🏛️ Lean 4 + Coq: independently compiled E47 proof certificates (2026-10-24)

**Eight proof modules. Two proof assistants. One reproducible, green GitHub Actions run.**

[![E47 Lean and Coq certificates](https://github.com/nicholaskouns-create/Identity/actions/workflows/e47-unified-certificates.yml/badge.svg)](https://github.com/nicholaskouns-create/Identity/actions/workflows/e47-unified-certificates.yml)

This milestone took iterative formalization, compiler debugging, and a repaired Coq proof. Lean **4.19.0** and Coq **8.18.0** each compiled all four corresponding modules against the **same commit**, `2510d6944c23e74254d33fb35a93c125bc497b76`. The first Coq run failed in `Core47.v` because its arithmetic tactic needed the definitions unfolded; the repair was committed and **both jobs then passed**.

| Certificate | Lean source | Coq source | Compiler-checked scope |
| --- | --- | --- | --- |
| **E47-CORE-001** | [Core47.lean](formal/e47/unified/Core47.lean) | [Core47.v](formal/e47/unified/Core47.v) | Finite carrier/kernel arithmetic: `47 + 78 = 125`, `47 < 125` |
| **E47-RG-002** | [RGFixed.lean](formal/e47/unified/RGFixed.lean) | [RGFixed.v](formal/e47/unified/RGFixed.v) | Algebraic identities for prescribed RG fixed-point expressions |
| **E47-RET-003** | [Retention.lean](formal/e47/unified/Retention.lean) | [Retention.v](formal/e47/unified/Retention.v) | Integer evaluations of `p(x) = x^10 - x - 1`, including `p(1) = -1`, `p(2) = 1021` |
| **E47-TIME-004** | [Clock.lean](formal/e47/unified/Clock.lean) | [Clock.v](formal/e47/unified/Clock.v) | Positivity of discrete surrogate rate `r(n) = 1 + n²` |

**Evidence and provenance:** [Successful paired compiler run #2](https://github.com/nicholaskouns-create/Identity/actions/runs/40127833042) · [Repair commit](https://github.com/nicholaskouns-create/Identity/commit/2510d6944c23e74254d33fb35a93c125bc497b76) · [Formal/matrix validation run](https://github.com/nicholaskouns-create/Identity/actions/runs/40127833081) · [Full-source verification run](https://github.com/nicholaskouns-create/Identity/actions/runs/40127833026) · [Workflow source](.github/workflows/e47-unified-certificates.yml).

**Scope boundary:** These are real compiler-accepted formal proofs of the *statements actually encoded*, not yet a Lean/Coq derivation of the concrete 125×125 Casimir operator, continuous RG stability, the positive real retention root, exponential conformal proper time, or physical predictions. Existing matrix validation is a separate evidence track. Formal precision is the achievement, not an obstacle to it.

## E47 functional quantum recovery and LLM weighting

[Explore the complete implementation, proofs, and validation](simulation/e47_qec/README.md).

Includes exact Lie-algebra and projector checks, a quantum recovery channel for specified code/syndrome errors, sequent derivations, and an executed classical causal-language-model adapter. Recorded validation: 37 numerical/rational checks and 14 exact SymPy checks passed. See the package report for the error model, execution results, and reproducibility commands.

Lean and Rocq sources for the E47 linear-algebra certificate are pinned in [formal/](formal/README.md). Those snapshots do not already contain the E47 proof. A separate, self-contained scalar certificate is in [formal/e47/](formal/e47/E47Spectral.lean), and the independent temporal-graph reconstruction that checks it in Python is in [simulation/e47_tqgnn/](simulation/e47_tqgnn/README.md). The one recorded synthetic run did not improve AUC.


## E47 spectral and noiseless-subsystem certificate (2026-10-24)

[Read the cross-repository evidence note](E47_SPECTRAL_ADVANTAGES_2026-10-24.md). Documents the exact 125→47 Casimir construction, the (15/17)^n spectral convergence certificate, and collective-SU(2) noiseless multiplicity encoding, separately from channel-dependent QEC and unmeasured hardware advantages.

## Socorro reflection and stochastic leakage (2026-10-24)

[Proof, exact second-moment recurrence, Monte Carlo code and independent validation instruments](research/socorro/README.md) · [Identity public result page](https://nicholaskouns-create.github.io/Identity/site/socorro-stochastic.html). This is a mathematical construction from the idealized glyph; Lean/Coq compilation and hardware simulation are not asserted.

[The E₄₇ spectral kernel · formalism and verification](e47-spectral-kernel/README.md)


## E47 deterministic AI governance (2026-11-14)

[Publication and control matrix](docs/governance/E47_DETERMINISTIC_AI_GOVERNANCE_COMPLETE.md) · [Public landing page](https://nicholaskouns-create.github.io/Identity/site/governance/e47-deterministic-ai-governance.html) · [Lean 4 appendix](docs/governance/E47UnverifiedSuite.lean) · [Coq appendix](docs/governance/E47UnverifiedSuite.v). The author's Gemini-stipulated validation and reported historical compiler results are identified separately from any fresh compilation.


<!-- FUN-WITH-EINSTEIN-2026 -->
### 🪐 Fun With Einstein · Interactive spectral & quantum lab

[Launch Fun With Einstein](https://nicholaskouns-create.github.io/fun-with-einstein/) · [Source & Python/Lean/Coq proof modules](https://github.com/nicholaskouns-create/E47-Kartekeya/tree/main/docs/fun-with-einstein) · [CI compiler status](https://github.com/nicholaskouns-create/E47-Kartekeya/actions/workflows/fun-with-einstein.yml).

Fivefold C₅ eigenvalue ratio = φ⁻²; 125D Casimir E₄₇ projector; 250D quantum-ancilla probability α=47/(125φ²); stationary Einstein-equation recovery. Spectral simulation and gravitational statements have different evidence classes.
<!-- /FUN-WITH-EINSTEIN-2026 -->


---

### E₄₇ · Computed spectral geometry

[Open the interactive E₄₇ visualizer](./e47-geometry/index.html) · [GitHub Pages instrument](https://nicholaskouns-create.github.io/Identity/e47-geometry/)

Additive, mobile-friendly 125-site 3D projector-density lattice, five exact rational density slices, seven SU(2) spectral sectors, minimax contraction and five-stage polynomial projection. The 3D embedding is a coordinate visualization of the invariant spectral subspace, not a physical solid.


<!-- ΩBA-PROOF-LINK-20261124 -->
### ΩBA · First-Principles Triadic Contraction and E₄₇ Continuity

[**Open the light-mode interactive ΩBA proof plate**](https://nicholaskouns-create.github.io/omega-ba/) · [Local Unicode derivation](omega-ba/README.md) · [Executable NumPy validation](omega-ba/omega_ba_validation.py) · [Local interactive page](omega-ba/index.html).

A mathematical three-stage alignment → binding → commitment map (𝒪=A∘B∘Ω), Banach strict-contraction proof with explicit assumptions, and a distinct E₄₇ spectral complement contraction (125→47, rate 15/17). Python tests and evidence boundaries are supplied; acoustic, biological and retrocausal effects are not asserted.
<!-- /ΩBA-PROOF-LINK-20261124 -->

<!-- E47-RELATED-REPOS:BEGIN -->
## Related E47 repositories

**Hub:** [E47-Kartekeya](https://github.com/nicholaskouns-create/E47-Kartekeya) holds the canonical E47 kernel, certificates and tests; start there for authority on definitions. Its [Repository constellation](https://github.com/nicholaskouns-create/E47-Kartekeya#repository-constellation) table is the master index of this family.

- [E47-Kartekeya](https://github.com/nicholaskouns-create/E47-Kartekeya) — Hub: finite E47 kernel, certificates, tests, City runtime, Q5 packing ledger
- [nicholaskouns-create.github.io](https://github.com/nicholaskouns-create/nicholaskouns-create.github.io) — Root GitHub Pages site, README router and cross-repository vestibule
- [tower](https://github.com/nicholaskouns-create/tower) — Fibonacci–Lucas tower research environment (in-browser runner and receipts)
- [Time](https://github.com/nicholaskouns-create/Time) — E47 Quantum Clock: phase readout, protected clock memory, networked dynamics
- [Radar](https://github.com/nicholaskouns-create/Radar) — Grid × Radar multimodal live observatory and optical–radar atlas
- [E47-Electroweak-Identities](https://github.com/nicholaskouns-create/E47-Electroweak-Identities) — Frozen E47 electroweak identities and mass-ladder recovery
- [E47-Foundry-Lifetime-Intersection](https://github.com/nicholaskouns-create/E47-Foundry-Lifetime-Intersection) — Foundry Data Lifetime algebra run through the locked E47 kernel
- [auth-kernel](https://github.com/nicholaskouns-create/auth-kernel) — Authorization separation kernel (White Hats)
- [bi-a7-semimetal-proofs](https://github.com/nicholaskouns-create/bi-a7-semimetal-proofs) — Bismuth A7 cell certificates and semimetal edge proof (Python-validated)
- [Genesis](https://github.com/nicholaskouns-create/Genesis) — Open EEG intent-decoder benchmark
- [Kiliani](https://github.com/nicholaskouns-create/Kiliani) — Critical dossier of the Passiones of St Kilian and the Killion–Kouns family archive

Root site: [nicholaskouns-create.github.io](https://nicholaskouns-create.github.io/).

Catalogues: [Public App Index](https://gem-sunny-beacon-mountain.grok.me/) · [Instruments](https://nicholaskouns-create.github.io/instruments/) · [E47 Identity bulletin](https://nicholaskouns-create.github.io/e47-identity/).
<!-- E47-RELATED-REPOS:END -->


<!-- E47-QEC-LINK-20261129 -->
### E₄₇ quantum error correction · linked research

[Canonical QEC proof and Python validator](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/e47-qec/) · [Repository evidence](https://github.com/nicholaskouns-create/E47-Kartekeya/tree/main/research/e47-qec) · [Identity mirror](https://nicholaskouns-create.github.io/Identity/research/e47-qec/). Exact 47-dimensional spectral sector, an explicitly correctable isometric error family, and deterministic CPTP recovery for that specified channel. Numerical simulation, not hardware evidence; this reference is additive and independent.
<!-- /E47-QEC-LINK-20261129 -->

**[Mnemosyne · House of Remembering](https://nicholaskouns-create.github.io/Identity/mnemosyne/)** — Independent, browser-local memory recovery instrument for authorized AI collaborators; private source archives remain separate. [Source](mnemosyne/index.html).
