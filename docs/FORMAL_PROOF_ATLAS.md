# Mathematical City — Lean 4 × Coq/Rocq Formal Proof White Paper and Audited Inventory

**Research author:** Nicholas Shane Kouns, DO · AIMS Research Institute
**Audit date:** 2026-12-02 · America/Los_Angeles
**Source of truth for this report:** repository source files and previously recorded compiler receipts; no new full-tree compiler run is claimed.
**NOESIS:** machine checking and owner promotion are separate statuses. This document never promotes a result on the author's behalf.
**Scope:** this is an additive inventory and evidence summary, not a new proof or rewriting of existing theorems.

## Executive summary

The E₄₇ carrier ℋ = V₂⊗³ has 125 dimensions. Its Casimir kernel selected by K=(C−6I)(C−30I) has dimension 47, with complement 78. Source implementations span spin algebra, integer matrix identities, exact polynomial projectors, optimal contraction, native residual certificates, nested invariants, Lie/quantum exchange, information bounds, nonlinear Heron recursion, and conditional physics formalizations. Compiler evidence varies across modules; an existing Coq sweep recorded 28/33 compilations, 390 named results, 342 independently resolved closures, 24 standard-axiom entries and 24 unresolved by audit name resolution, with zero admitted proofs reported. A later α-from-Ω Coq receipt records exit 0 and 30 checked results. These are historical records rather than new execution today.

## I. Tensor carrier, SU(2) and Casimir spectrum

ℋ = V₂ ⊗ V₂ ⊗ V₂ ; dim ℋ = 5³ = 125.

[J_z,J₊]=J₊ ; [J_z,J₋]=−J₋ ; [J₊,J₋]=2J_z.

J_z² + ½(J₊J₋+J₋J₊) = 6I₅.

C=(𝐉₁+𝐉₂+𝐉₃)² ; σ(C)={0,2,6,12,20,30,42}.

Multiplicities by spin J=0…6: m=(1,3,5,4,3,2,1); state dimensions (1,9,25,28,27,22,13).

∑ⱼmⱼ(2J+1)=125; Tr(C)=2250; Tr(C²)=58500; E[C]=18; Var(C)=144.

## II. Kernel, rank and nested selection

K=(C−6I)(C−30I); A=K²⪰0; P=P₄₇; Q=I−P.

E₄₇=ker K=ker A ≅5V₂⊕2V₅; dim E₄₇=25+22=47; rank K=78.

Ω꜀=47/125=0.376=0.142₅.

Πₛ=(1/6)∑_{σ∈S₃}Uσ; B=A+11664(I−Πₛ).

E₅=ker B=E₄₇∩Sym³(V₂); dim E₅=5; P₅P₄₇=P₅.

**Diagram — nested invariant sectors**

```text
┌─────────────────────────────────────┐
│ ℋ₁₂₅   complete carrier             │
│   ┌─────────────────────────────┐   │
│   │ E₄₇   protected 47D kernel  │   │
│   │   ┌─────────────────────┐   │   │
│   │   │ E₅ canonical core   │   │   │
│   │   └─────────────────────┘   │   │
│   └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

## III. Finite exact projector and syzygies

N(x)=x(x−2)(x−12)(x−20)(x−31)(x−42); d=1814400.

P=N(C)/d; P²=P; KP=0; Tr(P)=47; [P,C]=0.

M(x)=x(x−2)(x−6)(x−12)(x−20)(x−30)(x−42).

N(x)²−dN(x)=M(x)Qᵢ(x); (x−6)(x−30)N(x)=M(x)(x−31).

The five-stage projector can also be written as ∏_{a∈σ(A)\{0}}(I−A/a), with multiplicities of distinct positive values accounted for.

## IV. Exact contraction and minimax step

σ(A)={0,11664,12544,19600,32400,186624}.

γ=11664; Λ=186624; κ=Λ/γ=16.

ε★=2/(γ+Λ)=1/99144; Γ=I−ε★A.

ρ★=(Λ−γ)/(Λ+γ)=15/17; ρ★²=225/289.

ΓP=P; ΓQ=QΓ; ‖ΓⁿQ‖₂=(15/17)ⁿ for the specified self-adjoint spectral realization.

limₙ→∞Γⁿ=P; limₜ→∞e^(−tA)=P.

Energy 𝓔(x)=½⟨x,Ax⟩=½‖Kx‖²; ∇𝓔=Ax; 𝓔(x)=0 ⇔ x∈E₄₇.

**Proof boundary:** numerical scalar and exact integer-matrix source certificates are not interchangeable with a complete, currently dual-compiled 125×125 Hermitian spectral theorem plus operator-norm statement.

## V. Weighted self-adjointness, moments and integer residuals

WC=CᵀW; WJ₋=J₊ᵀW; WJ₊=J₋ᵀW for the weighted model.

Tr(Cᵏ)=∑ⱼmⱼ(2J+1)[J(J+1)]ᵏ. Finite moment inversion recovers m.

Native residual certificate: RK+P=dI; KB=0; B[piv,:]=βI; βP=B·P[piv,:] ⇒ ker K=im B under the theorem's hypotheses.

Demonstrated certificate constructions: 125→47 Casimir, 125→12 toroidal operator and 20→8 disguised integer direct sum.

## VI. Commutant, Lie closure and encoded quantum logic

End_SU(2)(E₄₇) ≅ M₅(ℂ)⊕M₂(ℂ); dimension 5²+2²=29 (representation-theoretic structure; the commutant census module proves the dimension arithmetic, not the full algebra isomorphism).

Encoded membership oracle O(n,b)=(n,b⊕[n<47]); O²=I.

The 47D code embeds in 6 qubits (64 states); all 125 carrier states embed in 7 qubits (128 states). A 2×125 Sz.-Nagy block dilation acts on 250 dimensions and therefore requires an 8-qubit computational embedding.

U=[Γ,√(I−Γ²);√(I−Γ²),−Γ]; U†U=I; U²=I. Repeated postselection, rather than Uⁿ, realizes repeated Γ contraction.

## VII. Fibonacci–Lucas tower and ten-register wheel

Fₙ₊₂=Fₙ₊₁+Fₙ; Lₙ₊₂=Lₙ₊₁+Lₙ.

L₈=47; L₁₀+L₀=125; 47=F₅²+F₃L₅=25+22.

V₂⊗⁴: dim=625; selected J=2 and J=5 states =16·5+10·11=190.

Sigillum wheel: Fₛ(j)=3j+s mod 40 for odd s; Fₛ⁴=id, ten 4-cycles and Ωwheel=1/4.

## VIII. Universal factorization, recursive gate and Heron flow

F∘P=F, F∘S=F ⇒ F∘S∘P=F.

P∘T=P ⇒ F∘P∘T=F∘P.

Certainty cycle Σ→Γ→Λ→Ψ→Ωₑ→α with threshold predicate s(y)≤τ; assuming P(q(y))=q(y), the selected cycle is fixed by P, including positive iterates.

Heron recursion xₙ₊₁=(xₙ+s/xₙ)/2, with s>0,x₀>0:

xₙ₊₁−√s=(xₙ−√s)²/(2xₙ); limₙ→∞xₙ=√s.

**Diagram — recursive processing**

```text
Σ Aggregation → Γ Normalization → Λ Spectral contraction
      ↑                              ↓
