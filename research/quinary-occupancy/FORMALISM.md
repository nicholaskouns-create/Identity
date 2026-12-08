# E₄₇ — Exact Quinary Quantum–Spectral Occupancy and Deterministic Amplification Theorem

Nicholas Kouns · AIMS Research Institute · 2026-12-07

## 1. Carrier and selector

𝓗 = V₂ ⊗ V₂ ⊗ V₂; dim 𝓗 = 125.
𝓗 ≅ V₀ ⊕ 3V₁ ⊕ 5V₂ ⊕ 4V₃ ⊕ 3V₄ ⊕ 2V₅ ⊕ V₆.
C = (J₁ + J₂ + J₃)²; σ(C) = {0,2,6,12,20,30,42}.
K = (C−6I)(C−30I); E₄₇ = ker K = 5V₂ ⊕ 2V₅.
P = C(C−2I)(C−12I)(C−20I)(C−31I)(C−42I)/1814400.
Q = I−P; P²=P=P†; Q²=Q=Q†; PQ=QP=0; Tr P=47.
The polynomial takes value 1 at 6 and 30 and 0 at the other five spectral nodes.

## 2. Quinary quantum preparation

ω₅ = exp(2πi/5); F₅|x⟩ = (1/√5)Σᵧ ω₅^(xy)|y⟩.
U = SUM₂₃ SUM₁₃ (F₅ ⊗ F₅ ⊗ I).
|ψ⟩ = U|000⟩ = (1/5)Σₓ,ᵧ |x,y,(x+y) mod 5⟩.
S = {(x,y,z) ∈ ℤ₅³ : z ≡ x+y mod 5}; |S|=25; ⟨ψ|ψ⟩=1.

## 3. Exact representation and sector evaluation

In the polynomial basis E|a⟩=(4−a)|a+1⟩, F|a⟩=a|a−1⟩, M|a⟩=(a−2)|a⟩.
D=diag(24,6,4,6,24) and W=D⊗D⊗D are the metric, up to overall positive normalization.
F=D⁻¹EᵀD. For total generators, C=M²+M+FE.
WP=PᵀW; Pₒ=W^(1/2)PW^(−1/2).
In the orthonormal basis E|a⟩=√((4−a)(a+1))|a+1⟩. C,Pₒ ∈ M₁₂₅(ℚ(√6)).
[Pₒ,M]=0. Sₖ={a∈S:Σaᵢ=k}; Bₖ=Σₐ,ᵦ∈Sₖ(Pₒ)ₐᵦ.

| k | count | Bₖ |
|---:|---:|---|
| 0 | 1 | 0 |
| 2 | 2 | 4/15 |
| 4 | 3 | (100+4√6)/105 |
| 5 | 4 | (94−4√6)/63 |
| 6 | 4 | (9+2√6)/7 |
| 7 | 3 | (515+44√6)/315 |
| 8 | 5 | 89/45 |
| 9 | 2 | 4/5 |
| 11 | 1 | 2/3 |

Σ Bₖ=(953+42√6)/105.
p=⟨ψ|Pₒ|ψ⟩=(953+42√6)/2625=0.402239454932149897…
q=1−p=(1672−42√6)/2625.
Ω꜀=47/125; p−Ω꜀=(42√6−34)/2625>0.
η=(p−Ω꜀)/Ω꜀=(42√6−34)/987≈6.9785784394%.
The reference is maximally mixed occupancy, not a general quantum advantage benchmark.

## 4. Deterministic phase-matched amplification

In this section P denotes Pₒ, Q=I−P.
|g⟩=Pψ/√p; |b⟩=Qψ/√q; ψ=√p g+√q b; ⟨g|b⟩=0.
θ=arcsin√p; G=(2|ψ⟩⟨ψ|−I)(I−2P).
‖PGⁿψ‖²=sin²((2n+1)θ).
Since p>1/4, choose φ=2 arcsin(1/(2√p)), ζ=exp(iφ).
S₄₇=I+(ζ−1)P; Sψ=I+(ζ−1)|ψ⟩⟨ψ|; 𝒜=Sψ S₄₇.
Each phase operator is unitary, so 𝒜†𝒜=I.
Q𝒜ψ=√q[1+(ζ−1)(q+pζ)]b
=√q[ζ+p(ζ−1)²]b
=√q ζ[1−4p sin²(φ/2)]b=0.
Thus P𝒜ψ=𝒜ψ, ‖P𝒜ψ‖²=1, and Kₒ𝒜ψ=0. ∎

## 5. Evidence and scope

Exact rational 125×125 matrix construction and weighted projector identities independently recomputed with SymPy. Independent NumPy Hermitian eigendecomposition and statevector phase operations reproduced the occupancy and deterministic amplification. See receipt.json and validate.py. The amplification assumes access to the two phase operators; no hardware implementation or gate-complexity advantage is claimed. Lean/Coq compilation for this theorem has not been executed. The modular-sum support is not invariant under all coordinate permutations; the correct nine weight sectors appear above. Existing QVM and other instruments are unchanged.
