# formal/e47

Machine-checked Lean and Coq certificates for the E47 kernel.

## Recovery methods (2026-12-02)

Three Mathlib-free Lean certificates completing the dual recovery paths:

| File | Statement |
|------|-----------|
| [`HeronNewtonResidual.lean`](HeronNewtonResidual.lean) | Residual bound \(a_n/(1-a_n)\) with \(a_n=(15/16)^{2^n}\); residual < 10^{-13} at n=9 |
| [`ReciprocalProduct.lean`](ReciprocalProduct.lean) | \(T_\infty T_5 = I\) and power formula \(T(a)^n = P + a^n Q\) over the rational idempotent algebra |
| [`ProjectorPolynomialLift.lean`](ProjectorPolynomialLift.lean) | Lagrange indicator yields idempotence and annihilation as outputs on the Casimir spectrum |

Status of each: verified lemma (machine-checked), pending human approval; not promoted to theorem (NOESIS).

## Existing certificates

See the full inventory below and in [`RECEIPTS.md`](RECEIPTS.md).

## Coq five-stage spectral filter

[`E47FiveStageFilter.v`](E47FiveStageFilter.v) proves the scalar identities of the five-stage product filter on the diagonal Casimir model.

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
