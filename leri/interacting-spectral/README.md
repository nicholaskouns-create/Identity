# KKP–R — Unified Interacting Spectral Field Theory

Nicholas Shane Kouns · Informational Geometrodynamics · 2026-12-14

Continuation of the recursive invariant continuity theorem. Additive research model; no existing architecture is replaced. Evidence: analytic derivations under explicit assumptions, fresh SymPy/NumPy/SciPy execution and ideal eight-qubit state-vector simulation. No physical hardware, empirical fit or new Lean/Coq compilation is claimed. No HOMEBASE evidence is used.

## I. Exact internal geometry

ℋ = V₂⊗V₂⊗V₂, dim ℋ=125.
C=Jₓ²+Jᵧ²+J𝓏², K=(C−6I)(C−30I), L=K².
P=limₜ→∞ exp(−tL), Q=I−P.
E₄₇=5V₂⊕2V₅, Tr P=47, LP=0.
Ω꜀=47/125, Tr(PJ₃²)=270, Tr(J₃²)=750, Ωₑₘ=9/25.
T=I−L/99144; PTⁿ=P; ‖Tⁿ−P‖₂=(15/17)ⁿ.

D(s)=exp(sP)=Q+eˢP.
A(s)=det(D(s))^(1/125)=exp(Ω꜀s).
f(s)=Tr(PD(s)J₃²)/750=(9/25)eˢ.
f(s)/f(0)=A(s)^(125/47).

These are exact identities, conditional only on the specified carrier, selector and definition of the projected trace. Choosing the projected rather than full trace is a model choice.

## II. Nonseparable covariant action

Signature (−,+,+,+), natural units, real s, complex 125-component φ, real U(1) gauge potential Aμ. Write Dμ=∇μ−iqAμJ₃; Fμν=∂μAν−∂νAμ. Set b=1+4Ω꜀=313/125.

U(φ)=m²φ†φ+ζφ†Lφ+λ(φ†φ)²/2+γ(φ†Pφ)(φ†Qφ).
V(s)=V₀ exp(bs).

S=∫√|g| [ R/(2κ) − M²(∂s)²/2 − V(s) − f(s)F²/(4g₀²) − A(s)²(Dμφ)†D^μφ − A(s)⁴U(φ) ] d⁴x.

Here κ, M², g₀, q, V₀, m², ζ, λ, γ are explicit model parameters; M²,g₀²,κ>0. The kinetic coefficients have the spectral dependence above; the absolute physical scales are not fixed by the rank. The potential choice V₀ exp(bs) preserves the prior determinant matter model. On a fixed background the mixed functional derivatives with respect to s and the gauge and matter fields are generically nonzero. For γ≠0 the potential explicitly couples P and Q matter. A constant projector is assumed, or a compatible connection ∇P=0.

## III. Gauge and matter equations

φ→exp(iqθJ₃)φ, Aμ→Aμ+∂μθ.
[P,J₃]=[L,J₃]=0, so the action is gauge invariant.
Let X=(Dμφ)†D^μφ, n=φ†φ, nP=φ†Pφ, nQ=φ†Qφ.

Dμ(A²D^μφ)−A⁴[m²φ+ζLφ+λnφ+γ(nQ Pφ+nP Qφ)]=0.

∇μ(f F^μν/g₀²)=j^ν,
j^ν=iqA²[φ†J₃D^νφ−(D^νφ)†J₃φ].
Antisymmetry implies ∇νj^ν=0.

## IV. Scalar and gravitational equations

T_mμν=A²[(Dμφ)†Dνφ+(Dνφ)†Dμφ]−gμν(A²X+A⁴U).
T_m=−2A²X−4A⁴U.
∂ℒ_m/∂s=Ω꜀ T_m.

M²□s−bV−f F²/(4g₀²)+Ω꜀ T_m=0.

T_sμν=M²∂μs∂νs−gμν[M²(∂s)²/2+V].
T_emμν=f/g₀²[Fμα Fν{}^α−gμν F²/4].

Gμν=κ(T_mμν+T_sμν+T_emμν).
The scalar equation gives the exact on-shell identity
V=(47/313)T_m+(M²/b)□s−f F²/(4bg₀²).

