# 𝔉₂ × 𝔄¹⁶ — 39 Quadratic Parity Constraints and Their Boolean Graph
Nicholas Shane Kouns · AIMS Research Institute · 2026-11-29

## Exact source and interpretation

The 39 polynomial generators are reconstructed from the complete [original OpenQASM source](aes_parity.qasm): each **z** gate is the linear monomial in its named qubit, each **cz** gate is the corresponding quadratic product, and the source comment `global phase -1 omitted` restores the parity constant **1**. The polynomial is over 𝔉₂ and addition is ⊕. QASM gate phases are interpreted as phase-oracle eigenvalues, with restored overall signs; these signs do not imply a hardware experiment.

Coordinates: (x₀,…,x₇,y₀,…,y₇) ∈ 𝔉₂¹⁶. Let I = ⟨q₁,…,q₃₉⟩ ⊂ 𝔉₂[x₀,…,x₇,y₀,…,y₇]. The finite Boolean point set is V(𝔉₂)={z ∈ 𝔉₂¹⁶: ∀i,qᵢ(z)=0}.

## I. All 39 reconstructed quadratic generators (complete)

**q01** = x₀ ⊕ x₂ ⊕ x₄ ⊕ y₁ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₄ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₁ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₃ ⊕ x₁·y₇ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·y₁ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·y₁ ⊕ x₃·y₆ ⊕ x₃·y₇ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₃ = 0

**q02** = 1 ⊕ x₂ ⊕ x₃ ⊕ x₄ ⊕ x₆ ⊕ x₇ ⊕ y₀ ⊕ y₃ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₁·x₂ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₄ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₆ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·y₂ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₅ = 0

**q03** = 1 ⊕ x₂ ⊕ x₅ ⊕ x₆ ⊕ y₀ ⊕ y₃ ⊕ y₅ ⊕ y₆ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·x₇ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₄ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₁ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₇ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₄·x₅ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₄·y₆ = 0

**q04** = x₁ ⊕ x₂ ⊕ x₄ ⊕ x₆ ⊕ x₇ ⊕ y₀ ⊕ y₂ ⊕ y₆ ⊕ x₀·x₁ ⊕ x₀·x₄ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₄ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·y₄ ⊕ x₁·y₆ ⊕ x₂·x₅ ⊕ x₂·x₇ ⊕ x₂·y₀ ⊕ x₂·y₁ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₃·x₄ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·x₇ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₄·y₇ = 0

**q05** = x₀ ⊕ x₅ ⊕ x₆ ⊕ x₇ ⊕ y₃ ⊕ y₄ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₄ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₇ ⊕ x₂·y₃ ⊕ x₂·y₆ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₀ ⊕ x₄·y₁ ⊕ x₄·y₄ ⊕ x₅·x₆ = 0

**q06** = x₁ ⊕ x₂ ⊕ x₃ ⊕ x₄ ⊕ x₅ ⊕ x₇ ⊕ y₁ ⊕ y₆ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₀ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·y₃ ⊕ x₁·y₄ ⊕ x₁·y₇ ⊕ x₂·x₄ ⊕ x₂·x₇ ⊕ x₂·y₂ ⊕ x₂·y₇ ⊕ x₃·x₅ ⊕ x₃·y₄ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₅·x₇ = 0

**q07** = 1 ⊕ x₁ ⊕ x₄ ⊕ x₆ ⊕ x₇ ⊕ y₂ ⊕ y₄ ⊕ y₅ ⊕ y₇ ⊕ x₀·x₂ ⊕ x₀·x₄ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₃ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₂·x₄ ⊕ x₂·x₆ ⊕ x₂·y₁ ⊕ x₂·y₂ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₃·x₅ ⊕ x₃·x₇ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₄·x₆ ⊕ x₄·y₀ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₅·y₀ = 0

**q08** = 1 ⊕ x₀ ⊕ x₁ ⊕ x₄ ⊕ x₆ ⊕ x₇ ⊕ y₀ ⊕ y₁ ⊕ y₂ ⊕ y₃ ⊕ y₄ ⊕ y₅ ⊕ y₇ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₄ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₆ ⊕ x₂·y₁ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₆ ⊕ x₃·y₀ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₄·y₀ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₅·y₁ = 0

**q09** = x₀ ⊕ x₁ ⊕ x₆ ⊕ x₇ ⊕ y₀ ⊕ y₄ ⊕ y₅ ⊕ x₀·y₁ ⊕ x₀·y₄ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₃ ⊕ x₁·y₇ ⊕ x₂·y₄ ⊕ x₂·y₇ ⊕ x₃·y₁ ⊕ x₃·y₂ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₄·y₀ ⊕ x₄·y₂ ⊕ x₅·y₂ = 0

**q10** = 1 ⊕ x₀ ⊕ x₁ ⊕ x₃ ⊕ x₄ ⊕ x₅ ⊕ x₇ ⊕ y₁ ⊕ y₂ ⊕ y₃ ⊕ y₅ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₁ ⊕ x₀·x₃ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₄ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·y₂ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₁ ⊕ x₃·y₂ ⊕ x₃·y₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₄ ⊕ x₅·y₃ = 0

**q11** = x₅ ⊕ y₁ ⊕ y₅ ⊕ x₀·x₂ ⊕ x₀·x₄ ⊕ x₀·x₅ ⊕ x₀·x₇ ⊕ x₀·y₂ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₄ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·y₁ ⊕ x₂·y₃ ⊕ x₂·y₆ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₂ ⊕ x₃·y₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₅·y₄ = 0

**q12** = x₁ ⊕ x₃ ⊕ x₄ ⊕ y₁ ⊕ y₂ ⊕ y₄ ⊕ y₆ ⊕ x₀·y₂ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₃ ⊕ x₁·y₄ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₂·y₀ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·y₀ ⊕ x₃·y₃ ⊕ x₃·y₇ ⊕ x₄·y₁ ⊕ x₄·y₄ ⊕ x₅·y₅ = 0

**q13** = x₃ ⊕ x₆ ⊕ y₀ ⊕ y₁ ⊕ y₄ ⊕ y₇ ⊕ x₀·x₁ ⊕ x₀·x₄ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₁·x₂ ⊕ x₁·x₄ ⊕ x₁·y₀ ⊕ x₁·y₂ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₅ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₆ ⊕ x₃·y₀ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₅·y₆ = 0

