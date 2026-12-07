# E₄₇ — Power-System Stability and Spectral Convergence
Nicholas Kouns · KKP-R · 2026-12-06 · Research record

## Eight deductions and two strengthened corollaries
All conclusions are conditional on the displayed premises; variables are real unless specified.
1. RoCoF: H>0, f₀>0, ΔP=Pₘ−Pₑ, |ΔP|≤ΔPmax, 2H ḟ=f₀ΔP ⇒ 2H|ḟ|=f₀|ΔP|≤f₀ΔPmax ⇒ |ḟ|≤f₀ΔPmax/(2H).
2. Steady state: K>0, −KΔf∞=ΔPloss, ΔPloss<KΔfcrit ⇒ −Δf∞<Δfcrit ⇒ Δf∞>−Δfcrit. This does not establish a transient nadir bound.
3. Kinetic energy: M≥0, |ω|≤ωmax, Ekin=Mω²/2. (ωmax−ω)(ωmax+ω)≥0 ⇒ 0≤ω²≤ωmax² ⇒ 0≤Ekin≤Mωmax²/2.
4. Lyapunov energy: Vₖ₊₁−Vₖ=−Dωₖ²+rₖ, rₖ≤Dωₖ² ⇒ Vₖ₊₁≤Vₖ. If every Vₖ≥0, monotone convergence gives Vₖ→V∞≥0. State convergence does not follow without additional conditions.
5. Fault clearing: H>0, f₀≥0, Pacc≥0, tclear≤tcrit, 2HΔω=f₀Pacc tclear, f₀Pacc tcrit≤2HΔωcrit ⇒ 2HΔω≤2HΔωcrit ⇒ Δω≤Δωcrit. Constant-acceleration model, not a general critical clearing time theorem.
6. Directional N−1: D>0, |L|≤D, Fout≥0, Fpre+Fout≤Fmax, DFpost=DFpre+LFout ⇒ DFpost≤D(Fpre+Fout)≤DFmax ⇒ Fpost≤Fmax.
6′. Absolute N−1: with D>0, |L|≤D and the same flow identity, |Fpre|+|Fout|≤Fmax ⇒ |Fpost|≤|Fpre|+|L/D||Fout|≤Fmax. This is a conditional per-line bound, not a complete AC contingency analysis.
7. Effective inertia: Heff=Hsync+Hvirt≥Hmin>0, ḟ≥0, 2Heff ḟ=f₀ΔPmax≤2Hmin Rmax ⇒ 2Hmin ḟ≤2Hmin Rmax ⇒ ḟ≤Rmax.
8. Strict contraction: 0≤α<β, eₖ>0, βeₖ₊₁≤αeₖ ⇒ β(eₖ−eₖ₊₁)≥(β−α)eₖ>0 ⇒ eₖ₊₁<eₖ.
8′. If all eₖ≥0 and the recurrence bound holds for every k, q=α/β∈[0,1) ⇒ 0≤eₖ₊₁≤qeₖ ⇒ by induction 0≤eₙ≤qⁿe₀ ⇒ eₙ→0 by squeeze. Ωc=47/125 does not imply q=Ωc; if independently q=Ωc, the corresponding bound holds.

## Operator theorem
H=V₂⊗V₂⊗V₂; dim H=125. C=(J₁+J₂+J₃)² is self-adjoint. K=(C−6I)(C−30I); E₄₇=ker K=ker K². Clebsch–Gordan: V₂⊗V₂=⊕_{l=0}⁴ V_l; V_l⊗V₂=⊕_{j=|l−2|}^{l+2} V_j. Hence H≅V₀⊕3V₁⊕5V₂⊕4V₃⊕3V₄⊕2V₅⊕V₆; E₄₇=5V₂⊕2V₅, rank=25+22=47. P=P₄₇=P†=P², Q=I−P, KP=0. Γ=I−εK², ρₙ₊₁=Γρₙ. ΓP=PΓ=P; for 0<ε<2/λmax(K²), q=max_{λ>0}|1−ελ|<1. Spectral theorem: ||Qρₙ₊₁||₂≤q||Qρₙ||₂, ||ρₙ−Pρ₀||₂≤qⁿ||Qρ₀||₂; ||Γⁿ−P||₂≤qⁿ, hence Γⁿ→P=Λ, KΛ=0, Λ²=Λ. Ωc=47/125=0.376 is the dimensional fraction.

## Exact census and optimal fixed step
| j | C | dim | K² |
|---:|---:|---:|---:|
|0|0|1|32400|
|1|2|9|12544|
|2|6|25|0|
|3|12|28|11664|
|4|20|27|19600|
|5|30|22|0|
|6|42|13|186624|

λmin⁺=11664, λmax=186624. Equioscillation of endpoints minimizes max |1−ελ|: ε*=2/(λmin⁺+λmax)=1/99144; q*=(λmax−λmin⁺)/(λmax+λmin⁺)=15/17. All intermediate eigenvalues have absolute multiplier ≤q*. Residual upper bounds at n=55,110,165,220 are 1.0240674734748436e−3, 1.0487141902291495e−6, 1.0739540911851817e−9, 1.099801452787981e−12 respectively.

## Achievements and evidence
Conditional frequency and kinetic-energy bounds; monotone energy convergence; fault-clearing and per-line contingency bounds; effective-inertia adequacy; geometric error decay; exact invariant preservation and rank-47 recovery with optimal fixed-step iteration budget. Shared architecture: premises ⇒ inequalities ⇒ bounded evolution; spectral evolution adds exact projection. No claim of a derived physical coupling between grid dynamics and E47. Ωc and q* are distinct. Exact Python integer/rational spectrum, rank and minimax factor independently executed 2026-12-06. Symbolic deductions reviewed; no new Lean, Coq, quantum simulation, or physical grid test executed. The prior chat claim of Python execution was not supported by a tool receipt; this dated run supplies actual evidence. Both diagrams are reconstructed from the chat with computed chart geometry.

## Diagrams
![Carrier](carrier.svg)

![Residual](residual.svg)
