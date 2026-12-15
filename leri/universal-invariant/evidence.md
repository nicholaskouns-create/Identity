# Evidence ledger
2026-11-27: local NumPy execution of concrete spin matrices and permutation averaging passed both ranks (47,5), gap 11664, maximum 186624, contraction 15/17 and projector preservation. Random-state absolute residual at 220: 9.204583380675367e-12 and 1.1654011451805419e-11 (unnormalized inputs). 256-dimensional dilation Frobenius unitarity residuals 3.5474383861085e-14 and 3.5036010436122616e-14. This is matrix simulation, not hardware.
[Reproduction](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/recursive_identity/validate.py).

## Compiler receipts (2026-11-28)

Lean 4.35.0 (commit eb6cafb7290e8bd5f2937522d8d804f58f02bafc):
- `formal/UniversalInvariant.lean` — compiled, no sorry, no axiom warnings
- `formal/NestedInvariant47to5.lean` — compiled, no sorry, no axiom warnings
- `../formal/LERI_Exact.lean` — compiled, no sorry, no axiom warnings

The three files contain only algebraic factorization lemmas and arithmetic identities on the listed sector data (dimension split 47 + 78 = 125, canonical dim 5, spectral midpoint, exact 15/17 endpoint factors, Ω_c = 47/125). They do not construct the 125×125 operators; that construction is checked by the NumPy validators.

Coq counterparts (`UniversalInvariant.v`, `NestedInvariant47to5.v`, `LERI_Exact.v`) are equivalent arithmetic/factorization statements using `reflexivity` and `lia`. They are ready for Coq 8.18.0 stdlib; local coqc was not available in the execution environment used for this receipt.

Full topological factorization theorem remains analytic (continuous maps into Hausdorff spaces). Compiler execution of the algebraic cores is now recorded.

## Exact Gram metric · 2026-12-15
Fresh exact SymPy execution across 13 total-weight blocks establishes rank 47 and det G = 2⁻¹¹⁵·3⁻³⁵·5⁻¹⁴·7⁻¹⁹ in the deposited pivot-column basis. Its rational square class is 42. Since 42 is not a square over ℚ(√6), no orthonormal basis of E₄₇ exists over that field; P = B(BᵀB)⁻¹Bᵀ retains exact coordinates. The new obstruction is analytic, not newly Lean/Coq-compiled. [Proof](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/198efeee05b54b68231b51b18dcc1a689cf951ad/research/e47/exact_projector/GRAM_METRIC.md) · [Exact validator](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/198efeee05b54b68231b51b18dcc1a689cf951ad/research/e47/exact_projector/validate_gram.py) · [Receipt](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/198efeee05b54b68231b51b18dcc1a689cf951ad/research/e47/exact_projector/gram_receipt.json).

Related previously completed runs: [Coq concrete kernel (16 closed assumptions)](https://github.com/nicholaskouns-create/Identity/actions/runs/44995508705), [Lean actual matrix (native_decide)](https://github.com/nicholaskouns-create/Identity/actions/runs/40100538743), [paired scalar selector and exact integer check](https://github.com/nicholaskouns-create/Identity/actions/runs/45885474642), [eight-qubit contraction and projector CX/U3 synthesis](https://github.com/nicholaskouns-create/E47-Kartekeya/actions/runs/46739663494). These establish their original claims, not the new Gram obstruction. Physical hardware has not been executed in these receipts.