**q14** = x₁ ⊕ x₂ ⊕ x₃ ⊕ x₄ ⊕ x₅ ⊕ x₆ ⊕ x₇ ⊕ y₀ ⊕ y₁ ⊕ y₂ ⊕ y₇ ⊕ x₀·x₁ ⊕ x₀·x₄ ⊕ x₀·x₇ ⊕ x₀·y₀ ⊕ x₀·y₃ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₆ ⊕ x₁·y₁ ⊕ x₁·y₄ ⊕ x₂·x₃ ⊕ x₂·x₇ ⊕ x₂·y₁ ⊕ x₂·y₃ ⊕ x₂·y₅ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₄ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·y₁ ⊕ x₄·y₄ ⊕ x₅·y₇ = 0

**q15** = 1 ⊕ x₀ ⊕ x₁ ⊕ x₂ ⊕ x₆ ⊕ y₄ ⊕ y₆ ⊕ x₀·x₁ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₃ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₀ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₄ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·x₇ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·y₂ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₄·y₀ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₆·x₇ = 0

**q16** = x₀ ⊕ x₃ ⊕ x₄ ⊕ x₅ ⊕ y₀ ⊕ y₆ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₄ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₂ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₇ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₆ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₂ ⊕ x₃·y₄ ⊕ x₄·x₅ ⊕ x₄·y₂ ⊕ x₆·y₀ = 0

**q17** = 1 ⊕ x₀ ⊕ x₁ ⊕ x₃ ⊕ x₄ ⊕ x₆ ⊕ y₀ ⊕ y₁ ⊕ y₃ ⊕ y₄ ⊕ y₆ ⊕ x₀·x₃ ⊕ x₀·x₄ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₇ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₆ ⊕ x₂·x₄ ⊕ x₂·x₇ ⊕ x₂·y₃ ⊕ x₂·y₅ ⊕ x₂·y₇ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·y₁ ⊕ x₃·y₂ ⊕ x₃·y₄ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₀ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₆·y₁ = 0

**q18** = 1 ⊕ x₀ ⊕ x₂ ⊕ x₅ ⊕ x₇ ⊕ y₁ ⊕ y₂ ⊕ y₃ ⊕ y₅ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₁ ⊕ x₀·x₄ ⊕ x₀·x₇ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₆ ⊕ x₁·y₀ ⊕ x₁·y₃ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₇ ⊕ x₂·y₀ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₃·x₄ ⊕ x₃·x₇ ⊕ x₃·y₁ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·y₁ ⊕ x₆·y₂ = 0

**q19** = 1 ⊕ x₀ ⊕ x₁ ⊕ x₂ ⊕ x₄ ⊕ x₅ ⊕ x₆ ⊕ y₀ ⊕ y₁ ⊕ y₄ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·y₁ ⊕ x₁·y₅ ⊕ x₁·y₇ ⊕ x₂·x₇ ⊕ x₂·y₁ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₇ ⊕ x₃·y₁ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·x₇ ⊕ x₄·y₁ ⊕ x₆·y₃ = 0

**q20** = 1 ⊕ x₀ ⊕ x₂ ⊕ x₅ ⊕ x₆ ⊕ y₀ ⊕ y₂ ⊕ y₃ ⊕ x₀·x₂ ⊕ x₀·x₄ ⊕ x₀·x₅ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₆ ⊕ x₁·y₁ ⊕ x₁·y₄ ⊕ x₁·y₅ ⊕ x₁·y₇ ⊕ x₂·x₄ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₀ ⊕ x₂·y₁ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₄ ⊕ x₆·y₄ = 0

**q21** = 1 ⊕ x₀ ⊕ x₄ ⊕ x₅ ⊕ y₀ ⊕ y₂ ⊕ y₄ ⊕ y₅ ⊕ y₆ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₃ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₄ ⊕ x₁·y₇ ⊕ x₂·y₀ ⊕ x₂·y₂ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₄·y₁ ⊕ x₆·y₅ = 0

**q22** = x₁ ⊕ x₄ ⊕ x₇ ⊕ y₀ ⊕ y₂ ⊕ y₃ ⊕ y₄ ⊕ y₅ ⊕ x₀·x₂ ⊕ x₀·x₄ ⊕ x₀·x₅ ⊕ x₀·x₇ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·y₀ ⊕ x₁·y₄ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·y₂ ⊕ x₂·y₅ ⊕ x₂·y₇ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₃ ⊕ x₃·y₆ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₄ ⊕ x₆·y₆ = 0

**q23** = 1 ⊕ x₀ ⊕ x₃ ⊕ x₄ ⊕ y₀ ⊕ y₁ ⊕ y₅ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₅ ⊕ x₀·y₁ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₄ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₃ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·y₀ ⊕ x₂·y₂ ⊕ x₂·y₄ ⊕ x₃·x₄ ⊕ x₃·y₀ ⊕ x₃·y₁ ⊕ x₃·y₃ ⊕ x₃·y₅ ⊕ x₄·x₇ ⊕ x₄·y₀ ⊕ x₄·y₁ ⊕ x₆·y₇ = 0

**q24** = x₀ ⊕ x₅ ⊕ x₆ ⊕ y₂ ⊕ y₃ ⊕ y₄ ⊕ y₇ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₁·x₂ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₆ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₆ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·y₀ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₅ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₇·y₀ = 0

**q25** = 1 ⊕ x₀ ⊕ x₁ ⊕ x₂ ⊕ x₅ ⊕ y₂ ⊕ y₃ ⊕ y₄ ⊕ y₅ ⊕ y₇ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₂ ⊕ x₀·y₅ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₁ ⊕ x₁·y₇ ⊕ x₂·x₆ ⊕ x₂·y₁ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₆ ⊕ x₃·x₄ ⊕ x₃·x₆ ⊕ x₃·y₀ ⊕ x₃·y₁ ⊕ x₃·y₄ ⊕ x₃·y₆ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₇·y₁ = 0

**q26** = x₀ ⊕ x₁ ⊕ x₃ ⊕ y₄ ⊕ y₅ ⊕ y₆ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₆ ⊕ x₀·x₇ ⊕ x₀·y₃ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·y₀ ⊕ x₁·y₄ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₀ ⊕ x₂·y₂ ⊕ x₂·y₄ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·y₁ ⊕ x₃·y₂ ⊕ x₃·y₅ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₇·y₂ = 0

**q27** = x₁ ⊕ x₃ ⊕ x₅ ⊕ x₆ ⊕ x₇ ⊕ y₀ ⊕ y₂ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₄ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·x₇ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₅ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₀ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₆ ⊕ x₃·x₇ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₄·x₅ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₇·y₃ = 0

