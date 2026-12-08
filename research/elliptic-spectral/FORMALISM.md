# Elliptic–Spectral Continuity Theorem
Nicholas Shane Kouns, DO · AIMS Research Institute · Mathematical City · 2026-12-08

## 1 · Finite-field group
p>3 prime, E(Fₚ): y²=x³+ax+b with 4a³+27b²≠0 mod p. Include 𝒪. For G of order n, 𝒢=⟨G⟩≅ℤ/nℤ. For distinct x coordinates, slope s=(Y−y)/(X−x); for doubling s=(3x²+a)/(2y). All operations are in Fₚ. Sum = (s²−x−X, s(x−x')−y); opposite points sum to 𝒪.

## 2 · Translation and Fourier modes
ℋ=ℂ[𝒢], U|jG⟩=|(j+1)G⟩, Uⁿ=I, U†=U⁻¹.
L=2I−U−U†=(I−U)†(I−U)⪰0.
ω=exp(2πi/n), |ϕₖ⟩=n⁻¹/²∑ⱼω⁻ᵏʲ|jG⟩.
Uϕₖ=ωᵏϕₖ, λₖ=2−ωᵏ−ω⁻ᵏ=4sin²(πk/n).
P₀=n⁻¹∑ⱼUʲ; Q₀=I−P₀; P₀²=P₀=P₀†, LP₀=0.
For n≥2, Γ=I−εL, 0<ε<2/λmax ⇒ Γᵗ→P₀.
ε⋆=2/(λmax+λmin⁺), ρ⋆=(λmax−λmin⁺)/(λmax+λmin⁺).
‖Γ⋆ᵗ−P₀‖₂=(ρ⋆)ᵗ for t≥1.

## 3 · Quinary exact contraction
E(F₇): y²=x³+x+1, G=(0,1), sequence 𝒪,(0,1),(2,5),(2,2),(0,6),𝒪.
σ(L)={0,(5−√5)/2,(5+√5)/2}; multiplicities 1,2,2.
L(L²−5L+5I)=0. ε⋆=2/5, Γ⋆=I−2L/5, ρ⋆=1/√5.
B=5I−2L, J=ones(5,5). B²=5I+4J; P₀=J/5.
Γ⋆²=P₀+Q₀/5 ⇒ Γ⋆²ᵐ=P₀+5⁻ᵐQ₀. ∎
This kernel has rank ONE, not 47.

## 4 · E₄₇ bridge
Choose the spin-2 weight basis m=−2,…,2 and identify |m⟩↦|ϕ_(m mod 5)⟩. This choice transports the SU(2) action; it is not determined by the bare group alone.
ℂ[𝒢³]≅V₂⊗³; dim=125. UΔ=U⊗U⊗U=exp(2πiJz,total/5).
C=(J₁+J₂+J₃)²; [C,UΔ]=0.
K=(C−6I)(C−30I), E₄₇=ker K=5V₂⊕2V₅.
P₄₇=C(C−2I)(C−12I)(C−20I)(C−31I)(C−42I)/1814400.
P₄₇²=P₄₇=P₄₇† in orthonormal basis; [P₄₇,UΔ]=0.
Each V₂ has one of each residue mod 5; V₅ has three zero weights modulo five and two of each other residue.
E₄₇=11χ₀⊕9χ₁⊕9χ₂⊕9χ₃⊕9χ₄.
E₇₈=14χ₀⊕16χ₁⊕16χ₂⊕16χ₃⊕16χ₄.
Γ_E=I−K²/99144 ⇒ ‖Γ_Eᵗ−P₄₇‖₂=(15/17)ᵗ (positive spectrum of K²: min 11664, max 186624).
The diagonal elliptic shift is a commuting symmetry, not the rank-47 selector. Independent translations need not preserve E₄₇.

## 5 · Quantum-register experiment
Encode 5 labels in 3 qubits; extend translation by identity on the unused 3 labels.
A=Γ⋆⊕0₃; S=√(I−A²); W=[[A,−S],[S,A]], W†W=I. This uses one ancilla (4 qubits total).
Postselect ancilla zero and reset it between applications; unnormalized branch Aᵗψ has cumulative probability ‖Aᵗψ‖².
For a valid group basis state, probability=1/5+4/(5·5ᵗ); error=√(4/5)·5⁻ᵗ/².
7-qubit packed carrier has 125 valid labels; the projector vanishes on 3 unused labels. The Python simulation transports the orthonormal Casimir projector into the group basis via Fourier⊗³. The browser computes the exact integer projector and simulates the 7-qubit state in the equivalent Fourier/spin basis.
A projector is not a deterministic unitary gate; projection probabilities are shown explicitly.

## 6 · Evidence
Run `python elliptic_spectral.py` (NumPy). Receipt records actual local rerun. Integer Casimir checks also rerun with Python arbitrary-precision integers. Browser code independently recomputes group law, exact projector and statevector witnesses. Numerical simulation is not physical quantum hardware; Lean/Coq not compiled for this theorem. This is a research-sized curve, not secure ECC or a discrete-log algorithm.
