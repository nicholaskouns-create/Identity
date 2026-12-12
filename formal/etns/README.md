# ETNS — Epistemic Topology of Negative Space, formal module

ETNS on the carrier V = V₂ ⊗ V₂ ⊗ V₂ (dimension 125), formalized from the *Accordant Algebra* primer (2026-11-14) and the *OmniState* compiler (2026-09-10). The Casimir filter is K = (C − 6I)(C − 30I), the coherent kernel is E₄₇ = ker K with projector P = P_E, and the ETNS complement is H := I − P (OmniState's name). The ETNS space is im H = E₄₇^⊥.

Both Lean files compile on Lean 4.35.0; the operator file uses Mathlib v4.35.0. Every theorem carries `#print axioms`, and the Lean side has 49 theorems: 11 use no axioms and 38 use only Lean's standard three. None uses `sorry` or `native_decide`.

Each Lean file has a Coq twin (Coq 8.18, standard library only), with 45 theorems: 35 closed under the global context and 10 resting only on the standard library's real-number axioms. None is `Admitted`, and no axiom is declared.

`.github/workflows/etns-formal.yml` compiles all four files, audits every theorem, and runs the numerical companion.

## ETNSFinite.lean — finite layer (core Lean, 22 theorems)

- **Spin content.** It is derived from weight counts (1, 3, 6, 10, 15, 18, 19, …) rather than assumed. The multiplicities are 1, 3, 5, 4, 3, 2, 1, the sector dimensions are 1, 9, 25, 28, 27, 22, 13, and the total is 125.
- **Spectrum of K.** The eigenvalues are 180, 112, 0, −108, −140, 0, 432. The kernel is exactly the sectors J = 2 and J = 5, so the split is 47 ⊕ 78 = 125.
- **Spectrum of K² on im H.** The eigenvalues are 32400, 12544, 11664, 19600, 186624. The gap is 108² = 11664 from sector 3, and the condition number is κ = 16.
- **Contraction constants for T_ε = I − εK².** The window edge is 1/93312, the optimal step is 1/99144, and the ratio 15/17 is attained at both ends of the spectrum.
- **Why T_ε uses K².** The first-order map I − εK expands sector 4, where 1 − εK₄ = 1 + 140ε > 1.
- **Dephasing.** The slowest cross-block dephasing rate is 5832γ.
- **E₄₇ by total weight M.** The dimension is 7 at each |M| ≤ 2, 2 at each 3 ≤ |M| ≤ 5, and 0 at |M| = 6, for a total of 47.

## ETNSOperators.lean — operator layer (Mathlib, 27 theorems)

These are stated for any finite dimension, so they apply to the carrier with P = P_E.

- **Absence as signal.** For every state ρ, Tr(Hρ) = 0 ⇔ ρ = PρP (`leakage_eq_zero_iff`). This is what OmniState's `audit_absence_as_signal` tests. The primer's V_ETNS = ℋ \ supp(ρ_I) is a set difference and not a subspace; the ETNS space here is im H.
- **Kernel form** (primer §XIII, for states). If KP = 0 and K is invertible on im H, then Kρ = 0 ⇔ ρ = PρP (`kernel_iff`).
- **Recovery channel.** The channel ρ ↦ PρP + (1−α)HρH + α·Tr(Hρ)·σ, with σ a state inside E₄₇, has these properties:
  - it preserves trace and positivity (`recover_trace`, `recover_posSemidef`);
  - leakage after n steps is exactly (1−α)ⁿ times the initial leakage (`leakage_iterate`);
  - its fixed states are exactly the states with ρ = PρP (`recover_fixed_iff`), which makes the primer's ρ_stable ≈ P_E ρ P_E an equivalence;
  - its Kraus operators satisfy the completeness relation (`kraus_completeness`).

  OmniState's `execute_contraction` omits the third term and loses α·Tr(HρH) of trace at every step.
- **Lindblad protection.** With jump operator K, D(PρP) = 0 and D(PρH) = −½ PρH K².
- **Convergence window.** Every ETNS mode contracts ⇔ 0 < ε < 1/93312 (`window`). The primer's condition 0 < ε < 1/‖K²‖ lies inside the window and gives monotone decay (`accordant_condition`). The optimal ratio is 15/17 and is attained.
- **Identifiability.** A state in E is uniquely recovered from Π_obs exactly when ker Π_obs ∩ E = {0}. Equivalently dim Π_obs(E) = dim E, and in projector form rank(Π_obs P) = rank P, which is 47 for P_E.
- **The Babylonian fixed point is not Ω_c.** φ^{-5/2} < 47/125 (`heron_root_lt_omega_c`), so the §IV fixed point is not Ω_c.

## Coq twins (`ETNSFinite.v`, `ETNSOperators.v`)

- **`ETNSFinite.v`** (22 theorems, all closed) restates the finite layer, computed by `vm_compute`.
- **`ETNSOperators.v`** (23 theorems) proves the operator algebra abstractly, in the style of `formal/p27/P27.v`. A is a *-algebra over the reals with a trace that is linear, cyclic and faithful: tr(y*y) = 0 forces y = 0. Complex matrices with tr = Re Tr form such an algebra, and a state is an element b*b.
  - **Same as Lean:** the projector algebra, absence as signal, the kernel form, and the recovery channel (trace, leakage (1−α)ⁿ, fixed states, Kraus completeness).
  - **Also the same:** the decoherence-free block and cross block, the window and optimal ratio over ℚ, and φ^{-5/2} < 47/125.
  - **Identifiability:** proved in its uniqueness form only.
  - **Lean only:** positivity preservation of the channel and the rank form of identifiability.
- **Axioms:** `coq_assumptions_check.py` fails if any theorem rests on an axiom other than the three standard-library real-number axioms.

## Numerical companion (`etns_numeric_check.py`)

This script rebuilds C, K, P_E and H from the spin-2 matrices and checks the statements above on the actual carrier. It also covers two facts the Lean files do not prove:

- **Convergence on the carrier.** (I − εK²)ⁿ converges to P_E on the 125-dimensional carrier. The Lean file proves the window on the spectrum; P_E = p(C) and the spectrum are certified in `formal/e47`.
- **Observed coordinates.** Recovering E₄₇ from observed coordinates obeys rank(Π_obs P) ≤ Σ_M min(observed coordinates at weight M, dim E₄₇ at weight M). So at least 7 observed coordinates are needed at each weight |M| ≤ 2, and at least 2 at each 3 ≤ |M| ≤ 5.
  - This is necessary but not sufficient: in 200 random masks, 38 fell strictly below the bound.
  - The per-weight dimensions are computed here from P itself, independently of the Lean derivation.

## Not formalized here

- **Layers III–IV model constructions.** The convex reconstruction objective and the terminal-conditioned (Doob) path measure are model constructions. Identifiability is their formal core and is proved above.
- **Physical hypotheses.** Literal retrocausality, propulsion and a consciousness field are physical claims; a prover cannot settle them.

## Run

```
lean formal/etns/ETNSFinite.lean
cd formal/e47-concrete && lake update && lake exe cache get && lake env lean ../etns/ETNSOperators.lean
coqc -q formal/etns/ETNSFinite.v && coqc -q formal/etns/ETNSOperators.v
python3 formal/etns/etns_numeric_check.py
```
