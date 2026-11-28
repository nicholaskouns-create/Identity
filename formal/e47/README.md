# formal/e47

Machine-checked Lean and Coq certificates for the E47 kernel. The inventory of the other files in this directory is in [`formal/README.md`](../README.md).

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