**q28** = x₇ ⊕ y₄ ⊕ y₇ ⊕ x₀·x₂ ⊕ x₀·x₄ ⊕ x₀·x₅ ⊕ x₀·y₁ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₆ ⊕ x₁·y₀ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₄ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₇·y₄ = 0

**q29** = x₀ ⊕ x₂ ⊕ x₃ ⊕ x₆ ⊕ y₀ ⊕ y₂ ⊕ y₄ ⊕ y₅ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·y₂ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·y₄ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₅ ⊕ x₃·y₇ ⊕ x₄·x₆ ⊕ x₄·y₀ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ x₇·y₅ = 0

**q30** = 1 ⊕ x₁ ⊕ x₂ ⊕ x₃ ⊕ y₂ ⊕ y₃ ⊕ y₄ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₃ ⊕ x₀·x₄ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₁ ⊕ x₁·y₂ ⊕ x₁·y₄ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·y₂ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₃ ⊕ x₃·y₅ ⊕ x₃·y₇ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₇·y₆ = 0

**q31** = x₁ ⊕ x₂ ⊕ x₃ ⊕ x₄ ⊕ x₆ ⊕ y₀ ⊕ y₂ ⊕ y₆ ⊕ x₀·x₁ ⊕ x₀·x₄ ⊕ x₀·y₁ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₄ ⊕ x₁·y₀ ⊕ x₁·y₂ ⊕ x₁·y₄ ⊕ x₁·y₆ ⊕ x₂·x₅ ⊕ x₂·y₁ ⊕ x₂·y₂ ⊕ x₂·y₅ ⊕ x₃·x₆ ⊕ x₃·y₂ ⊕ x₃·y₄ ⊕ x₃·y₆ ⊕ x₄·y₀ ⊕ x₄·y₄ ⊕ x₇·y₇ = 0

**q32** = 1 ⊕ x₀ ⊕ x₁ ⊕ x₂ ⊕ x₃ ⊕ x₄ ⊕ x₅ ⊕ x₆ ⊕ y₀ ⊕ y₃ ⊕ y₄ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₆ ⊕ x₀·y₁ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·x₇ ⊕ x₁·y₁ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₂·y₇ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₂ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ y₀·y₁ ⊕ y₀·y₂ ⊕ y₀·y₄ ⊕ y₀·y₅ ⊕ y₀·y₇ ⊕ y₁·y₃ ⊕ y₁·y₅ ⊕ y₁·y₆ ⊕ y₁·y₇ ⊕ y₂·y₃ ⊕ y₂·y₆ ⊕ y₂·y₇ ⊕ y₃·y₄ = 0

**q33** = x₁ ⊕ x₄ ⊕ y₂ ⊕ y₃ ⊕ x₀·x₅ ⊕ x₀·x₆ ⊕ x₀·y₁ ⊕ x₀·y₃ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₄ ⊕ x₁·x₅ ⊕ x₁·x₆ ⊕ x₁·y₂ ⊕ x₁·y₅ ⊕ x₂·x₇ ⊕ x₂·y₀ ⊕ x₂·y₁ ⊕ x₂·y₃ ⊕ x₂·y₅ ⊕ x₂·y₆ ⊕ x₃·x₄ ⊕ x₃·x₇ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·x₇ ⊕ x₄·y₀ ⊕ x₄·y₂ ⊕ y₀·y₂ ⊕ y₀·y₃ ⊕ y₀·y₄ ⊕ y₁·y₂ ⊕ y₁·y₅ ⊕ y₁·y₆ ⊕ y₁·y₇ ⊕ y₂·y₃ ⊕ y₂·y₄ ⊕ y₂·y₇ ⊕ y₃·y₅ = 0

**q34** = 1 ⊕ x₁ ⊕ x₂ ⊕ x₃ ⊕ x₄ ⊕ y₂ ⊕ y₆ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₅ ⊕ x₀·x₇ ⊕ x₀·y₁ ⊕ x₀·y₅ ⊕ x₁·x₃ ⊕ x₁·y₀ ⊕ x₁·y₁ ⊕ x₁·y₃ ⊕ x₁·y₄ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₃ ⊕ x₂·x₄ ⊕ x₂·x₆ ⊕ x₂·y₀ ⊕ x₂·y₂ ⊕ x₂·y₆ ⊕ x₃·x₅ ⊕ x₃·x₇ ⊕ x₃·y₂ ⊕ x₃·y₄ ⊕ x₃·y₆ ⊕ x₃·y₇ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₂ ⊕ y₀·y₁ ⊕ y₀·y₃ ⊕ y₀·y₄ ⊕ y₀·y₅ ⊕ y₀·y₆ ⊕ y₁·y₄ ⊕ y₁·y₅ ⊕ y₁·y₇ ⊕ y₂·y₃ ⊕ y₂·y₅ ⊕ y₃·y₆ ⊕ y₃·y₇ ⊕ y₄·y₅ = 0

**q35** = 1 ⊕ x₀ ⊕ x₂ ⊕ x₃ ⊕ x₄ ⊕ x₆ ⊕ x₇ ⊕ y₁ ⊕ y₂ ⊕ y₃ ⊕ y₄ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₆ ⊕ x₀·y₄ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·y₁ ⊕ x₁·y₂ ⊕ x₁·y₃ ⊕ x₁·y₅ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·y₁ ⊕ x₂·y₄ ⊕ x₂·y₅ ⊕ x₂·y₇ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₁ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₃·y₆ ⊕ x₃·y₇ ⊕ x₄·x₆ ⊕ x₄·y₀ ⊕ x₄·y₂ ⊕ y₀·y₂ ⊕ y₀·y₃ ⊕ y₀·y₄ ⊕ y₀·y₅ ⊕ y₀·y₆ ⊕ y₀·y₇ ⊕ y₁·y₂ ⊕ y₁·y₃ ⊕ y₁·y₆ ⊕ y₂·y₃ ⊕ y₂·y₆ ⊕ y₄·y₆ = 0