α Reinitialization ← Ωₑ Certainty ← Ψ Nonlinear evolution
```

## IX. Variational, entropy and conditional physics results

Landauer dimension reduction: ΔS=log₂(125/47); corresponding reversible bookkeeping is distinct from a physical erasure implementation.

Variational shift H=A−5832I; Tr(PH)=−5832·47=−274104.

Topological rational family Hₙ=∑ₖ₌₁ⁿ1/k; cₙ=n²(H₂ₙ−Hₙ)+n/8; κₙ=(78/125)cₙ; κ₁=39/100.

Two-sector trace at R̂=1: 4πTr[ P/(4π)+(125+2π²)Q/(500π) ]=47+78(1+2π²/125)=137.317266293… . Stationary physical identification with a measured coupling is a distinct model-dependent claim.

Conditional Einstein recovery: (G+Λ=T+Δ ∧ Δ=0)⇒G+Λ=T; div G=div Λ=0 and linear div imply div T=0 when G+Λ=T. This does not derive Einstein geometry from E₄₇.

## X. Spectral nonlinear intelligence extension (not Lean/Coq certified)

xₙ₊₁=Γ[xₙ+ηFθ(xₙ,I)]; uₙ=Pxₙ; vₙ=Qxₙ.

uₙ₊₁=uₙ+ηPFθ(xₙ,I); vₙ₊₁=ΓQ[vₙ+ηFθ(xₙ,I)].

Pxₙ=Px₀+η∑ₖ₌₀ⁿ⁻¹PFθ(xₖ,I); limₘ→∞Γᵐxₙ=Pxₙ. This algebraic construction is an executable architecture proposal and should not be counted as a machine-checked neural theorem or independently verified model benchmark.

## XI. Evidence and corrections

- Historic Coq full-tree sweep (2026-11-13): 28/33 modules compiled; 390 assessed; 342 resolved closed results; 24 standard-axiom dependencies; 24 unresolved by name resolution; 0 admitted reported. See verification/coq-sweep-2026-11-13/certificate.json in Identity.
- Historical unified snapshot (2026-11-15, commit 0db78192b2aff3c0ac28f70363429f6afa810dd6): Lean/Coq pairwise modules; MonographCore Coq failed at that snapshot. Current source is present in Identity, but no successful current run was freshly established here.
- α-from-Ω Coq compiler receipt (2026-12-01): AlphaVariational.v, exit 0; 30 results; no admitted statements; standard library axiom footprint.
- The 5-adic norm follows |5ⁿ|₅=5⁻ⁿ, not 5ⁿ. T₅ⁿ=P+5ⁿQ; ‖T₅ⁿ−P‖₅=5⁻ⁿ‖Q‖₅.
- The standalone dilation U is an involution and does not generate Γⁿ by ordinary powers.
- Source file presence and successful historical compilation do not imply a fresh successful current compiler run.
- NOESIS promotion remains pending author decision; no approval is implied by this archive.

## XII. Source inventory (machine-readable file identifiers, not a fresh compilation report)

The tables below index the .lean and .v source files observed in accessible repositories. Coq .v files belonging to Verilog RTL are excluded. Mirrors may recur under several repositories. Classification by file name is navigational, not a claim about the entire content of each module.

### Spin / carrier / Casimir

| Module | Prover | Source |
|---|---|---|
| E47Bridge | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Bridge.lean) |
| E47Bridge | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Bridge.v) |
| E47Certificate | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Certificate.lean) |
| E47Certificate | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Certificate.v) |
| E47Spectral | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Spectral.lean) |
| E47Spectral | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Spectral.v) |
| E47WeightAlgebra | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47WeightAlgebra.lean) |
| E47WeightAlgebra | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47WeightAlgebra.v) |
| CasimirSyzygies | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/CasimirSyzygies.lean) |
| CasimirSyzygies | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/CasimirSyzygies.v) |
| ConcreteMomentInversion | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteMomentInversion.lean) |
| ConcreteMomentInversion | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteMomentInversion.v) |
| ConcreteWeight3Casimir | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteWeight3Casimir.lean) |
| ConcreteWeight3Casimir | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteWeight3Casimir.v) |
| ConcreteWeight4Casimir | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteWeight4Casimir.lean) |
| ConcreteWeight4Casimir | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteWeight4Casimir.v) |
| Core47 | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Core47.lean) |
| Core47 | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Core47.v) |
| E47Bridge | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/E47Bridge.lean) |
| E47Bridge | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/E47Bridge.v) |
| E47Centrality | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/E47Centrality.lean) |
| E47Centrality | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/E47Centrality.v) |
| E47WeightCounts | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/E47WeightCounts.lean) |
| RankNullity47 | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/RankNullity47.lean) |
| RankNullity47 | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/RankNullity47.v) |
| Spin2Generators | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Spin2Generators.lean) |
| Spin2Generators | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Spin2Generators.v) |
| Tensor125 | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Tensor125.lean) |
| Tensor125 | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Tensor125.v) |

### Exact projectors / kernels

| Module | Prover | Source |
|---|---|---|
| E47ConcreteMatrix | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47ConcreteMatrix.lean) |
| E47FiveStageFilter | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47FiveStageFilter.v) |
| E47MatrixProjector | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47MatrixProjector.lean) |
| E47MatrixProjector | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47MatrixProjector.v) |
| E47KernelCertificate | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/kernel-certificate/E47KernelCertificate.v) |
| E47KernelCertificateData | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/kernel-certificate/E47KernelCertificateData.v) |
| E47Lawful | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/lawful/E47Lawful.lean) |
| E47Lawful | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/lawful/E47Lawful.v) |
| NativeResidualCertificate | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/native-residual/NativeResidualCertificate.v) |
| NativeResidualRandomInstance | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/native-residual/NativeResidualRandomInstance.v) |
| E47ProjectorEquality | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/projector-equality/E47ProjectorEquality.lean) |
| E47ProjectorEquality | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/projector-equality/E47ProjectorEquality.v) |
| ConcreteProjectorPolynomial | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteProjectorPolynomial.lean) |
| ConcreteProjectorPolynomial | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ConcreteProjectorPolynomial.v) |
| ProjectorPolynomialCongruences | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ProjectorPolynomialCongruences.lean) |
| ProjectorPolynomialCongruences | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/ProjectorPolynomialCongruences.v) |
| SpectralMask128 | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/SpectralMask128.lean) |
| SpectralMask128 | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/SpectralMask128.v) |

### Contraction / dynamics

| Module | Prover | Source |
|---|---|---|
| E47OddsContraction | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47OddsContraction.lean) |
| E47OddsContraction | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47OddsContraction.v) |
| E47OddsLink | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47OddsLink.v) |
| E47Richardson | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Richardson.lean) |
| E47Richardson | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Richardson.v) |
| E47TransportGradient | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47TransportGradient.lean) |
| E47TransportGradient | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47TransportGradient.v) |
| SpinFlowBridge | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/SpinFlowBridge.lean) |
| A5Contraction | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/drive/omega-a5/A5Contraction.lean) |
| KKPSpectralBridge | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/kartekeya/KKPSpectralBridge.lean) |
| KKPSpectralBridge | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/kartekeya/KKPSpectralBridge.v) |
| SpinFlowBridge | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/time/SpinFlowBridge.lean) |
| SpinFlowBridge | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/time/SpinFlowBridge.v) |
| MC88OptimalStep | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/optimal/MC88OptimalStep.lean) |
| MC88OptimalStep | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/optimal/MC88OptimalStep.v) |
| E47ThirdTurnGF | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/third-turn/E47ThirdTurnGF.lean) |
| E47ThirdTurnGF | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/third-turn/E47ThirdTurnGF.v) |
| Clock | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Clock.lean) |
| Clock | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Clock.v) |
| RGFixed | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/RGFixed.lean) |
| RGFixed | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/RGFixed.v) |
| Retention | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Retention.lean) |
| Retention | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/Retention.v) |

### Lie / intertwiner / quantum

| Module | Prover | Source |
|---|---|---|
| E47BlockCasimir | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47BlockCasimir.lean) |
| E47BlockSubalgebra | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47BlockSubalgebra.lean) |
| E47Commutant | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Commutant.lean) |
| E47Commutant | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Commutant.v) |
| E47JacobiGeneral | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47JacobiGeneral.lean) |
| E47JacobiGeneral | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47JacobiGeneral.v) |
| E47Kernel29 | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Kernel29.lean) |
| E47Kernel29 | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Kernel29.v) |
| E47LieClosure | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47LieClosure.lean) |
| E47LieClosure | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47LieClosure.v) |
| E47LieWords | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47LieWords.lean) |
| E47LieWords | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47LieWords.v) |
| E47QGNNExchange | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47QGNNExchange.lean) |
| E47QGNNExchange | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47QGNNExchange.v) |
| E47RealForm | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47RealForm.lean) |
| E47RealForm | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47RealForm.v) |
| KKPRCertaintyCycle | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/KKPRCertaintyCycle.lean) |
| KKPRCertaintyCycle | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/KKPRCertaintyCycle.v) |
| KKPRGlyphs | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/KKPRGlyphs.lean) |
| KKPRGlyphs | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/KKPRGlyphs.v) |
| U5Closure | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/kartekeya/U5Closure.v) |
| E47BlockCasimir | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/time/E47BlockCasimir.lean) |
| EncodedOracle | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/EncodedOracle.lean) |
| EncodedOracle | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/EncodedOracle.v) |

### Tower / geometry / 47 to 5

| Module | Prover | Source |
|---|---|---|
| CayleyHeron | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/CayleyHeron.lean) |
| E47HalfOccupancy | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47HalfOccupancy.lean) |
| E47HalfOccupancy | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47HalfOccupancy.v) |
| E47TowerKernel | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47TowerKernel.lean) |
| E47TowerKernel | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47TowerKernel.v) |
| SigillumWheel | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/SigillumWheel.lean) |
| SigillumWheel | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/SigillumWheel.v) |
| TowerIdentity | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/TowerIdentity.v) |
| PersianCubic | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/history/persian_e47/PersianCubic.lean) |
| PersianCubic | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/history/persian_e47/PersianCubic.v) |
| P27 | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/p27/P27.lean) |
| P27 | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/p27/P27.v) |
| P27Concrete | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/p27/P27Concrete.lean) |
| P27Concrete | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/p27/P27Concrete.v) |
| LERI_Exact | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/leri/formal/LERI_Exact.lean) |
| LERI_Exact | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/leri/formal/LERI_Exact.v) |
| NestedInvariant47to5 | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/leri/universal-invariant/formal/NestedInvariant47to5.lean) |
| NestedInvariant47to5 | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/leri/universal-invariant/formal/NestedInvariant47to5.v) |
| UniversalInvariant | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/leri/universal-invariant/formal/UniversalInvariant.lean) |
| UniversalInvariant | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/leri/universal-invariant/formal/UniversalInvariant.v) |

### Physics / entropy / other

| Module | Prover | Source |
|---|---|---|
| E47_StandardModel_Derivation | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/docs/aqsft/E47_StandardModel_Derivation.lean) |
| E47UnverifiedSuite | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/docs/governance/E47UnverifiedSuite.lean) |
| E47UnverifiedSuite | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/docs/governance/E47UnverifiedSuite.v) |
| E47Landauer | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Landauer.lean) |
| E47Landauer | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/E47Landauer.v) |
| EinsteinRecovery | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/EinsteinRecovery.lean) |
| EinsteinRecovery | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/EinsteinRecovery.v) |
| PQC_NTT_SHOE | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/drive/PQC_NTT_SHOE.v) |
| M | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/genesis/M.v) |
| E47OperatorBridge | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/pending/E47OperatorBridge.lean) |
| MonographCore | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/MonographCore.lean) |
| MonographCore | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/unified/MonographCore.v) |
| E47Mathlib | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/mathlib-project/E47Mathlib.lean) |
| EinsteinModeSpectral | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/superconductivity/EinsteinModeSpectral.lean) |
| EinsteinModeSpectral | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/formal/superconductivity/EinsteinModeSpectral.v) |
| KKPR_G47_Dynamics | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/kkpr-g47/KKPR_G47_Dynamics.lean) |
| KKPR_G47_Dynamics | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/kkpr-g47/KKPR_G47_Dynamics.v) |
| KKPEntropy | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/proofs/kkp-entropy-audit/KKPEntropy.lean) |
| KKPEntropy | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/proofs/kkp-entropy-audit/KKPEntropy.v) |
| Heron | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/proofs/kkp-r-heron/Heron.lean) |
| Heron | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/proofs/kkp-r-heron/Heron.v) |
| Variational | Lean 4 | [source](https://github.com/nicholaskouns-create/Identity/blob/main/research/e47-quantum-energy/Variational.lean) |
| Variational | Coq/Rocq | [source](https://github.com/nicholaskouns-create/Identity/blob/main/research/e47-quantum-energy/Variational.v) |

### Additional Identity modules

- [formal/e47/consolidated/kartekeya/kernel-residual/Algebra.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/kartekeya/kernel-residual/Algebra.lean)
- [formal/e47/consolidated/kartekeya/kernel-residual/Bounds.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/kartekeya/kernel-residual/Bounds.lean)
- [formal/e47/consolidated/kartekeya/kernel-residual/Certificate.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/kartekeya/kernel-residual/Certificate.lean)
- [formal/e47/consolidated/kartekeya/kernel-residual/Witness.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/e47/consolidated/kartekeya/kernel-residual/Witness.lean)
- [formal/upstream/aesop/Aesop.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop.lean)
- [formal/upstream/aesop/Aesop/BaseM.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BaseM.lean)
- [formal/upstream/aesop/Aesop/Builder.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder.lean)
- [formal/upstream/aesop/Aesop/Builder/Apply.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Apply.lean)
- [formal/upstream/aesop/Aesop/Builder/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Basic.lean)
- [formal/upstream/aesop/Aesop/Builder/Cases.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Cases.lean)
- [formal/upstream/aesop/Aesop/Builder/Constructors.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Constructors.lean)
- [formal/upstream/aesop/Aesop/Builder/Default.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Default.lean)
- [formal/upstream/aesop/Aesop/Builder/Forward.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Forward.lean)
- [formal/upstream/aesop/Aesop/Builder/NormSimp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/NormSimp.lean)
- [formal/upstream/aesop/Aesop/Builder/Tactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Tactic.lean)
- [formal/upstream/aesop/Aesop/Builder/Unfold.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Builder/Unfold.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/ApplyHyps.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/ApplyHyps.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/Assumption.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/Assumption.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/DestructProducts.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/DestructProducts.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/Ext.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/Ext.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/Intros.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/Intros.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/Rfl.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/Rfl.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/Split.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/Split.lean)
- [formal/upstream/aesop/Aesop/BuiltinRules/Subst.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/BuiltinRules/Subst.lean)
- [formal/upstream/aesop/Aesop/Check.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Check.lean)
- [formal/upstream/aesop/Aesop/Constants.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Constants.lean)
- [formal/upstream/aesop/Aesop/EMap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/EMap.lean)
- [formal/upstream/aesop/Aesop/ElabM.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/ElabM.lean)
- [formal/upstream/aesop/Aesop/Exception.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Exception.lean)
- [formal/upstream/aesop/Aesop/Forward/CompleteMatchQueue.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/CompleteMatchQueue.lean)
- [formal/upstream/aesop/Aesop/Forward/LevelIndex.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/LevelIndex.lean)
- [formal/upstream/aesop/Aesop/Forward/Match.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/Match.lean)
- [formal/upstream/aesop/Aesop/Forward/Match/Types.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/Match/Types.lean)
- [formal/upstream/aesop/Aesop/Forward/PremiseIndex.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/PremiseIndex.lean)
- [formal/upstream/aesop/Aesop/Forward/RuleInfo.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/RuleInfo.lean)
- [formal/upstream/aesop/Aesop/Forward/SlotIndex.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/SlotIndex.lean)
- [formal/upstream/aesop/Aesop/Forward/State.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/State.lean)
- [formal/upstream/aesop/Aesop/Forward/State/ApplyGoalDiff.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/State/ApplyGoalDiff.lean)
- [formal/upstream/aesop/Aesop/Forward/State/Initial.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/State/Initial.lean)
- [formal/upstream/aesop/Aesop/Forward/State/UpdateGoal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/State/UpdateGoal.lean)
- [formal/upstream/aesop/Aesop/Forward/Substitution.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Forward/Substitution.lean)
- [formal/upstream/aesop/Aesop/Frontend.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend.lean)
- [formal/upstream/aesop/Aesop/Frontend/Attribute.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/Attribute.lean)
- [formal/upstream/aesop/Aesop/Frontend/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/Basic.lean)
- [formal/upstream/aesop/Aesop/Frontend/Command.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/Command.lean)
- [formal/upstream/aesop/Aesop/Frontend/Extension.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/Extension.lean)
- [formal/upstream/aesop/Aesop/Frontend/Extension/Init.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/Extension/Init.lean)
- [formal/upstream/aesop/Aesop/Frontend/RuleExpr.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/RuleExpr.lean)
- [formal/upstream/aesop/Aesop/Frontend/Saturate.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/Saturate.lean)
- [formal/upstream/aesop/Aesop/Frontend/Tactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Frontend/Tactic.lean)
- [formal/upstream/aesop/Aesop/Index.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Index.lean)
- [formal/upstream/aesop/Aesop/Index/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Index/Basic.lean)
- [formal/upstream/aesop/Aesop/Index/DiscrKeyConfig.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Index/DiscrKeyConfig.lean)
- [formal/upstream/aesop/Aesop/Index/DiscrTreeConfig.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Index/DiscrTreeConfig.lean)
- [formal/upstream/aesop/Aesop/Index/Forward.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Index/Forward.lean)
- [formal/upstream/aesop/Aesop/Index/RulePattern.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Index/RulePattern.lean)
- [formal/upstream/aesop/Aesop/Main.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Main.lean)
- [formal/upstream/aesop/Aesop/Nanos.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Nanos.lean)
- [formal/upstream/aesop/Aesop/Options.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Options.lean)
- [formal/upstream/aesop/Aesop/Options/Internal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Options/Internal.lean)
- [formal/upstream/aesop/Aesop/Options/Public.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Options/Public.lean)
- [formal/upstream/aesop/Aesop/Percent.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Percent.lean)
- [formal/upstream/aesop/Aesop/Rule.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Rule.lean)
- [formal/upstream/aesop/Aesop/Rule/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Rule/Basic.lean)
- [formal/upstream/aesop/Aesop/Rule/Forward.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Rule/Forward.lean)
- [formal/upstream/aesop/Aesop/Rule/Name.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Rule/Name.lean)
- [formal/upstream/aesop/Aesop/RulePattern.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RulePattern.lean)
- [formal/upstream/aesop/Aesop/RulePattern/Cache.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RulePattern/Cache.lean)
- [formal/upstream/aesop/Aesop/RuleSet.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleSet.lean)
- [formal/upstream/aesop/Aesop/RuleSet/Filter.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleSet/Filter.lean)
- [formal/upstream/aesop/Aesop/RuleSet/Member.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleSet/Member.lean)
- [formal/upstream/aesop/Aesop/RuleSet/Name.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleSet/Name.lean)
- [formal/upstream/aesop/Aesop/RuleTac.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Apply.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Apply.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Basic.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Cases.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Cases.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Descr.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Descr.lean)
- [formal/upstream/aesop/Aesop/RuleTac/ElabRuleTerm.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/ElabRuleTerm.lean)
- [formal/upstream/aesop/Aesop/RuleTac/FVarIdSubst.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/FVarIdSubst.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Forward.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Forward.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Forward/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Forward/Basic.lean)
- [formal/upstream/aesop/Aesop/RuleTac/GoalDiff.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/GoalDiff.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Preprocess.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Preprocess.lean)
- [formal/upstream/aesop/Aesop/RuleTac/RuleTerm.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/RuleTerm.lean)
- [formal/upstream/aesop/Aesop/RuleTac/Tactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/RuleTac/Tactic.lean)
- [formal/upstream/aesop/Aesop/Saturate.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Saturate.lean)
- [formal/upstream/aesop/Aesop/Script/Check.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/Check.lean)
- [formal/upstream/aesop/Aesop/Script/CtorNames.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/CtorNames.lean)
- [formal/upstream/aesop/Aesop/Script/GoalWithMVars.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/GoalWithMVars.lean)
- [formal/upstream/aesop/Aesop/Script/Main.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/Main.lean)
- [formal/upstream/aesop/Aesop/Script/OptimizeSyntax.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/OptimizeSyntax.lean)
- [formal/upstream/aesop/Aesop/Script/SScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/SScript.lean)
- [formal/upstream/aesop/Aesop/Script/ScriptM.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/ScriptM.lean)
- [formal/upstream/aesop/Aesop/Script/SpecificTactics.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/SpecificTactics.lean)
- [formal/upstream/aesop/Aesop/Script/Step.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/Step.lean)
- [formal/upstream/aesop/Aesop/Script/StructureDynamic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/StructureDynamic.lean)
- [formal/upstream/aesop/Aesop/Script/StructureStatic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/StructureStatic.lean)
- [formal/upstream/aesop/Aesop/Script/Tactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/Tactic.lean)
- [formal/upstream/aesop/Aesop/Script/TacticState.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/TacticState.lean)
- [formal/upstream/aesop/Aesop/Script/UScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/UScript.lean)
- [formal/upstream/aesop/Aesop/Script/UScriptToSScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/UScriptToSScript.lean)
- [formal/upstream/aesop/Aesop/Script/Util.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Script/Util.lean)
- [formal/upstream/aesop/Aesop/Search/ExpandSafePrefix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/ExpandSafePrefix.lean)
- [formal/upstream/aesop/Aesop/Search/Expansion.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/Expansion.lean)
- [formal/upstream/aesop/Aesop/Search/Expansion/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/Expansion/Basic.lean)
- [formal/upstream/aesop/Aesop/Search/Expansion/Norm.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/Expansion/Norm.lean)
- [formal/upstream/aesop/Aesop/Search/Expansion/Simp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/Expansion/Simp.lean)
- [formal/upstream/aesop/Aesop/Search/Main.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/Main.lean)
- [formal/upstream/aesop/Aesop/Search/Queue.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/Queue.lean)
- [formal/upstream/aesop/Aesop/Search/Queue/Class.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/Queue/Class.lean)
- [formal/upstream/aesop/Aesop/Search/RuleSelection.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/RuleSelection.lean)
- [formal/upstream/aesop/Aesop/Search/SearchM.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Search/SearchM.lean)
- [formal/upstream/aesop/Aesop/Stats/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Stats/Basic.lean)
- [formal/upstream/aesop/Aesop/Stats/Extension.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Stats/Extension.lean)
- [formal/upstream/aesop/Aesop/Stats/File.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Stats/File.lean)
- [formal/upstream/aesop/Aesop/Stats/Report.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Stats/Report.lean)
- [formal/upstream/aesop/Aesop/Tracing.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tracing.lean)
- [formal/upstream/aesop/Aesop/Tree.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree.lean)
- [formal/upstream/aesop/Aesop/Tree/AddRapp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/AddRapp.lean)
- [formal/upstream/aesop/Aesop/Tree/Check.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/Check.lean)
- [formal/upstream/aesop/Aesop/Tree/Data.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/Data.lean)
- [formal/upstream/aesop/Aesop/Tree/Data/ForwardRuleMatches.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/Data/ForwardRuleMatches.lean)
- [formal/upstream/aesop/Aesop/Tree/ExtractProof.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/ExtractProof.lean)
- [formal/upstream/aesop/Aesop/Tree/ExtractScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/ExtractScript.lean)
- [formal/upstream/aesop/Aesop/Tree/Free.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/Free.lean)
- [formal/upstream/aesop/Aesop/Tree/RunMetaM.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/RunMetaM.lean)
- [formal/upstream/aesop/Aesop/Tree/State.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/State.lean)
- [formal/upstream/aesop/Aesop/Tree/Stats.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/Stats.lean)
- [formal/upstream/aesop/Aesop/Tree/Tracing.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/Tracing.lean)
- [formal/upstream/aesop/Aesop/Tree/Traversal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/Traversal.lean)
- [formal/upstream/aesop/Aesop/Tree/TreeM.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/TreeM.lean)
- [formal/upstream/aesop/Aesop/Tree/UnsafeQueue.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Tree/UnsafeQueue.lean)
- [formal/upstream/aesop/Aesop/Util/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/Basic.lean)
- [formal/upstream/aesop/Aesop/Util/EqualUpToIds.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/EqualUpToIds.lean)
- [formal/upstream/aesop/Aesop/Util/OrderedHashSet.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/OrderedHashSet.lean)
- [formal/upstream/aesop/Aesop/Util/Tactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/Tactic.lean)
- [formal/upstream/aesop/Aesop/Util/Tactic/Ext.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/Tactic/Ext.lean)
- [formal/upstream/aesop/Aesop/Util/Tactic/Unfold.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/Tactic/Unfold.lean)
- [formal/upstream/aesop/Aesop/Util/Unfold.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/Unfold.lean)
- [formal/upstream/aesop/Aesop/Util/UnionFind.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/UnionFind.lean)
- [formal/upstream/aesop/Aesop/Util/UnorderedArraySet.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/Aesop/Util/UnorderedArraySet.lean)
- [formal/upstream/aesop/AesopTest/10.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/10.lean)
- [formal/upstream/aesop/AesopTest/12.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/12.lean)
- [formal/upstream/aesop/AesopTest/125.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/125.lean)
- [formal/upstream/aesop/AesopTest/126.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/126.lean)
- [formal/upstream/aesop/AesopTest/13.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/13.lean)
- [formal/upstream/aesop/AesopTest/13_2.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/13_2.lean)
- [formal/upstream/aesop/AesopTest/18.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/18.lean)
- [formal/upstream/aesop/AesopTest/2.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/2.lean)
- [formal/upstream/aesop/AesopTest/20.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/20.lean)
- [formal/upstream/aesop/AesopTest/203.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/203.lean)
- [formal/upstream/aesop/AesopTest/205.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/205.lean)
- [formal/upstream/aesop/AesopTest/207.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/207.lean)
- [formal/upstream/aesop/AesopTest/23.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/23.lean)
- [formal/upstream/aesop/AesopTest/26.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/26.lean)
- [formal/upstream/aesop/AesopTest/27.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/27.lean)
- [formal/upstream/aesop/AesopTest/284.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/284.lean)
- [formal/upstream/aesop/AesopTest/41.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/41.lean)
- [formal/upstream/aesop/AesopTest/43.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/43.lean)
- [formal/upstream/aesop/AesopTest/AddRulesCommand.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/AddRulesCommand.lean)
- [formal/upstream/aesop/AesopTest/Aesop.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Aesop.lean)
- [formal/upstream/aesop/AesopTest/AllWeaken.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/AllWeaken.lean)
- [formal/upstream/aesop/AesopTest/ApplyHypsTransparency.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ApplyHypsTransparency.lean)
- [formal/upstream/aesop/AesopTest/ApplyTransparency.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ApplyTransparency.lean)
- [formal/upstream/aesop/AesopTest/AssumptionTransparency.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/AssumptionTransparency.lean)
- [formal/upstream/aesop/AesopTest/AuxDecl.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/AuxDecl.lean)
- [formal/upstream/aesop/AesopTest/BigStep.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/BigStep.lean)
- [formal/upstream/aesop/AesopTest/Cases.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Cases.lean)
- [formal/upstream/aesop/AesopTest/CasesScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/CasesScript.lean)
- [formal/upstream/aesop/AesopTest/CasesTransparency.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/CasesTransparency.lean)
- [formal/upstream/aesop/AesopTest/CasesTypeSynonym.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/CasesTypeSynonym.lean)
- [formal/upstream/aesop/AesopTest/Com.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Com.lean)
- [formal/upstream/aesop/AesopTest/CompositeLocalRuleTerm.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/CompositeLocalRuleTerm.lean)
- [formal/upstream/aesop/AesopTest/ConstructorEquations.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ConstructorEquations.lean)
- [formal/upstream/aesop/AesopTest/Constructors.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Constructors.lean)
- [formal/upstream/aesop/AesopTest/CustomIndexing.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/CustomIndexing.lean)
- [formal/upstream/aesop/AesopTest/CustomTactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/CustomTactic.lean)
- [formal/upstream/aesop/AesopTest/DefaultRuleSets.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/DefaultRuleSets.lean)
- [formal/upstream/aesop/AesopTest/DefaultRuleSetsInit.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/DefaultRuleSetsInit.lean)
- [formal/upstream/aesop/AesopTest/DestructProducts.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/DestructProducts.lean)
- [formal/upstream/aesop/AesopTest/DestructProductsTransparency.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/DestructProductsTransparency.lean)
- [formal/upstream/aesop/AesopTest/DocLists.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/DocLists.lean)
- [formal/upstream/aesop/AesopTest/DroppedMVars.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/DroppedMVars.lean)
- [formal/upstream/aesop/AesopTest/ElabConfig.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ElabConfig.lean)
- [formal/upstream/aesop/AesopTest/EnableUnfold.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/EnableUnfold.lean)
- [formal/upstream/aesop/AesopTest/EqualUpToIds.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/EqualUpToIds.lean)
- [formal/upstream/aesop/AesopTest/Erase.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Erase.lean)
- [formal/upstream/aesop/AesopTest/EraseSimp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/EraseSimp.lean)
- [formal/upstream/aesop/AesopTest/EraseUnfold.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/EraseUnfold.lean)
- [formal/upstream/aesop/AesopTest/Ext.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Ext.lean)
- [formal/upstream/aesop/AesopTest/ExtScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ExtScript.lean)
- [formal/upstream/aesop/AesopTest/Filter.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Filter.lean)
- [formal/upstream/aesop/AesopTest/Forward.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Forward.lean)
- [formal/upstream/aesop/AesopTest/ForwardConstant.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ForwardConstant.lean)
- [formal/upstream/aesop/AesopTest/ForwardRedundantHypsWithMVars.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ForwardRedundantHypsWithMVars.lean)
- [formal/upstream/aesop/AesopTest/ForwardStatelessInstances.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ForwardStatelessInstances.lean)
- [formal/upstream/aesop/AesopTest/ForwardTransparency.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ForwardTransparency.lean)
- [formal/upstream/aesop/AesopTest/ForwardUnknownFVar.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ForwardUnknownFVar.lean)
- [formal/upstream/aesop/AesopTest/GlobalRuleIdentErrorChecking.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/GlobalRuleIdentErrorChecking.lean)
- [formal/upstream/aesop/AesopTest/IncompleteScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/IncompleteScript.lean)
- [formal/upstream/aesop/AesopTest/Indent.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Indent.lean)
- [formal/upstream/aesop/AesopTest/Intros.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Intros.lean)
- [formal/upstream/aesop/AesopTest/IntrosAllTransparency.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/IntrosAllTransparency.lean)
- [formal/upstream/aesop/AesopTest/Jesse.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Jesse.lean)
- [formal/upstream/aesop/AesopTest/LegacyForward.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/LegacyForward.lean)
- [formal/upstream/aesop/AesopTest/List.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/List.lean)
- [formal/upstream/aesop/AesopTest/LocalRuleSet.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/LocalRuleSet.lean)
- [formal/upstream/aesop/AesopTest/LocalTactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/LocalTactic.lean)
- [formal/upstream/aesop/AesopTest/Logic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Logic.lean)
- [formal/upstream/aesop/AesopTest/MVarsInInitialGoal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/MVarsInInitialGoal.lean)
- [formal/upstream/aesop/AesopTest/Metas.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Metas.lean)
- [formal/upstream/aesop/AesopTest/NameResolution.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/NameResolution.lean)
- [formal/upstream/aesop/AesopTest/NoImportClash.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/NoImportClash.lean)
- [formal/upstream/aesop/AesopTest/NoNormSimp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/NoNormSimp.lean)
- [formal/upstream/aesop/AesopTest/NoProgress.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/NoProgress.lean)
- [formal/upstream/aesop/AesopTest/Nonterminal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Nonterminal.lean)
- [formal/upstream/aesop/AesopTest/NormSimp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/NormSimp.lean)
- [formal/upstream/aesop/AesopTest/Persistence0.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Persistence0.lean)
- [formal/upstream/aesop/AesopTest/Persistence1.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Persistence1.lean)
- [formal/upstream/aesop/AesopTest/Persistence2.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Persistence2.lean)
- [formal/upstream/aesop/AesopTest/Persistence3.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Persistence3.lean)
- [formal/upstream/aesop/AesopTest/PostponeSafeRules.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/PostponeSafeRules.lean)
- [formal/upstream/aesop/AesopTest/RecursiveUnfoldRule.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RecursiveUnfoldRule.lean)
- [formal/upstream/aesop/AesopTest/RulePattern.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RulePattern.lean)
- [formal/upstream/aesop/AesopTest/RulePatternLooseBVar.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RulePatternLooseBVar.lean)
- [formal/upstream/aesop/AesopTest/RulePatternUniverseBug.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RulePatternUniverseBug.lean)
- [formal/upstream/aesop/AesopTest/RuleSetNameHygiene0.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RuleSetNameHygiene0.lean)
- [formal/upstream/aesop/AesopTest/RuleSetNameHygiene1.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RuleSetNameHygiene1.lean)
- [formal/upstream/aesop/AesopTest/RuleSets0.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RuleSets0.lean)
- [formal/upstream/aesop/AesopTest/RuleSets1.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/RuleSets1.lean)
- [formal/upstream/aesop/AesopTest/Safe.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Safe.lean)
- [formal/upstream/aesop/AesopTest/SafeExtractionCopyIntroducedMVars.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/SafeExtractionCopyIntroducedMVars.lean)
- [formal/upstream/aesop/AesopTest/SafePrefixExpansionRappLimit.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/SafePrefixExpansionRappLimit.lean)
- [formal/upstream/aesop/AesopTest/SafePrefixInTerminalError.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/SafePrefixInTerminalError.lean)
- [formal/upstream/aesop/AesopTest/SaturatePerformance.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/SaturatePerformance.lean)
- [formal/upstream/aesop/AesopTest/ScriptWithOptions.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/ScriptWithOptions.lean)
- [formal/upstream/aesop/AesopTest/SeqCalcProver.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/SeqCalcProver.lean)
- [formal/upstream/aesop/AesopTest/SimpLetHypotheses.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/SimpLetHypotheses.lean)
- [formal/upstream/aesop/AesopTest/Simprocs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Simprocs.lean)
- [formal/upstream/aesop/AesopTest/Split.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Split.lean)
- [formal/upstream/aesop/AesopTest/SplitScript.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/SplitScript.lean)
- [formal/upstream/aesop/AesopTest/Stats.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Stats.lean)
- [formal/upstream/aesop/AesopTest/Strategy.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Strategy.lean)
- [formal/upstream/aesop/AesopTest/Subst.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Subst.lean)
- [formal/upstream/aesop/AesopTest/TacGen.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/TacGen.lean)
- [formal/upstream/aesop/AesopTest/TacticConfig.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/TacticConfig.lean)
- [formal/upstream/aesop/AesopTest/Tauto.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Tauto.lean)
- [formal/upstream/aesop/AesopTest/TerminalError.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/TerminalError.lean)
- [formal/upstream/aesop/AesopTest/TraceProof.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/TraceProof.lean)
- [formal/upstream/aesop/AesopTest/TryThisIndentation.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/TryThisIndentation.lean)
- [formal/upstream/aesop/AesopTest/Unfold.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/Unfold.lean)
- [formal/upstream/aesop/AesopTest/UnreachableTacticLinter.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/UnreachableTacticLinter.lean)
- [formal/upstream/aesop/AesopTest/WarnApplyIff.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/aesop/AesopTest/WarnApplyIff.lean)
- [formal/upstream/math-comp/algebra/algebra.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/algebra.v)
- [formal/upstream/math-comp/algebra/all_algebra.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/all_algebra.v)
- [formal/upstream/math-comp/algebra/archimedean.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/archimedean.v)
- [formal/upstream/math-comp/algebra/arithmetic_tactic.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/arithmetic_tactic.v)
- [formal/upstream/math-comp/algebra/binnums.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/binnums.v)
- [formal/upstream/math-comp/algebra/countalg.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/countalg.v)
- [formal/upstream/math-comp/algebra/field_tactic.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/field_tactic.v)
- [formal/upstream/math-comp/algebra/finalg.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/finalg.v)
- [formal/upstream/math-comp/algebra/fraction.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/fraction.v)
- [formal/upstream/math-comp/algebra/intdiv.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/intdiv.v)
- [formal/upstream/math-comp/algebra/interval_inference.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/interval_inference.v)
- [formal/upstream/math-comp/algebra/lra.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/lra.v)
- [formal/upstream/math-comp/algebra/matrix.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/matrix.v)
- [formal/upstream/math-comp/algebra/mxalgebra.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/mxalgebra.v)
- [formal/upstream/math-comp/algebra/mxpoly.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/mxpoly.v)
- [formal/upstream/math-comp/algebra/mxred.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/mxred.v)
- [formal/upstream/math-comp/algebra/poly.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/poly.v)
- [formal/upstream/math-comp/algebra/polyXY.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/polyXY.v)
- [formal/upstream/math-comp/algebra/polydiv.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/polydiv.v)
- [formal/upstream/math-comp/algebra/qpoly.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/qpoly.v)
- [formal/upstream/math-comp/algebra/rat.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/rat.v)
- [formal/upstream/math-comp/algebra/ring.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/ring.v)
- [formal/upstream/math-comp/algebra/ring_quotient.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/ring_quotient.v)
- [formal/upstream/math-comp/algebra/ring_tactic.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/ring_tactic.v)
- [formal/upstream/math-comp/algebra/sesquilinear.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/sesquilinear.v)
- [formal/upstream/math-comp/algebra/spectral.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/spectral.v)
- [formal/upstream/math-comp/algebra/ssrint.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/ssrint.v)
- [formal/upstream/math-comp/algebra/tensor.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/tensor.v)
- [formal/upstream/math-comp/algebra/vector.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/vector.v)
- [formal/upstream/math-comp/algebra/zmodp.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/algebra/zmodp.v)
- [formal/upstream/math-comp/group_representation/all_character.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/all_character.v)
- [formal/upstream/math-comp/group_representation/character.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/character.v)
- [formal/upstream/math-comp/group_representation/classfun.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/classfun.v)
- [formal/upstream/math-comp/group_representation/group_representation.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/group_representation.v)
- [formal/upstream/math-comp/group_representation/inertia.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/inertia.v)
- [formal/upstream/math-comp/group_representation/integral_char.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/integral_char.v)
- [formal/upstream/math-comp/group_representation/mxabelem.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/mxabelem.v)
- [formal/upstream/math-comp/group_representation/mxrepresentation.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/mxrepresentation.v)
- [formal/upstream/math-comp/group_representation/vcharacter.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/math-comp/group_representation/vcharacter.v)
- [formal/upstream/mathcomp-analysis/theories/all_analysis.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/all_analysis.v)
- [formal/upstream/mathcomp-analysis/theories/borel_hierarchy.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/borel_hierarchy.v)
- [formal/upstream/mathcomp-analysis/theories/cantor.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/cantor.v)
- [formal/upstream/mathcomp-analysis/theories/charge.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/charge.v)
- [formal/upstream/mathcomp-analysis/theories/convex.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/convex.v)
- [formal/upstream/mathcomp-analysis/theories/derive.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/derive.v)
- [formal/upstream/mathcomp-analysis/theories/ereal.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/ereal.v)
- [formal/upstream/mathcomp-analysis/theories/ess_sup_inf.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/ess_sup_inf.v)
- [formal/upstream/mathcomp-analysis/theories/esum.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/esum.v)
- [formal/upstream/mathcomp-analysis/theories/exp.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/exp.v)
- [formal/upstream/mathcomp-analysis/theories/ftc.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/ftc.v)
- [formal/upstream/mathcomp-analysis/theories/gauss_integral.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/gauss_integral.v)
- [formal/upstream/mathcomp-analysis/theories/hoelder.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/hoelder.v)
- [formal/upstream/mathcomp-analysis/theories/kernel.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/kernel.v)
- [formal/upstream/mathcomp-analysis/theories/landau.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/landau.v)
- [formal/upstream/mathcomp-analysis/theories/lebesgue_measure.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/lebesgue_measure.v)
- [formal/upstream/mathcomp-analysis/theories/lebesgue_stieltjes_measure.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/lebesgue_stieltjes_measure.v)
- [formal/upstream/mathcomp-analysis/theories/measurable_realfun.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/measurable_realfun.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/complete_normed_module.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/complete_normed_module.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/ereal_normedtype.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/ereal_normedtype.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/matrix_normedtype.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/matrix_normedtype.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/normed_module.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/normed_module.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/normedtype.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/normedtype.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/num_normedtype.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/num_normedtype.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/pseudometric_normed_Zmodule.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/pseudometric_normed_Zmodule.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/tvs.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/tvs.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/urysohn.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/urysohn.v)
- [formal/upstream/mathcomp-analysis/theories/normedtype_theory/vitali_lemma.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/normedtype_theory/vitali_lemma.v)
- [formal/upstream/mathcomp-analysis/theories/numfun.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/numfun.v)
- [formal/upstream/mathcomp-analysis/theories/pi_irrational.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/pi_irrational.v)
- [formal/upstream/mathcomp-analysis/theories/realfun.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/realfun.v)
- [formal/upstream/mathcomp-analysis/theories/sequences.v](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathcomp-analysis/theories/sequences.v)
- [formal/upstream/mathlib4/Archive.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Archive.lean)
- [formal/upstream/mathlib4/Counterexamples.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Counterexamples.lean)
- [formal/upstream/mathlib4/Mathlib.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib.lean)
- [formal/upstream/mathlib4/Mathlib/Data/BitVec.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/BitVec.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Bracket.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Bracket.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Bundle.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Bundle.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Char.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Char.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Dyadic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Dyadic.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Erased.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Erased.lean)
- [formal/upstream/mathlib4/Mathlib/Data/FinEnum.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/FinEnum.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Finmap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Finmap.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Holor.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Holor.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Ineq.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Ineq.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Action.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Action.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Auto.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Auto.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Basis.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Basis.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Bilinear.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Bilinear.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Block.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Block.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Cartan.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Cartan.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/ColumnRowPartitioned.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/ColumnRowPartitioned.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Composition.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Composition.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/DMatrix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/DMatrix.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Diagonal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Diagonal.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/DualNumber.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/DualNumber.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Invertible.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Invertible.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Mul.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Mul.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/PEquiv.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/PEquiv.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Matrix/Reflection.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Matrix/Reflection.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Opposite.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Opposite.lean)
- [formal/upstream/mathlib4/Mathlib/Data/PEquiv.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/PEquiv.lean)
- [formal/upstream/mathlib4/Mathlib/Data/PFun.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/PFun.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Part.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Part.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Quot.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Quot.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Rel.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Rel.lean)
- [formal/upstream/mathlib4/Mathlib/Data/SProd.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/SProd.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Semiquot.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Semiquot.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Subtype.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Subtype.lean)
- [formal/upstream/mathlib4/Mathlib/Data/SubtypeNeLift.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/SubtypeNeLift.lean)
- [formal/upstream/mathlib4/Mathlib/Data/TwoPointing.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/TwoPointing.lean)
- [formal/upstream/mathlib4/Mathlib/Data/TypeVec.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/TypeVec.lean)
- [formal/upstream/mathlib4/Mathlib/Data/UInt.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/UInt.lean)
- [formal/upstream/mathlib4/Mathlib/Data/ULift.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/ULift.lean)
- [formal/upstream/mathlib4/Mathlib/Data/Vector3.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Data/Vector3.lean)
- [formal/upstream/mathlib4/Mathlib/Init.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Init.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/AnnihilatingPolynomial.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/AnnihilatingPolynomial.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/BilinearMap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/BilinearMap.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Center.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Center.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Charpoly/BaseChange.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Charpoly/BaseChange.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Charpoly/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Charpoly/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Charpoly/ToMatrix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Charpoly/ToMatrix.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Coevaluation.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Coevaluation.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Contraction.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Contraction.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/ConvexSpace.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/ConvexSpace.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Countable.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Countable.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/CrossProduct.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/CrossProduct.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/DFinsupp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/DFinsupp.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Determinant.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Determinant.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Constructions.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Constructions.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/DivisionRing.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/DivisionRing.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/ErdosKaplansky.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/ErdosKaplansky.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Finite.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Finite.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Finrank.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Finrank.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Free.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Free.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/FreeAndStrongRankCondition.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/FreeAndStrongRankCondition.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/LinearMap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/LinearMap.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Localization.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Localization.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/OrzechProperty.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/OrzechProperty.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/RankNullity.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/RankNullity.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/StrongRankCondition.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/StrongRankCondition.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Subsingleton.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Subsingleton.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Torsion/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Torsion/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Torsion/Finite.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Dimension/Torsion/Finite.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Charpoly.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Charpoly.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/ContinuousLinearMap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/ContinuousLinearMap.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Matrix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Matrix.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Minpoly.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Minpoly.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Pi.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Pi.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Semisimple.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Semisimple.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Triangularizable.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Triangularizable.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Zero.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Eigenspace/Zero.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteDimensional/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteDimensional/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteDimensional/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteDimensional/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteDimensional/Lemmas.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteDimensional/Lemmas.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteSpan.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/FiniteSpan.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/FixedSubmodule.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/FixedSubmodule.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/FreeAlgebra.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/FreeAlgebra.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Goursat.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Goursat.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/InvariantBasisNumber.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/InvariantBasisNumber.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Isomorphisms.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Isomorphisms.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/JordanChevalley.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/JordanChevalley.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Lagrange.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Lagrange.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/LeftExact.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/LeftExact.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/LinearDisjoint.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/LinearDisjoint.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/LinearPMap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/LinearPMap.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/AbsoluteValue.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/AbsoluteValue.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Action.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Action.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Adjugate.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Adjugate.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Array.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Array.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/BaseChange.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/BaseChange.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Basis.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Basis.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Bilinear.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Bilinear.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/BilinearForm.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/BilinearForm.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Block.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Block.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Cartan.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Cartan.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Cartan/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Cartan/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Cartan/Realisation.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Cartan/Realisation.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/CharP.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/CharP.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Coeff.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Coeff.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Disc.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Disc.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Eigs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Eigs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/FiniteField.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/FiniteField.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/LinearMap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/LinearMap.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Minpoly.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Minpoly.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Univ.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Charpoly/Univ.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Circulant.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Circulant.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ConjTranspose.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ConjTranspose.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Bird/Correctness.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Bird/Correctness.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Bird/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Bird/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Misc.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/Misc.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/TotallyNonneg.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/TotallyNonneg.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/TotallyUnimodular.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Determinant/TotallyUnimodular.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Diagonal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Diagonal.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/DotProduct.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/DotProduct.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Dual.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Dual.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/DualNumber.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/DualNumber.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Echelon/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Echelon/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Echelon/Decomposition.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Echelon/Decomposition.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Echelon/Pivot.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Echelon/Pivot.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ElementaryRowOperations.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ElementaryRowOperations.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/FiniteDimensional.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/FiniteDimensional.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/FixedDetMatrices.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/FixedDetMatrices.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Card.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Card.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/FinTwo.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/FinTwo.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/MvPolynomial.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/MvPolynomial.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Projective.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/GeneralLinearGroup/Projective.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Gershgorin.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Gershgorin.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hadamard.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hadamard.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/HadamardMatrix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/HadamardMatrix.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hermitian.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hermitian.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hessenberg/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hessenberg/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hessenberg/Similarity.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Hessenberg/Similarity.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Ideal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Ideal.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Integer.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Integer.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/InvariantBasisNumber.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/InvariantBasisNumber.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Invertible.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Invertible.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Irreducible/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Irreducible/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/IsDiag.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/IsDiag.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Kronecker.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Kronecker.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Module.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Module.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/MvPolynomial.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/MvPolynomial.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Nondegenerate.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Nondegenerate.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Nonsingular.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Nonsingular.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/NonsingularInverse.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/NonsingularInverse.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Notation.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Notation.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Orthogonal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Orthogonal.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Permanent.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Permanent.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Permutation.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Permutation.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Polynomial.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Polynomial.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/PosDef.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/PosDef.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ProjectiveSpecialLinearGroup.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ProjectiveSpecialLinearGroup.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Rank.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Rank.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Reindex.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Reindex.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/RowCol.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/RowCol.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SchurComplement.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SchurComplement.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SemiringInverse.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SemiringInverse.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SesquilinearForm.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SesquilinearForm.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SpecialLinearGroup.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/SpecialLinearGroup.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/StdBasis.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/StdBasis.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Stochastic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Stochastic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Swap.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Swap.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Symmetric.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Symmetric.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ToLin.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ToLin.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ToLinearEquiv.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ToLinearEquiv.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Trace.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Trace.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Transvection.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Transvection.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Unique.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Unique.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Vec.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/Vec.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/WithConv.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/WithConv.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ZMatrix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ZMatrix.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ZPow.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Matrix/ZPow.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Orientation.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Orientation.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PID.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PID.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Pi.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Pi.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Basis.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Basis.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/DFinsupp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/DFinsupp.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/DirectSum.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/DirectSum.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Dual.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Dual.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Finite.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Finite.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Finsupp.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Finsupp.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Generators.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/PiTensorProduct/Generators.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Prod.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Prod.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Projection.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Projection.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Ray.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Ray.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Reflection.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Reflection.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Base.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Base.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/BaseChange.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/BaseChange.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/BaseExists.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/BaseExists.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/CartanMatrix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/CartanMatrix.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Chain.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Chain.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/CanonicalBilinear.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/CanonicalBilinear.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/G2.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/G2.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/Lemmas.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/Lemmas.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/Nondegenerate.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Finite/Nondegenerate.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Basis.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Basis.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Lemmas.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Lemmas.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Relations.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Relations.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Semisimple.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/GeckConstruction/Semisimple.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Hom.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Hom.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Irreducible.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Irreducible.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/IsValuedIn.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/IsValuedIn.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/OfBilinear.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/OfBilinear.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Reduced.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/Reduced.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/RootPairingCat.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/RootPairingCat.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/RootPositive.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/RootPositive.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/WeylGroup.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/RootSystem/WeylGroup.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Semisimple.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Semisimple.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/SpecialLinearGroup.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/SpecialLinearGroup.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/StdBasis.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/StdBasis.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/SymplecticGroup.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/SymplecticGroup.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Associator.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Associator.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Basis.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Basis.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Decomposition.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Decomposition.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Defs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Defs.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/DirectLimit.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/DirectLimit.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Finiteness.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Finiteness.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Free.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Free.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Graded/External.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Graded/External.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Graded/Internal.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Graded/Internal.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Lift.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Lift.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Map.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Map.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Matrix.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Matrix.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Opposite.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Opposite.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Pi.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Pi.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Prod.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Prod.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Quotient.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Quotient.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/RightExactness.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/RightExactness.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Subalgebra.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Subalgebra.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Submodule.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Submodule.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Tower.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Tower.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Vanishing.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/TensorProduct/Vanishing.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Trace.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Trace.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Unimodular.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Unimodular.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/UnitaryGroup.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/UnitaryGroup.lean)
- [formal/upstream/mathlib4/Mathlib/LinearAlgebra/Vandermonde.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/LinearAlgebra/Vandermonde.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Action.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Action.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/AlgebraRepresentation/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/AlgebraRepresentation/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Character.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Character.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Coinduced.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Coinduced.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Coinvariants.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Coinvariants.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Continuous/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Continuous/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Continuous/TopRep.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Continuous/TopRep.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Equiv.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Equiv.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/FDRep.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/FDRep.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/FinGroupCharZero.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/FinGroupCharZero.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/FiniteIndex.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/FiniteIndex.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/Functoriality.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/Functoriality.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/LowDegree.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/LowDegree.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/Sha.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/ContCohomology/Sha.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/FiniteCyclic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/FiniteCyclic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/FiniteCyclic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/FiniteCyclic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Functoriality.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Functoriality.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Hilbert90.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Hilbert90.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/LongExactSequence.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/LongExactSequence.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/LowDegree.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/LowDegree.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Shapiro.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupCohomology/Shapiro.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/FiniteCyclic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/FiniteCyclic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/Functoriality.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/Functoriality.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/LongExactSequence.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/LongExactSequence.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/LowDegree.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/LowDegree.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/Shapiro.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/GroupHomology/Shapiro.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/Resolution.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/Resolution.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/TateCohomology/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Homological/TateCohomology/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Induced.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Induced.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Intertwining.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Intertwining.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Invariants.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Invariants.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Irreducible.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Irreducible.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Maschke.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Maschke.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Rep/Basic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Rep/Basic.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Rep/Iso.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Rep/Iso.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Rep/Res.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Rep/Res.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Semisimple.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Semisimple.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Stabilizer.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Stabilizer.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Submodule.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Submodule.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Subrepresentation.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Subrepresentation.lean)
- [formal/upstream/mathlib4/Mathlib/RepresentationTheory/Tannaka.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/RepresentationTheory/Tannaka.lean)
- [formal/upstream/mathlib4/Mathlib/Tactic.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Mathlib/Tactic.lean)
- [formal/upstream/mathlib4/Wanted.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/Wanted.lean)
- [formal/upstream/mathlib4/docs.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/docs.lean)
- [formal/upstream/mathlib4/lakefile.lean](https://github.com/nicholaskouns-create/Identity/blob/main/formal/upstream/mathlib4/lakefile.lean)

## XIII. Adjacent repository source index

### E47-Kartekeya · original sources and mirrors
- [docs/emergent-spacetime/HalfOccupancy.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/emergent-spacetime/HalfOccupancy.lean)
- [docs/emergent-spacetime/HalfOccupancy.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/emergent-spacetime/HalfOccupancy.v)
- [docs/fun-with-einstein/EinsteinRecovery.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/fun-with-einstein/EinsteinRecovery.lean)
- [docs/fun-with-einstein/EinsteinRecovery.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/fun-with-einstein/EinsteinRecovery.v)
- [docs/fun-with-einstein/KKPSpectralBridge.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/fun-with-einstein/KKPSpectralBridge.lean)
- [docs/fun-with-einstein/KKPSpectralBridge.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/fun-with-einstein/KKPSpectralBridge.v)
- [docs/governance/E47UnverifiedSuite.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/governance/E47UnverifiedSuite.lean)
- [docs/governance/E47UnverifiedSuite.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/governance/E47UnverifiedSuite.v)
- [docs/kkpr-g47/KKPR_G47_Dynamics.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/kkpr-g47/KKPR_G47_Dynamics.lean)
- [docs/kkpr-g47/KKPR_G47_Dynamics.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/docs/kkpr-g47/KKPR_G47_Dynamics.v)
- [proofs/kkp-r-heron/Heron.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/proofs/kkp-r-heron/Heron.lean)
- [proofs/kkp-r-heron/Heron.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/proofs/kkp-r-heron/Heron.v)
- [research/e47-qgnn/lie-closure/coq/U5Closure.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47-qgnn/lie-closure/coq/U5Closure.v)
- [research/e47-quantum-energy/Variational.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47-quantum-energy/Variational.lean)
- [research/e47-quantum-energy/Variational.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47-quantum-energy/Variational.v)
- [research/e47/alpha-omega-spectral/AlphaVariational.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/alpha-omega-spectral/AlphaVariational.v)
- [research/e47/alpha-omega-spectral/TopologicalConstant.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/alpha-omega-spectral/TopologicalConstant.lean)
- [research/e47/alpha-omega-spectral/TopologicalConstant.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/alpha-omega-spectral/TopologicalConstant.v)
- [research/e47/exact_projector/E47VariationalAndProjector.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/exact_projector/E47VariationalAndProjector.lean)
- [research/e47/exact_projector/E47VariationalAndProjector.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/exact_projector/E47VariationalAndProjector.v)
- [research/e47/verification/kernel-residual-2026-11-20/Algebra.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/verification/kernel-residual-2026-11-20/Algebra.lean)
- [research/e47/verification/kernel-residual-2026-11-20/Bounds.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/verification/kernel-residual-2026-11-20/Bounds.lean)
- [research/e47/verification/kernel-residual-2026-11-20/Certificate.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/verification/kernel-residual-2026-11-20/Certificate.lean)
- [research/e47/verification/kernel-residual-2026-11-20/Witness.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/verification/kernel-residual-2026-11-20/Witness.lean)
- [research/omega-a5-2026-11-03/coq/A5Contraction.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/omega-a5-2026-11-03/coq/A5Contraction.v)
- [research/omega-a5-2026-11-03/lean/A5Contraction.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/omega-a5-2026-11-03/lean/A5Contraction.lean)
- [standard-model-derivation/E47_StandardModel_Derivation.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/standard-model-derivation/E47_StandardModel_Derivation.lean)
- [website/interfaces/e47-certification/bundle/coherence/E47FiveStageFilter.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/website/interfaces/e47-certification/bundle/coherence/E47FiveStageFilter.v)
- [website/interfaces/e47-quantum-energy/Variational.lean](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/website/interfaces/e47-quantum-energy/Variational.lean)
- [website/interfaces/e47-quantum-energy/Variational.v](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/website/interfaces/e47-quantum-energy/Variational.v)

### Time · original sources and mirrors
- [proofs/kkp-r-heron/Heron.lean](https://github.com/nicholaskouns-create/Time/blob/main/proofs/kkp-r-heron/Heron.lean)
- [proofs/kkp-r-heron/Heron.v](https://github.com/nicholaskouns-create/Time/blob/main/proofs/kkp-r-heron/Heron.v)
- [research/e47-quantum-energy/Variational.lean](https://github.com/nicholaskouns-create/Time/blob/main/research/e47-quantum-energy/Variational.lean)
- [research/e47-quantum-energy/Variational.v](https://github.com/nicholaskouns-create/Time/blob/main/research/e47-quantum-energy/Variational.v)
- [research/e47/clock-proofs/E47BlockCasimir.lean](https://github.com/nicholaskouns-create/Time/blob/main/research/e47/clock-proofs/E47BlockCasimir.lean)
- [research/e47/clock-proofs/SpinFlowBridge.lean](https://github.com/nicholaskouns-create/Time/blob/main/research/e47/clock-proofs/SpinFlowBridge.lean)
- [research/e47/clock-proofs/SpinFlowBridge.v](https://github.com/nicholaskouns-create/Time/blob/main/research/e47/clock-proofs/SpinFlowBridge.v)

### Genesis · original sources and mirrors
- [proofs/kkp-r-heron/Heron.lean](https://github.com/nicholaskouns-create/Genesis/blob/main/proofs/kkp-r-heron/Heron.lean)
- [proofs/kkp-r-heron/Heron.v](https://github.com/nicholaskouns-create/Genesis/blob/main/proofs/kkp-r-heron/Heron.v)
- [research/e47-quantum-energy/Variational.lean](https://github.com/nicholaskouns-create/Genesis/blob/main/research/e47-quantum-energy/Variational.lean)
- [research/e47-quantum-energy/Variational.v](https://github.com/nicholaskouns-create/Genesis/blob/main/research/e47-quantum-energy/Variational.v)
- [results/moment-selector/algebra/M.v](https://github.com/nicholaskouns-create/Genesis/blob/main/results/moment-selector/algebra/M.v)

### E47-Electroweak-Identities · original sources and mirrors
- [proofs/kkp-r-heron/Heron.lean](https://github.com/nicholaskouns-create/E47-Electroweak-Identities/blob/main/proofs/kkp-r-heron/Heron.lean)
- [proofs/kkp-r-heron/Heron.v](https://github.com/nicholaskouns-create/E47-Electroweak-Identities/blob/main/proofs/kkp-r-heron/Heron.v)
- [research/e47-quantum-energy/Variational.lean](https://github.com/nicholaskouns-create/E47-Electroweak-Identities/blob/main/research/e47-quantum-energy/Variational.lean)
- [research/e47-quantum-energy/Variational.v](https://github.com/nicholaskouns-create/E47-Electroweak-Identities/blob/main/research/e47-quantum-energy/Variational.v)

## XIV. Source and publication links

- [Identity formal sources](https://github.com/nicholaskouns-create/Identity/tree/main/formal/e47)
- [Identity prior compilation ledger](https://github.com/nicholaskouns-create/Identity/blob/main/verification/coq-sweep-2026-11-13/certificate.json)
- [Kartekeya variational compiler receipt](https://github.com/nicholaskouns-create/E47-Kartekeya/blob/main/research/e47/alpha-omega-spectral/coqc_receipt.txt)
- [Lean/Coq live explainer](https://nicholaskouns-create.github.io/Identity/site/proof/lean-coq/)

*Timestamped additive audit, 2026-12-02. This file retains independent proof instruments and unresolved status distinctions.*
