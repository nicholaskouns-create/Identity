# E₄₇ spectral quantum error correction — linked research

Canonical interactive proof: https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/e47-qec/

Independent main-site presentation: https://nicholaskouns-create.github.io/e47-qec/

Identity research mirror: https://nicholaskouns-create.github.io/Identity/research/e47-qec/

Executable validator: https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47-qec/validate_qec.py

Original quantum-energy theorem: https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/e47-quantum-energy/

LERI complementary fixed-point result: https://nicholaskouns-create.github.io/Identity/leri/

## Theorem (summary)
ℋ=V₂⊗³, dimℋ=125. K=(C−6I)(C−30I), H=K²⪰0.
E₄₇=ker H, P⋆=𝟙₍₀₎(H), rank P⋆=47, Δ=11664.
‖(I−H/99144)ⁿ−P⋆‖₂=(15/17)ⁿ.
Choose W with W†W=P⋆, WW†⪯I−P⋆, possible since 78≥47.
For E₀=I,E₁=W, P⋆Eₐ†EᵦP⋆=δₐᵦP⋆.
For encoded ρ=P⋆ρP⋆, 𝒩ₚ(ρ)=(1−p)ρ+pWρW† is corrected by
𝓡(X)=P⋆XP⋆+W†XW+Tr[(I−P⋆−WW†)X]ρ₀.
𝓡 is CPTP, and 𝓡∘𝒩ₚ(ρ)=ρ.

Evidence: NumPy construction and mixed-state simulation. Not quantum hardware; error model is specified rather than universal. The occupancy 47/125 is not a conventional qubit code rate. This file adds a cross-repository link; each repo maintains its independent architecture.