**q36** = 1 ⊕ x₁ ⊕ x₄ ⊕ y₀ ⊕ y₃ ⊕ y₅ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₅ ⊕ x₀·y₁ ⊕ x₀·y₃ ⊕ x₀·y₄ ⊕ x₁·x₄ ⊕ x₁·x₆ ⊕ x₁·y₀ ⊕ x₁·y₄ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·y₁ ⊕ x₃·y₂ ⊕ x₃·y₃ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₃·y₇ ⊕ x₄·x₅ ⊕ x₄·x₆ ⊕ x₄·x₇ ⊕ x₄·y₀ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ x₄·y₄ ⊕ y₀·y₃ ⊕ y₀·y₄ ⊕ y₀·y₇ ⊕ y₁·y₂ ⊕ y₁·y₃ ⊕ y₁·y₅ ⊕ y₂·y₃ ⊕ y₂·y₄ ⊕ y₂·y₅ ⊕ y₂·y₆ ⊕ y₃·y₆ ⊕ y₄·y₇ = 0

**q37** = 1 ⊕ x₁ ⊕ x₃ ⊕ x₄ ⊕ x₆ ⊕ y₆ ⊕ y₇ ⊕ x₀·x₃ ⊕ x₀·x₄ ⊕ x₀·x₇ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₄ ⊕ x₀·y₅ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₃ ⊕ x₁·x₆ ⊕ x₁·x₇ ⊕ x₁·y₁ ⊕ x₁·y₃ ⊕ x₁·y₆ ⊕ x₁·y₇ ⊕ x₂·x₄ ⊕ x₂·y₀ ⊕ x₂·y₂ ⊕ x₂·y₃ ⊕ x₂·y₅ ⊕ x₂·y₇ ⊕ x₃·x₄ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₁ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₃·y₇ ⊕ x₄·x₆ ⊕ x₄·y₀ ⊕ y₀·y₂ ⊕ y₀·y₄ ⊕ y₀·y₅ ⊕ y₀·y₆ ⊕ y₀·y₇ ⊕ y₁·y₂ ⊕ y₁·y₄ ⊕ y₁·y₆ ⊕ y₂·y₅ ⊕ y₂·y₇ ⊕ y₃·y₆ ⊕ y₅·y₆ = 0

**q38** = 1 ⊕ x₃ ⊕ x₄ ⊕ x₆ ⊕ y₀ ⊕ y₂ ⊕ x₀·x₁ ⊕ x₀·x₂ ⊕ x₀·x₆ ⊕ x₀·y₀ ⊕ x₀·y₁ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₆ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₅ ⊕ x₁·y₁ ⊕ x₁·y₅ ⊕ x₁·y₆ ⊕ x₂·x₄ ⊕ x₂·x₅ ⊕ x₂·x₆ ⊕ x₂·y₀ ⊕ x₂·y₁ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₇ ⊕ x₃·x₅ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₄ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₄·x₆ ⊕ x₄·y₀ ⊕ x₄·y₁ ⊕ x₄·y₂ ⊕ y₀·y₁ ⊕ y₀·y₂ ⊕ y₀·y₃ ⊕ y₀·y₄ ⊕ y₀·y₆ ⊕ y₀·y₇ ⊕ y₁·y₂ ⊕ y₁·y₄ ⊕ y₁·y₅ ⊕ y₁·y₆ ⊕ y₂·y₇ ⊕ y₃·y₆ ⊕ y₃·y₇ ⊕ y₅·y₇ = 0

**q39** = x₀ ⊕ x₂ ⊕ x₅ ⊕ x₇ ⊕ y₀ ⊕ y₁ ⊕ y₃ ⊕ y₄ ⊕ y₇ ⊕ x₀·x₂ ⊕ x₀·x₃ ⊕ x₀·x₅ ⊕ x₀·x₇ ⊕ x₀·y₂ ⊕ x₀·y₃ ⊕ x₀·y₄ ⊕ x₀·y₆ ⊕ x₀·y₇ ⊕ x₁·x₂ ⊕ x₁·x₃ ⊕ x₁·x₇ ⊕ x₁·y₀ ⊕ x₁·y₃ ⊕ x₁·y₅ ⊕ x₂·x₆ ⊕ x₂·x₇ ⊕ x₂·y₃ ⊕ x₂·y₄ ⊕ x₂·y₆ ⊕ x₃·x₆ ⊕ x₃·x₇ ⊕ x₃·y₀ ⊕ x₃·y₃ ⊕ x₃·y₅ ⊕ x₃·y₆ ⊕ x₄·x₅ ⊕ x₄·x₇ ⊕ x₄·y₀ ⊕ x₄·y₄ ⊕ y₀·y₁ ⊕ y₀·y₂ ⊕ y₀·y₅ ⊕ y₁·y₄ ⊕ y₁·y₅ ⊕ y₁·y₆ ⊕ y₂·y₅ ⊕ y₂·y₇ ⊕ y₃·y₇ ⊕ y₆·y₇ = 0

## II. Exhaustive Boolean rational-point results

| Quantity | Full V(𝔉₂) | V(𝔉₂)∩{x₀=0} |
|---|---:|---:|
| Points | 256 | 128 |
| Free x-bits | 8 | 7 |
| Affine hull dimension | 16 | 15 |
| Weight range | 3–14 | 3–13 |
| Mean weight | 8 | 7.2734375 |
| Boolean function output degrees | (7,7,7,7,7,7,7,7) | (6,6,7,6,6,6,6,6) |

Full weight histogram: {"3":5,"4":5,"5":16,"6":35,"7":40,"8":49,"9":49,"10":32,"11":15,"12":7,"13":1,"14":2}.

x₀=0 weight histogram: {"3":4,"4":3,"5":14,"6":27,"7":23,"8":25,"9":16,"10":10,"11":3,"12":2,"13":1}.

The condition x₀=0 is **additional**; it is not implied by the 39 quadrics alone. The original 128-point, 15-dimensional result refers to that hyperplane slice; the original description of the full variety as a 128-point quadratic Boolean graph must be amended accordingly.

Every x ∈ 𝔉₂⁸ uniquely determines y ∈ 𝔉₂⁸ in the full 256-point set, giving a function F:𝔉₂⁸→𝔉₂⁸. Restricting x₀=0 yields f:𝔉₂⁷→𝔉₂⁸. Although the defining equations have degree ≤2, these output functions have **algebraic degree 7**, not degree 2.

## III. Explicit algebraic normal forms on x₀=0 (complete)

Every component is written uniquely as the XOR of square-free monomials in x₁,…,x₇. ANF coefficients were computed by the Boolean Möbius transform over all 128 inputs.

