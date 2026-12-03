# E47 matrix-sign Newton: exact convergence certificate

[Canonical GitHub proof](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/1b12eb5915761ef2c22cd6d4fde33549ae5de028/research/e47/matrix-sign-newton/README.md) · [Runnable checker and receipt](https://github.com/nicholaskouns-create/E47-Kartekeya/tree/1b12eb5915761ef2c22cd6d4fde33549ae5de028/research/e47/matrix-sign-newton) · [Mathematical City diagram](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/e47-matrix-sign/).

**Scope:** E0 mathematical derivation and E1 exact-rational Python replay. This is an addendum to the [corrected Grassmann–Casimir formalism](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/1b12eb5915761ef2c22cd6d4fde33549ae5de028/research/e47/E47_Grassmann_Casimir_Formalism_Corrected_20261008.md). It does not change the canonical kernel or the [Newton–Mean product-map result](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/1b12eb5915761ef2c22cd6d4fde33549ae5de028/research/e47/newton-e47-product/NEWTON_MEAN_E47_PRODUCT_PROOF.md).

## Carrier and common projector

On the three-spin-2 carrier H = V₂ ⊗ V₂ ⊗ V₂ (dimension 125), the total Casimir C has spectrum {0, 2, 6, 12, 20, 30, 42}. Let K = (C−6I)(C−30I), A = K², and P = 1_{0}(A). The selected Casimir sectors have dimensions 25 and 22, so P has rank 47 and Q = I−P has rank 78. Their exact polynomial representation is

```text
P = C(C−2I)(C−12I)(C−20I)(C−31I)(C−42I) / 1814400.
```

P²=P, KP=0, and P is self-adjoint in the carrier inner product. In non-orthonormal coordinates with Gram matrix G, the adjoint statement is P†G=GP, and the norms below are the induced G-operator norms. The positive spectrum of A is {11664, 12544, 19600, 32400, 186624}; write Δ = 11664 and Λ = 186624 = 16Δ.

## The Newton estimate

Set X₀ = I−2A/Δ, Xₙ₊₁ = (Xₙ+Xₙ⁻¹)/2 and Pₙ = (I+Xₙ)/2. On ker A, Xₙ = I for every n. On a positive A-eigenvalue λ, write xₙ=−yₙ. Then y₀ = 2λ/Δ−1 lies in [1,31] and yₙ₊₁=(yₙ+1/yₙ)/2. All Xₙ are invertible. For zₙ=(yₙ−1)/(yₙ+1), direct substitution gives zₙ₊₁=zₙ². Hence

```text
| (1+xₙ)/2 | = (yₙ−1)/2 = z₀^(2ⁿ) / (1−z₀^(2ⁿ)).
```

The right side increases in z₀∈[0,1), and z₀ reaches 15/16 at λ=Λ. Thus the worst-case residual is an equality:

```text
‖Pₙ−P‖ = aₙ/(1−aₙ),    aₙ=(15/16)^(2ⁿ).
```

This is the classical matrix-sign Newton iteration specialized to the E47 spectral interval. See [Higham and Al-Mohy, Computing Matrix Functions, §6.1](https://eprints.maths.manchester.ac.uk/1406/1/paper8.pdf#page=25).

## Three methods, one limit

| Method | Worst-case error | First n strictly below 10⁻¹³ |
|---|---|---:|
| Matrix-sign Newton | aₙ/(1−aₙ) | 9 |
| Richardson, Γ=I−A/99144 | (15/17)ⁿ | 240 |
| Reciprocal, T(1/5)=P+(1/5)Q over ℝ | 5⁻ⁿ | 19 |

Richardson is minimax among fixed scalar steps on this spectrum: λ=Δ and λ=Λ give factors +15/17 and −15/17. In Newton, step 8 gives about 6.6780×10⁻⁸ and step 9 gives about 4.4596×10⁻¹⁵. In Richardson, steps 239 and 240 give about 1.0198×10⁻¹³ and 8.9983×10⁻¹⁴. Counts start at n=0 and use exact arithmetic.

The reciprocal family uses an already constructed projector: T(a)ⁿ=P+aⁿQ. The choices a=1/5 and a=5 give inverse operators, with limits P over ℝ and ℚ₅ respectively. Over ℚ₅, |5ⁿ|₅=5⁻ⁿ controls the scalar coefficient; this is a different norm from the real operator norm. The reciprocal family is a contraction certificate given P, not an independent way to construct P.

## How the proof connects to the instruments

The common projector box must specify **which** 47-dimensional space is selected: im P=ker A=ker K, not just a rank. The downstream box is an **implementation and evidence boundary**. For each instrument, declare its carrier/coordinates, specify which operator or model it actually uses, and verify that operator or model against an appropriate reference. For an exact encoded projector bridge with isometry B, an example verification condition is P_app B = BP. Approximate implementations require an explicit tolerance and a measured residual; simulations and physical measurements require separate evidence. The algebra does not establish that every instrument uses P, or that any instrument delivers a physical effect.

[Complete diagram and comparison](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/e47-matrix-sign/).

## Replay and performance boundary

From this directory: `python3 verify.py`. The checker uses only the Python standard library and verifies all seven spectral sectors, both threshold crossings for each method, and the scalar Newton recurrence at every sector. It neither times the methods nor runs Lean/Coq.

Nine Newton updates vs. 240 Richardson updates is an iteration count, not a speedup. Newton requires a matrix inverse or solve per update; Richardson can apply the operator to a vector. Include the existing degree-six Casimir polynomial in any wall-clock comparison. No quantum gate, hardware, or application performance claim follows.

## Related Lean source

Candidate finite/scalar companions: [HeronNewtonResidual.lean](https://github.com/nicholaskouns-create/Identity/blob/c6677f7/formal/e47/HeronNewtonResidual.lean) · [ReciprocalProduct.lean](https://github.com/nicholaskouns-create/Identity/blob/c6677f7/formal/e47/ReciprocalProduct.lean) · [ProjectorPolynomialLift.lean](https://github.com/nicholaskouns-create/Identity/blob/c6677f7/formal/e47/ProjectorPolynomialLift.lean). Source presence is not a compiler receipt. This addendum certifies the stated spectral comparison by mathematical derivation and exact rational Python replay; it does not certify an operator-level Lean lift or a Coq mirror.

### Repaired companion files: Lean 4.35.0 replay

At [commit `2b89e66`](https://github.com/nicholaskouns-create/Identity/commit/2b89e6624838819b9c95634d4a32e2e9fe5f7c29), the [dedicated Lean 4.35.0 job](https://github.com/nicholaskouns-create/Identity/actions/runs/46976915185/job/143806873468) compiled all three repaired sources. It checked the integer inequality equivalent to the nine-update scalar residual bound, the reciprocal composition and power law in the complementary-idempotent pair model, and four finite-spectrum projector statements. The reciprocal product uses the finite maps `T(1/5)` and `T(5)`; their limiting projector is singular. This run does not certify the full operator lift, 5-adic convergence in Lean, or a Coq companion. The historical replay below pertains only to the original sources and toolchain.

### Standalone Lean 4.19.0 replay (2026-12-02)

Each file from source commit `c6677f7` was run individually with `lean <file>.lean` under Lean 4.19.0 (`6caaee842e94`), without Mathlib. The process exit status is decisive; `#print axioms` output printed after compiler errors is not a successful verification receipt.

| Source | Exit | Verified scope or first blockers |
|---|---:|---|
| `ProjectorPolynomialLift.lean` | 0 | All four named finite-spectrum statements compiled; each reported no axioms. This does not lift them to an arbitrary operator. |
| `HeronNewtonResidual.lean` | 1 | Missing standalone rational notation/instances and tactics including `norm_num`; the residual declaration was not verified by this replay. |
| `ReciprocalProduct.lean` | 1 | Ring structure and tactics unavailable as written, and `limits_agree` uses an undefined `n`; no successful Lean proof of the reciprocal product or convergence was obtained from this file. |

The exact-rational Python replay and analytic derivation above are separate evidence. No Coq mirror or operator-level Lean lift is claimed here.
