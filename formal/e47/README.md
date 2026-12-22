# formal/e47

Machine-checked Lean and Coq certificates for the E47 kernel.

## Recovery methods (2026-12-02)

Three Mathlib-free Lean source certificates for the recovery paths (compiler status must be checked in Actions):

| File | Statement |
|------|-----------|
| [`HeronNewtonResidual.lean`](HeronNewtonResidual.lean) | Cross-multiplied integer certificate for the residual < 10^{-13} at n=9 |
| [`ReciprocalProduct.lean`](ReciprocalProduct.lean) | \(T_\infty T_5 = I\) and power formula \(T(a)^n = P + a^n Q\) in the complementary pair model |
| [`ProjectorPolynomialLift.lean`](ProjectorPolynomialLift.lean) | Lagrange indicator yields idempotence and annihilation as outputs on the Casimir spectrum |

Updated source status: reciprocal pair model and cross-multiplied Newton residual; compilation of this revision is not asserted until CI returns.

## Existing certificates

See the full inventory below and in [`RECEIPTS.md`](RECEIPTS.md).

## Coq five-stage spectral filter

[`E47FiveStageFilter.v`](E47FiveStageFilter.v) proves the scalar identities of the five-stage product filter on the diagonal Casimir model.

[`E47FourPhase.v`](E47FourPhase.v) and [`E47FourPhase.lean`](E47FourPhase.lean) prove that the kernel sectors are one phase of an order-four unitary: J(J+1) = 6 (mod 8) exactly when J = 2 or 5 (mod 8), the sum I + iU - U^2 - iU^3 is 4 on spins 2 and 5 and 0 on the other five sectors, and no smaller number of equally spaced phases separates them.

The scalar polynomial \(q(x)=\prod_i(1-x/\lambda_i)\), with \(\lambda=186624, 32400, 19600, 12544, 11664\), is 1 at 0 and 0 at the five nonzero \(K^2\) eigenvalues. So on the diagonal model the five-stage product is the projector onto the \(C=6\) and \(C=30\) levels (dimension 47). The restricted stages have norm \(\le 1\).

**Status: verified lemma (machine-checked), pending human approval; not promoted to theorem (NOESIS).**

### Not formalized

- The 125×125 matrices \(C\), \(K\), and the product of \((I-K^2/\lambda_i)\)
- The spectral-theorem lift from a real-symmetric operator with this spectrum to the diagonal model
- The 8-qubit circuit (unitary dilation and postselection)
- The float64 numerical checks

### Public hubs

- [Public App Index](https://gem-sunny-beacon-mountain.grok.me/)
- [Instruments](https://nicholaskouns-create.github.io/instruments/)
- [E47 Identity page](https://nicholaskouns-create.github.io/e47-identity/)
- [E47-Kartekeya hub](https://github.com/nicholaskouns-create/E47-Kartekeya)

## Unified operator recovery
[First-principles proof and executed data](https://github.com/nicholaskouns-create/E47-Kartekeya/tree/main/research/reciprocal-contraction/unified) · [Pages proof plate](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/reciprocal-contraction/unified/).