**f₀(x₁,…,x₇)** = 1 ⊕ x₂ ⊕ x₁·x₂ ⊕ x₃ ⊕ x₁·x₃ ⊕ x₂·x₃ ⊕ x₁·x₂·x₃ ⊕ x₄ ⊕ x₁·x₄ ⊕ x₂·x₄ ⊕ x₁·x₂·x₄ ⊕ x₁·x₃·x₄ ⊕ x₂·x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₁·x₆ ⊕ x₂·x₆ ⊕ x₁·x₂·x₆ ⊕ x₁·x₂·x₃·x₆ ⊕ x₄·x₆ ⊕ x₁·x₄·x₆ ⊕ x₁·x₂·x₄·x₆ ⊕ x₁·x₃·x₄·x₆ ⊕ x₅·x₆ ⊕ x₁·x₅·x₆ ⊕ x₂·x₅·x₆ ⊕ x₁·x₂·x₃·x₅·x₆ ⊕ x₄·x₅·x₆ ⊕ x₁·x₄·x₅·x₆ ⊕ x₂·x₄·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₂·x₃·x₄·x₅·x₆ ⊕ x₂·x₇ ⊕ x₁·x₃·x₇ ⊕ x₂·x₃·x₇ ⊕ x₁·x₂·x₃·x₇ ⊕ x₂·x₄·x₇ ⊕ x₁·x₂·x₄·x₇ ⊕ x₃·x₄·x₇ ⊕ x₅·x₇ ⊕ x₂·x₅·x₇ ⊕ x₃·x₅·x₇ ⊕ x₂·x₃·x₅·x₇ ⊕ x₁·x₂·x₃·x₅·x₇ ⊕ x₁·x₄·x₅·x₇ ⊕ x₂·x₄·x₅·x₇ ⊕ x₁·x₃·x₄·x₅·x₇ ⊕ x₂·x₃·x₄·x₅·x₇ ⊕ x₆·x₇ ⊕ x₂·x₆·x₇ ⊕ x₁·x₂·x₆·x₇ ⊕ x₃·x₆·x₇ ⊕ x₁·x₃·x₆·x₇ ⊕ x₂·x₃·x₆·x₇ ⊕ x₁·x₂·x₄·x₆·x₇ ⊕ x₁·x₂·x₃·x₄·x₆·x₇ ⊕ x₅·x₆·x₇ ⊕ x₁·x₅·x₆·x₇ ⊕ x₁·x₂·x₅·x₆·x₇ ⊕ x₃·x₅·x₆·x₇ ⊕ x₂·x₄·x₅·x₆·x₇ ⊕ x₁·x₂·x₄·x₅·x₆·x₇ ⊕ x₁·x₃·x₄·x₅·x₆·x₇ ⊕ x₂·x₃·x₄·x₅·x₆·x₇

**f₁(x₁,…,x₇)** = 1 ⊕ x₃ ⊕ x₁·x₃ ⊕ x₂·x₃ ⊕ x₁·x₂·x₃ ⊕ x₁·x₄ ⊕ x₁·x₂·x₄ ⊕ x₁·x₃·x₄ ⊕ x₂·x₃·x₄ ⊕ x₁·x₃·x₅ ⊕ x₂·x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₄·x₅ ⊕ x₁·x₃·x₄·x₅ ⊕ x₂·x₃·x₄·x₅ ⊕ x₆ ⊕ x₂·x₆ ⊕ x₁·x₃·x₆ ⊕ x₂·x₃·x₆ ⊕ x₄·x₆ ⊕ x₃·x₄·x₆ ⊕ x₁·x₂·x₃·x₄·x₆ ⊕ x₁·x₅·x₆ ⊕ x₁·x₂·x₅·x₆ ⊕ x₃·x₅·x₆ ⊕ x₁·x₃·x₅·x₆ ⊕ x₁·x₂·x₃·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₃·x₄·x₅·x₆ ⊕ x₁·x₃·x₄·x₅·x₆ ⊕ x₁·x₂·x₃·x₄·x₅·x₆ ⊕ x₇ ⊕ x₁·x₇ ⊕ x₂·x₇ ⊕ x₃·x₇ ⊕ x₁·x₃·x₇ ⊕ x₁·x₄·x₇ ⊕ x₁·x₂·x₄·x₇ ⊕ x₃·x₄·x₇ ⊕ x₁·x₃·x₄·x₇ ⊕ x₂·x₃·x₄·x₇ ⊕ x₂·x₅·x₇ ⊕ x₁·x₂·x₅·x₇ ⊕ x₃·x₅·x₇ ⊕ x₁·x₃·x₅·x₇ ⊕ x₂·x₃·x₅·x₇ ⊕ x₁·x₄·x₅·x₇ ⊕ x₂·x₄·x₅·x₇ ⊕ x₃·x₄·x₅·x₇ ⊕ x₁·x₃·x₄·x₅·x₇ ⊕ x₂·x₃·x₄·x₅·x₇ ⊕ x₂·x₆·x₇ ⊕ x₁·x₂·x₆·x₇ ⊕ x₃·x₆·x₇ ⊕ x₁·x₄·x₆·x₇ ⊕ x₂·x₄·x₆·x₇ ⊕ x₃·x₄·x₆·x₇ ⊕ x₂·x₃·x₄·x₆·x₇ ⊕ x₁·x₂·x₃·x₄·x₆·x₇ ⊕ x₅·x₆·x₇ ⊕ x₁·x₂·x₃·x₅·x₆·x₇ ⊕ x₂·x₄·x₅·x₆·x₇ ⊕ x₁·x₃·x₄·x₅·x₆·x₇

