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

**Separate matrix-sign Newton addendum.** [The convergence certificate](E47_MATRIX_SIGN_NEWTON.md) derives the 9-step threshold and checks it in exact-rational Python. This is distinct from the scalar Heron theorem above. The companion Lean sources and their verification status are separate.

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

The tables below index first-party .lean and .v source files observed in accessible repositories (upstream Mathlib, MathComp and Aesop vendored source trees excluded). Coq .v files belonging to Verilog RTL are excluded. Mirrors may recur under several repositories. Classification by file name is navigational, not a claim about the entire content of each module.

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
