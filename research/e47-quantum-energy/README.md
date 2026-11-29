# Variational E47 certificate
Let Q=I-P_E, a=Tr(P_E(I-P)), b=Tr(QP), e=Tr(AP). Both a,b are nonnegative; e>=11664 b by A>=11664 Q. The objective difference is e+5832(a-b), and ||P-P_E||_F^2=a+b. The scalar certificates prove the resulting inequality and uniqueness conditional on these matrix identities. Equality is attained by removing one ground direction or adding one first-excited direction. The Lean source requires Mathlib; Coq uses standard Reals/Lra. Neither compiler was available; these are uncompiled proof sources, not full matrix formalizations. Python uses exact rational matrices and a numerical eight-qubit statevector dilation in the energy basis; no physical hardware or gate decomposition. Run python validate.py. The moment rule remains a definition. The gap-derived shift is not a fitted parameter.

Canonical Pages: https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/e47-quantum-energy/
Formal statement: theorem.md
Lean/Coq scalar lemmas remain uncompiled.


## Verified public interfaces

- [Quantum Energy & Variational Selection — E47-Kartekeya Pages](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/e47-quantum-energy/)
- [Main-site presentation](https://nicholaskouns-create.github.io/e47-quantum-energy/)
- [Independent Identity presentation](https://nicholaskouns-create.github.io/Identity/research/e47-quantum-energy/)
- [Exact quantum-energy source](./e47_quantum_energy_proof.py)
- [Variational and 8-qubit dilation source](./validate.py)
- [Unicode theorem](./theorem.md)

The GitHub files are executed/verified Python source plus *uncompiled* Lean and Coq scalar-lemma drafts. The eight-qubit quantum demonstration is classical statevector simulation, not quantum hardware.