**f₂(x₁,…,x₇)** = x₁ ⊕ x₂·x₃ ⊕ x₁·x₄ ⊕ x₁·x₂·x₄ ⊕ x₃·x₄ ⊕ x₁·x₃·x₄ ⊕ x₂·x₃·x₄ ⊕ x₁·x₂·x₃·x₄ ⊕ x₅ ⊕ x₁·x₂·x₅ ⊕ x₁·x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₁·x₄·x₅ ⊕ x₂·x₄·x₅ ⊕ x₃·x₄·x₅ ⊕ x₁·x₂·x₃·x₄·x₅ ⊕ x₁·x₂·x₆ ⊕ x₂·x₃·x₆ ⊕ x₁·x₂·x₃·x₆ ⊕ x₃·x₄·x₆ ⊕ x₂·x₃·x₄·x₆ ⊕ x₁·x₂·x₃·x₄·x₆ ⊕ x₅·x₆ ⊕ x₁·x₅·x₆ ⊕ x₃·x₅·x₆ ⊕ x₂·x₃·x₅·x₆ ⊕ x₂·x₄·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₃·x₄·x₅·x₆ ⊕ x₁·x₃·x₄·x₅·x₆ ⊕ x₇ ⊕ x₁·x₂·x₇ ⊕ x₁·x₃·x₇ ⊕ x₂·x₃·x₇ ⊕ x₄·x₇ ⊕ x₁·x₄·x₇ ⊕ x₁·x₂·x₄·x₇ ⊕ x₂·x₃·x₄·x₇ ⊕ x₁·x₅·x₇ ⊕ x₁·x₂·x₅·x₇ ⊕ x₁·x₃·x₅·x₇ ⊕ x₁·x₄·x₅·x₇ ⊕ x₂·x₄·x₅·x₇ ⊕ x₁·x₂·x₄·x₅·x₇ ⊕ x₁·x₂·x₃·x₄·x₅·x₇ ⊕ x₆·x₇ ⊕ x₂·x₆·x₇ ⊕ x₁·x₂·x₆·x₇ ⊕ x₁·x₃·x₆·x₇ ⊕ x₁·x₂·x₃·x₆·x₇ ⊕ x₄·x₆·x₇ ⊕ x₂·x₄·x₆·x₇ ⊕ x₁·x₂·x₄·x₆·x₇ ⊕ x₁·x₃·x₄·x₆·x₇ ⊕ x₂·x₃·x₄·x₆·x₇ ⊕ x₁·x₂·x₃·x₄·x₆·x₇ ⊕ x₁·x₅·x₆·x₇ ⊕ x₂·x₅·x₆·x₇ ⊕ x₃·x₅·x₆·x₇ ⊕ x₁·x₃·x₅·x₆·x₇ ⊕ x₂·x₃·x₅·x₆·x₇ ⊕ x₄·x₅·x₆·x₇ ⊕ x₁·x₄·x₅·x₆·x₇ ⊕ x₃·x₄·x₅·x₆·x₇ ⊕ x₂·x₃·x₄·x₅·x₆·x₇ ⊕ x₁·x₂·x₃·x₄·x₅·x₆·x₇

**f₃(x₁,…,x₇)** = x₁·x₂ ⊕ x₂·x₃ ⊕ x₁·x₂·x₃ ⊕ x₄ ⊕ x₁·x₃·x₄ ⊕ x₂·x₃·x₄ ⊕ x₁·x₂·x₅ ⊕ x₂·x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₄·x₅ ⊕ x₂·x₄·x₅ ⊕ x₁·x₂·x₄·x₅ ⊕ x₁·x₃·x₄·x₅ ⊕ x₂·x₃·x₄·x₅ ⊕ x₆ ⊕ x₁·x₂·x₆ ⊕ x₃·x₆ ⊕ x₁·x₂·x₃·x₆ ⊕ x₁·x₃·x₄·x₆ ⊕ x₅·x₆ ⊕ x₁·x₅·x₆ ⊕ x₃·x₅·x₆ ⊕ x₁·x₃·x₅·x₆ ⊕ x₁·x₂·x₃·x₅·x₆ ⊕ x₁·x₄·x₅·x₆ ⊕ x₂·x₄·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₃·x₄·x₅·x₆ ⊕ x₂·x₃·x₄·x₅·x₆ ⊕ x₁·x₂·x₃·x₄·x₅·x₆ ⊕ x₇ ⊕ x₁·x₇ ⊕ x₁·x₂·x₇ ⊕ x₃·x₇ ⊕ x₂·x₃·x₇ ⊕ x₁·x₂·x₃·x₇ ⊕ x₁·x₂·x₄·x₇ ⊕ x₃·x₄·x₇ ⊕ x₁·x₃·x₄·x₇ ⊕ x₅·x₇ ⊕ x₂·x₅·x₇ ⊕ x₁·x₂·x₅·x₇ ⊕ x₃·x₅·x₇ ⊕ x₁·x₄·x₅·x₇ ⊕ x₂·x₄·x₅·x₇ ⊕ x₂·x₃·x₄·x₅·x₇ ⊕ x₁·x₂·x₃·x₄·x₅·x₇ ⊕ x₆·x₇ ⊕ x₁·x₂·x₆·x₇ ⊕ x₁·x₄·x₆·x₇ ⊕ x₂·x₄·x₆·x₇ ⊕ x₃·x₄·x₆·x₇ ⊕ x₁·x₃·x₄·x₆·x₇ ⊕ x₁·x₂·x₃·x₄·x₆·x₇ ⊕ x₅·x₆·x₇ ⊕ x₁·x₅·x₆·x₇ ⊕ x₁·x₂·x₅·x₆·x₇ ⊕ x₃·x₅·x₆·x₇ ⊕ x₁·x₃·x₅·x₆·x₇ ⊕ x₁·x₂·x₃·x₅·x₆·x₇ ⊕ x₄·x₅·x₆·x₇ ⊕ x₂·x₄·x₅·x₆·x₇ ⊕ x₁·x₂·x₄·x₅·x₆·x₇ ⊕ x₃·x₄·x₅·x₆·x₇ ⊕ x₂·x₃·x₄·x₅·x₆·x₇

