# 𝕰₄₇ — 𝕻𝖆𝖗𝖆𝖒𝖊𝖙𝖊𝖗-𝕱𝖗𝖊𝖊 𝕼𝖚𝖆𝖓𝖙𝖚𝖒 𝕰𝖓𝖊𝖗𝖌𝖞 𝖆𝖓𝖉 𝖁𝖆𝖗𝖎𝖆𝖙𝖎𝖔𝖓𝖆𝖑 𝕾𝖕𝖊𝖈𝖙𝖗𝖆𝖑 𝕾𝖊𝖑𝖊𝖈𝖙𝖎𝖔𝖓 𝕿𝖍𝖊𝖔𝖗𝖊𝖒

## Ⅰ. ℋ → C → K → H

```text
ℋ = V₂⊗³                                 dim ℋ = 125
C = (J₁ + J₂ + J₃)²
τ(X) = Tr(X)/125
μ = τ(C) = 18
σ² = τ(C²) − μ² = 144                    σ = 12
K = (C − μI)² − σ²I
  = (C − 6I)(C − 30I)
H = K² ≽ 0
```

## Ⅱ. σ(C) → σ(H)

```text
σ(C) = {0, 2, 6, 12, 20, 30, 42}
m(C) = {1, 9, 25, 28, 27, 22, 13}

Eⱼ = [j(j+1) − 6]² [j(j+1) − 30]²
σ(H) = {0⁴⁷, 11664²⁸, 12544⁹, 19600²⁷, 32400¹, 186624¹³}

Δ = min σ(H)\{0} = 11664 = 108²
Λ = max σ(H) = 186624 = 432²
κ = Λ/Δ = 16

ker H = ker K = E₆ ⊕ E₃₀ = 5V₂ ⊕ 2V₅
dim ker H = 47                         Ω꜀ = 47/125
```

## Ⅲ. ℱ → P⋆

```text
η⋆ = Δ/2 = 5832
𝒫 = {P : P=P†=P²}
ℱ(P) = Tr[P(H − η⋆I)]

P⋆ = argmin(P∈𝒫) ℱ(P)
   = 𝟙₍₋∞,₀₎(H − η⋆I)
   = 𝟙₍₀₎(H)
   = P₆ + P₃₀

Tr P⋆ = 47
ℱ(P⋆) = −5832·47 = −274104
```

## Ⅳ. ℱ(P)−ℱ(P⋆) ≥ 5832‖P−P⋆‖²ꜰ

```text
Q = I − P⋆
a = Tr[P⋆(I−P)] ≥ 0
b = Tr(QP) ≥ 0
e = Tr(HP) ≥ Δb

‖P−P⋆‖²ꜰ = a+b

ℱ(P)−ℱ(P⋆)
= e+η⋆(a−b)
≥ η⋆(a+b)
= 5832‖P−P⋆‖²ꜰ

ℱ(P)=ℱ(P⋆) ⇔ P=P⋆
inf(P≠P⋆) [ℱ(P)−ℱ(P⋆)]/‖P−P⋆‖²ꜰ = 5832
```

## Ⅴ. P⋆ = P₄₇

```text
P⋆ = C(C−2I)(C−12I)(C−20I)(C−31I)(C−42I)/1814400

P⋆²=P⋆=P⋆†
KP⋆=HP⋆=0
Tr(P⋆)=47

P⋆ = ∏(e∈{11664,12544,19600,32400,186624})(I−H/e)
```

## Ⅵ. Γ → P⋆

```text
ε⋆ = 2/(Δ+Λ) = 1/99144
Γ = I−ε⋆H
‖Γⁿ−P⋆‖₂ = (15/17)ⁿ
lim(n→∞)Γⁿ = P⋆
lim(t→∞)e^(−tH) = P⋆
```

## Ⅶ. ℋ₈ — 𝖀𝖓𝖎𝖙𝖆𝖗𝖞 𝕯𝖎𝖑𝖆𝖙𝖎𝖔𝖓

```text
ℋ₇=(ℂ²)⊗⁷, dim ℋ₇=128, 125+3
ℋ₈=ℂ²⊗ℋ₇, dim ℋ₈=256

Ã = H/11664, plus positive padding energies on 3 states
Mₜ=e^(−tÃ)
Uₜ = [ Mₜ       −√(I−Mₜ²) ]
     [ √(I−Mₜ²)  Mₜ       ]

Uₜ†Uₜ = I
(⟨0|⊗I) Uₜ (|0⟩⊗|ψ⟩) = Mₜ|ψ⟩
lim(t→∞) Mₜψ/‖Mₜψ‖ = P⋆ψ/‖P⋆ψ‖  (P⋆ψ≠0)
```

## Ⅷ. ℚ/ℝ/ℂ — 𝕰𝖛𝖎𝖉𝖊𝖓𝖈𝖊

```text
✓  Python — exact 125×125 integer carrier, moments, K², P⋆
✓  Python — ℱ(P⋆) = −274104, Δ=11664, η⋆=5832
✓  Python — Hermitian similarity + 8-qubit statevector dilation
✓  Python — separate twelve-section original quantum-energy proof
◇  Lean/Coq — scalar lemma sources generated; compilation unconfirmed
◇  Quantum hardware — not executed
```
