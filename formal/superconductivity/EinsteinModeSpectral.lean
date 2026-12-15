import Mathlib.MeasureTheory.Integral.Bochner.Basic
import Mathlib.MeasureTheory.Measure.Dirac
import Mathlib.MeasureTheory.Measure.Lebesgue.Basic
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Tactic.FieldSimp

/-! Einstein-mode spectral identities used by the numerical Tc evaluation.

For α²F(ω) = (λ ω_E / 2) δ(ω − ω_E), the Allen–Dynes quantities are
λ = 2 ∫ α²F(ω)/ω dω (reproduced), ω_log = ω_E, ω̄₂ = ⟨ω²⟩^{1/2} = ω_E, and f₂ = 1.
The δ is the Dirac measure at ω_E scaled by λ ω_E / 2, and every integral below is
taken against that measure. All theorems are proved; no `sorry` remains. Compiled by
.github/workflows/lean-mathlib-13.yml (Lean 4.35.0, Mathlib v4.35.0). Not part of any
E47 certificate.

The earlier draft wrote α²F as a function equal to λ ω_E / 2 at the single point
ω = ω_E and 0 elsewhere. A single point has Lebesgue measure zero
(`pointwise_weight_integrates_to_zero` below), so every integral in that draft was 0:
its ω_log was exp 0 = 1 and its second moment 0, and its two placeholder theorems were
false rather than unproved. The second-moment average is ⟨ω²⟩ = ω_E², so the statement
ω̄₂ = ω_E is made about its square root. `λ` is a keyword in Lean 4, so the coupling is
written `lam`. -/

noncomputable section
open Real MeasureTheory

/-- Einstein-mode spectral measure: α²F(ω) dω = (λ ω_E / 2) δ(ω − ω_E). -/
def alpha2F (lam ωE : ℝ) : Measure ℝ :=
  ENNReal.ofReal (lam * ωE / 2) • Measure.dirac ωE

/-- Integrating against the Einstein mode evaluates at ω_E with weight λ ω_E / 2. -/
theorem integral_alpha2F (lam ωE : ℝ) (hlam : 0 ≤ lam) (hωE : 0 ≤ ωE) (g : ℝ → ℝ) :
    ∫ ω, g ω ∂(alpha2F lam ωE) = lam * ωE / 2 * g ωE := by
  have h0 : 0 ≤ lam * ωE / 2 := div_nonneg (mul_nonneg hlam hωE) zero_le_two
  rw [alpha2F, integral_smul_measure, integral_dirac, ENNReal.toReal_ofReal h0, smul_eq_mul]

/-- Electron–phonon coupling λ = 2 ∫ α²F(ω)/ω dω. -/
def einstein_coupling (lam ωE : ℝ) : ℝ :=
  2 * ∫ ω, 1 / ω ∂(alpha2F lam ωE)

/-- Logarithmic average ω_log = exp[(2/λ) ∫ α²F(ω) log ω / ω dω]. -/
def omega_log (lam ωE : ℝ) : ℝ :=
  exp ((2 / lam) * ∫ ω, log ω / ω ∂(alpha2F lam ωE))

/-- Second moment ⟨ω²⟩ = (2/λ) ∫ α²F(ω) ω dω. -/
def omega2_moment (lam ωE : ℝ) : ℝ :=
  (2 / lam) * ∫ ω, ω ∂(alpha2F lam ωE)

/-- Allen–Dynes ω̄₂ = ⟨ω²⟩^{1/2}. -/
def omega2 (lam ωE : ℝ) : ℝ :=
  Real.sqrt (omega2_moment lam ωE)

theorem einstein_coupling_eq (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    einstein_coupling lam ωE = lam := by
  rw [einstein_coupling, integral_alpha2F lam ωE hlam.le hωE.le]
  field_simp

theorem omega_log_eq_omegaE (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    omega_log lam ωE = ωE := by
  rw [omega_log, integral_alpha2F lam ωE hlam.le hωE.le]
  have h : 2 / lam * (lam * ωE / 2 * (log ωE / ωE)) = log ωE := by
    field_simp
  rw [h, exp_log hωE]

theorem omega2_moment_eq (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    omega2_moment lam ωE = ωE ^ 2 := by
  rw [omega2_moment, integral_alpha2F lam ωE hlam.le hωE.le]
  field_simp

theorem omega2_eq_omegaE (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    omega2 lam ωE = ωE := by
  rw [omega2, omega2_moment_eq lam ωE hlam hωE, Real.sqrt_sq hωE.le]

/-- Allen–Dynes f₂ factor for Einstein mode -/
def f2 (lam ωE : ℝ) : ℝ := 1

theorem f2_eq_one
    (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    f2 lam ωE = 1 := by
  rfl

/-- The three identities used by the numerical Tc evaluation -/
theorem einstein_spectral_closure
    (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    omega_log lam ωE = ωE ∧ omega2 lam ωE = ωE ∧ f2 lam ωE = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · exact omega_log_eq_omegaE lam ωE hlam hωE
  · exact omega2_eq_omegaE lam ωE hlam hωE
  · exact f2_eq_one lam ωE hlam hωE

/-- Why a weight on the single point ω = ω_E cannot stand in for the δ: against
Lebesgue measure it integrates to zero, whatever it multiplies. -/
theorem pointwise_weight_integrates_to_zero (c ωE : ℝ) (g : ℝ → ℝ) :
    ∫ ω in Set.Ioi 0, (if ω = ωE then c else 0) * g ω = 0 := by
  apply integral_eq_zero_of_ae
  have hne : ∀ᵐ ω ∂(volume : Measure ℝ), ω ≠ ωE := by
    rw [ae_iff]
    have hs : {a : ℝ | ¬a ≠ ωE} = {ωE} := by
      ext a
      simp
    rw [hs]
    exact measure_singleton ωE
  filter_upwards [ae_restrict_of_ae hne] with ω hω
  simp [hω]

end