**f₄(x₁,…,x₇)** = x₁ ⊕ x₂ ⊕ x₃ ⊕ x₂·x₃ ⊕ x₁·x₄ ⊕ x₁·x₂·x₄ ⊕ x₃·x₄ ⊕ x₂·x₃·x₄ ⊕ x₁·x₂·x₃·x₄ ⊕ x₅ ⊕ x₁·x₅ ⊕ x₂·x₅ ⊕ x₃·x₅ ⊕ x₁·x₃·x₅ ⊕ x₂·x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₄·x₅ ⊕ x₁·x₄·x₅ ⊕ x₂·x₄·x₅ ⊕ x₃·x₄·x₅ ⊕ x₁·x₃·x₄·x₅ ⊕ x₁·x₆ ⊕ x₂·x₃·x₆ ⊕ x₄·x₆ ⊕ x₁·x₂·x₄·x₆ ⊕ x₃·x₄·x₆ ⊕ x₁·x₂·x₃·x₄·x₆ ⊕ x₂·x₅·x₆ ⊕ x₃·x₅·x₆ ⊕ x₂·x₃·x₅·x₆ ⊕ x₁·x₂·x₃·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₁·x₃·x₄·x₅·x₆ ⊕ x₂·x₃·x₄·x₅·x₆ ⊕ x₁·x₂·x₃·x₄·x₅·x₆ ⊕ x₃·x₇ ⊕ x₂·x₄·x₇ ⊕ x₃·x₄·x₇ ⊕ x₁·x₃·x₄·x₇ ⊕ x₂·x₃·x₄·x₇ ⊕ x₅·x₇ ⊕ x₁·x₅·x₇ ⊕ x₁·x₂·x₅·x₇ ⊕ x₃·x₅·x₇ ⊕ x₂·x₃·x₅·x₇ ⊕ x₁·x₂·x₃·x₅·x₇ ⊕ x₄·x₅·x₇ ⊕ x₁·x₂·x₄·x₅·x₇ ⊕ x₃·x₄·x₅·x₇ ⊕ x₁·x₃·x₄·x₅·x₇ ⊕ x₂·x₃·x₄·x₅·x₇ ⊕ x₁·x₂·x₃·x₄·x₅·x₇ ⊕ x₆·x₇ ⊕ x₁·x₆·x₇ ⊕ x₂·x₆·x₇ ⊕ x₁·x₂·x₆·x₇ ⊕ x₃·x₆·x₇ ⊕ x₄·x₆·x₇ ⊕ x₃·x₄·x₆·x₇ ⊕ x₂·x₃·x₄·x₆·x₇ ⊕ x₁·x₂·x₃·x₄·x₆·x₇ ⊕ x₅·x₆·x₇ ⊕ x₁·x₂·x₅·x₆·x₇ ⊕ x₃·x₅·x₆·x₇ ⊕ x₁·x₃·x₅·x₆·x₇ ⊕ x₁·x₂·x₃·x₅·x₆·x₇ ⊕ x₁·x₄·x₅·x₆·x₇ ⊕ x₂·x₄·x₅·x₆·x₇ ⊕ x₃·x₄·x₅·x₆·x₇

**f₅(x₁,…,x₇)** = 1 ⊕ x₄ ⊕ x₂·x₄ ⊕ x₁·x₂·x₄ ⊕ x₃·x₄ ⊕ x₁·x₅ ⊕ x₁·x₂·x₅ ⊕ x₁·x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₂·x₄·x₅ ⊕ x₁·x₂·x₄·x₅ ⊕ x₃·x₄·x₅ ⊕ x₂·x₃·x₄·x₅ ⊕ x₆ ⊕ x₁·x₆ ⊕ x₁·x₂·x₆ ⊕ x₁·x₃·x₆ ⊕ x₂·x₃·x₆ ⊕ x₁·x₂·x₃·x₆ ⊕ x₄·x₆ ⊕ x₁·x₄·x₆ ⊕ x₁·x₃·x₄·x₆ ⊕ x₂·x₃·x₄·x₆ ⊕ x₁·x₂·x₃·x₄·x₆ ⊕ x₁·x₅·x₆ ⊕ x₁·x₃·x₅·x₆ ⊕ x₂·x₃·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₃·x₄·x₅·x₆ ⊕ x₁·x₃·x₄·x₅·x₆ ⊕ x₂·x₃·x₄·x₅·x₆ ⊕ x₇ ⊕ x₁·x₃·x₇ ⊕ x₂·x₃·x₇ ⊕ x₁·x₄·x₇ ⊕ x₂·x₄·x₇ ⊕ x₁·x₂·x₄·x₇ ⊕ x₁·x₃·x₄·x₇ ⊕ x₂·x₃·x₄·x₇ ⊕ x₁·x₂·x₃·x₄·x₇ ⊕ x₅·x₇ ⊕ x₁·x₅·x₇ ⊕ x₂·x₅·x₇ ⊕ x₃·x₅·x₇ ⊕ x₁·x₃·x₅·x₇ ⊕ x₄·x₅·x₇ ⊕ x₁·x₄·x₅·x₇ ⊕ x₂·x₄·x₅·x₇ ⊕ x₃·x₄·x₅·x₇ ⊕ x₁·x₆·x₇ ⊕ x₂·x₆·x₇ ⊕ x₃·x₄·x₆·x₇ ⊕ x₁·x₃·x₄·x₆·x₇ ⊕ x₁·x₂·x₃·x₄·x₆·x₇ ⊕ x₅·x₆·x₇ ⊕ x₂·x₃·x₅·x₆·x₇ ⊕ x₁·x₂·x₃·x₅·x₆·x₇ ⊕ x₂·x₄·x₅·x₆·x₇ ⊕ x₁·x₂·x₄·x₅·x₆·x₇

**f₆(x₁,…,x₇)** = 1 ⊕ x₃ ⊕ x₁·x₃ ⊕ x₂·x₃ ⊕ x₁·x₃·x₄ ⊕ x₂·x₃·x₄ ⊕ x₁·x₂·x₃·x₄ ⊕ x₅ ⊕ x₁·x₂·x₅ ⊕ x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₁·x₂·x₄·x₅ ⊕ x₂·x₃·x₄·x₅ ⊕ x₁·x₂·x₃·x₄·x₅ ⊕ x₆ ⊕ x₁·x₂·x₆ ⊕ x₁·x₃·x₆ ⊕ x₁·x₂·x₃·x₆ ⊕ x₄·x₆ ⊕ x₁·x₄·x₆ ⊕ x₂·x₄·x₆ ⊕ x₃·x₄·x₆ ⊕ x₁·x₃·x₄·x₆ ⊕ x₂·x₃·x₄·x₆ ⊕ x₁·x₅·x₆ ⊕ x₂·x₃·x₅·x₆ ⊕ x₄·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₁·x₃·x₄·x₅·x₆ ⊕ x₁·x₇ ⊕ x₁·x₂·x₇ ⊕ x₃·x₇ ⊕ x₂·x₃·x₇ ⊕ x₁·x₄·x₇ ⊕ x₂·x₄·x₇ ⊕ x₁·x₂·x₄·x₇ ⊕ x₁·x₃·x₄·x₇ ⊕ x₁·x₂·x₃·x₄·x₇ ⊕ x₅·x₇ ⊕ x₃·x₅·x₇ ⊕ x₁·x₃·x₅·x₇ ⊕ x₂·x₃·x₅·x₇ ⊕ x₁·x₂·x₃·x₅·x₇ ⊕ x₁·x₄·x₅·x₇ ⊕ x₁·x₃·x₄·x₅·x₇ ⊕ x₁·x₆·x₇ ⊕ x₃·x₆·x₇ ⊕ x₁·x₄·x₆·x₇ ⊕ x₂·x₃·x₄·x₆·x₇ ⊕ x₅·x₆·x₇ ⊕ x₁·x₂·x₅·x₆·x₇ ⊕ x₂·x₃·x₅·x₆·x₇ ⊕ x₄·x₅·x₆·x₇ ⊕ x₁·x₄·x₅·x₆·x₇ ⊕ x₃·x₄·x₅·x₆·x₇ ⊕ x₁·x₃·x₄·x₅·x₆·x₇