For constant s with F²=0, V=(47/313)T_m, giving
Gμν=κ[T_mμν−(47/313)T_m gμν+T_emμν].
Only when T_em=0 does this reduce to the earlier matter-only trace equation.
For V₀≠0 finite stationary s requires compatible signs of V₀ and T_m; T_m=0 has no finite stationary solution on this branch. The negative V₀ exponential is unbounded below, and a stable dust vacuum is not established. Dynamical and additional-potential branches must be distinguished.

Diffeomorphism invariance gives ∇^μ(T_m+T_s+T_em)μν=0 on shell, in agreement with Bianchi. More explicitly, ∇^μT_sμν=(M²□s−V′)∂νs; ∇^μT_emμν=Fνλ j^λ−f′F²∂νs/(4g₀²); ∇^μT_mμν=−Fνλ j^λ+Ω꜀ T_m∂νs, using the stated current convention. Summing yields zero by the scalar equation.

## V. Exact invariant truncation and spectral mass gap

Set φ=p+r, p=Pφ, r=Qφ. Orthogonality and commutation split the matter equation:
Dμ(A²D^μr)−A⁴[m²+ζL+λ(nP+nQ)+γ nP]r=0.
Thus r=0 is an exact consistent truncation, with zero initial r and its normal derivative and a unique local solution of the field equations. Generic nonzero leakage is not dynamically contracted by this conservative action. The separate T filter is dissipative/postselected.

For a constant s background, vanishing matter background, canonical φ_c=Aφ, squared masses are A²(m²+ζℓ) with ℓ∈σ(L). The protected masses are A²m², the first complement gap in squared mass is A²ζ·11664. For a nonzero protected background p, the complementary Hessian receives A²(λ+γ)nP. Positivity of this local mass term does not alone guarantee global stability in time-dependent backgrounds.

## VI. Relative gauge and gravitational scales

For constant background s, canonical gauge potential is A_can=√f A/g₀.
e_unit=qg₀/√f; α_unit(s)=q²g₀²/[4π f(s)].
α_unit(s)/α_unit(0)=e^(−s); d ln α_unit/ds=−1.
Therefore α_unit(s)/α_unit(0)=A(s)^(−125/47).

This is conditional on physical identification of J₃ with the electric charge generator and constant q,g₀. The exact action permits a continuous free normalization qg₀ and a free κ. The dimensionless α and Newton's constant cannot be uniquely inferred from P alone. Matching a measured α fixes a parameter rather than predicting it. A distinct dynamical or symmetry condition fixing the normalization is required.

## VII. Reproducibility

Run: python validate.py (NumPy, SymPy, SciPy). The accompanying script independently builds the spin-2 representation, evaluates the exact scalar identities, checks local U(1) gauge covariance, implements 220 successful ancilla-zero blocks of an ideal 256-dimensional unitary dilation, and integrates an interacting homogeneous classical truncation (neutral matter modes and electric gauge mode on fixed flat background; dimensionless parameters, gap rescaled to 2).

Fresh execution results:
- rank 47; charge moments 270.0000000000001, 750.0
- projector Frobenius residual 6.654705070535476e−15
- 220-step operator residual 1.0998014527879737e−12
- dilation Frobenius unitarity residual 6.029347685756854e−16
- unnormalized postselected state-vector residual 6.05814469957789e−13
- local gauge covariance residual 3.679158330533119e−15
- zero leakage: max Q amplitude 0, max absolute Hamiltonian energy drift 1.3533896225936815e−12
- initial leakage .07: max Q amplitude .15238959427345672, energy drift 6.138978214664803e−13
- all script assertions passed.

The nonzero leakage example is intentionally retained: an invariant subspace is not an attractor of generic unitary or conservative evolution. Neither this ODE nor the dilation is a simulation of quantum gravity or of the full interacting spacetime PDE. No new formal compiler execution.

## VIII. Final identity

Same carrier, two exact spectral weights, one interacting candidate action.

PTⁿ=P.
DμP=P Dμ.
φ=Pφ is a consistent field truncation.
∇μj^μ=0.
∇^μT_totalμν=0.
V=(47/313)T_m+(M²/b)□s−fF²/(4bg₀²).
d ln α_unit/ds=−1.

The derivation closes the action's classical variational and conservation structure, subject to the stated model choices, without claiming uniqueness or empirical closure.