**f₇(x₁,…,x₇)** = x₂ ⊕ x₁·x₂ ⊕ x₁·x₂·x₃ ⊕ x₄ ⊕ x₂·x₄ ⊕ x₁·x₂·x₃·x₄ ⊕ x₅ ⊕ x₃·x₅ ⊕ x₁·x₃·x₅ ⊕ x₂·x₃·x₅ ⊕ x₁·x₂·x₃·x₅ ⊕ x₁·x₂·x₄·x₅ ⊕ x₃·x₄·x₅ ⊕ x₂·x₆ ⊕ x₁·x₂·x₆ ⊕ x₁·x₃·x₆ ⊕ x₄·x₆ ⊕ x₂·x₄·x₆ ⊕ x₁·x₂·x₄·x₆ ⊕ x₂·x₅·x₆ ⊕ x₁·x₂·x₃·x₅·x₆ ⊕ x₄·x₅·x₆ ⊕ x₁·x₂·x₄·x₅·x₆ ⊕ x₃·x₄·x₅·x₆ ⊕ x₂·x₃·x₄·x₅·x₆ ⊕ x₇ ⊕ x₁·x₇ ⊕ x₁·x₂·x₃·x₇ ⊕ x₁·x₄·x₇ ⊕ x₁·x₃·x₄·x₇ ⊕ x₂·x₃·x₄·x₇ ⊕ x₅·x₇ ⊕ x₃·x₅·x₇ ⊕ x₄·x₅·x₇ ⊕ x₁·x₄·x₅·x₇ ⊕ x₂·x₆·x₇ ⊕ x₁·x₃·x₆·x₇ ⊕ x₄·x₆·x₇ ⊕ x₁·x₄·x₆·x₇ ⊕ x₂·x₄·x₆·x₇ ⊕ x₁·x₂·x₄·x₆·x₇ ⊕ x₁·x₅·x₆·x₇ ⊕ x₂·x₅·x₆·x₇ ⊕ x₁·x₂·x₅·x₆·x₇ ⊕ x₁·x₃·x₅·x₆·x₇ ⊕ x₄·x₅·x₆·x₇ ⊕ x₁·x₄·x₅·x₆·x₇ ⊕ x₃·x₄·x₅·x₆·x₇ ⊕ x₁·x₃·x₄·x₅·x₆·x₇

## IV. Affine hull, redundancy and algebraic scope

The affine span of the 256 full points has dimension 16; the restricted 128 points have affine span dimension 15, exactly the hyperplane x₀=0. Gaussian elimination over 𝔉₂ on the point differences reproduces these dimensions.

All 39 generators are **individually redundant for the 𝔉₂ rational-point set** (removing any one while retaining the other 38 does not increase the zero set). This does not prove that each generator is individually redundant in the polynomial ideal without the Boolean relations, nor that all 39 can be removed simultaneously.

For an intrinsic 0-dimensional Boolean coordinate ring, add field equations zᵢ²−zᵢ. The quotient 𝔉₂[z]/⟨q₁,…,q₃₉,zᵢ²−zᵢ⟩ is reduced, finite-dimensional over 𝔉₂ with vector dimension 256. Adding x₀ yields the corresponding 128-point quotient. The Krull dimension of the unaugmented 39-generator ideal over an algebraic closure is **not established** by these point counts alone.

## V. Quantum diagonal phase-oracle representation

For each quadratic qᵢ, define Oᵢ|z⟩ = (−1)^{qᵢ(z)}|z⟩ for z∈𝔉₂¹⁶, with the restored constant phase. Every Oᵢ is diagonal, self-adjoint, involutory and mutually commuting. The simultaneous projector is Π=∏ᵢ₌₁³⁹(𝕀+Oᵢ)/2. Then tr(Π)=256.

Define Π₀=(𝕀+Z₍ₓ₀₎)/2, where Z₍ₓ₀₎|z⟩=(−1)^{x₀}|z⟩. Π₀Π=ΠΠ₀ and tr(Π₀Π)=128. For the uniform normalized common-eigenstate |V⟩=256⁻¹ᐟ²∑_{z∈V}|z⟩, ⟨V|Π₀|V⟩=1/2; the normalized x₀=0 projection has overlap 1/√2 with |V⟩. Classical statevector simulation checked the diagonal eigenphases and projector dimensions; no quantum device was used.

## Existing AES quantum simulator and native code

[Live AES E₂₅₆ 16-qubit parity/QASM tester, spectrum and C99 sources](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/aes-spectral/) · [Source directory](https://github.com/nicholaskouns-create/E47-Kartekeya/tree/main/website/interfaces/aes-spectral). Browser and Python validators recognize the archived QASM2 constant comments and the existing QASM3 `gphase(pi)` constants. The two languages represent the same 39 quadratic equations.

## VI. Reproducibility and files

- [Original 39-parity QASM](aes_parity.qasm)
- [Self-contained Python validator](verify_39_quadrics.py)
- [Full 256-point Boolean data table](finite_field_39_points.csv)
- [Machine-readable validation receipt](finite_field_39_results.json)
- [HKT × E₄₇ unified parent formalism](quantum-geometrodynamics-parent.md)
- [Mathematical City Observatory Delivery in Notion](https://mathematicalcity.notion.site/Mathematical-City-Observatory-Delivery-3f846094fd3081bb8b96eac8573fa6b6) (may require authorization)

**Evidence:** exhaustive classical Boolean computation over all 2¹⁶ inputs, exact GF₂ arithmetic, exact diagonal quantum-state phase simulation, explicit ANF. The physical and cryptographic interpretation remains a separate open deduction.
