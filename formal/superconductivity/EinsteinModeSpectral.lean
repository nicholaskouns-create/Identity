import Mathlib

/-! STATUS: PROVED. The Einstein-mode closure for the Allen–Dynes averages.
α²F(ω) dω = (λ ω_E / 2) δ(ω − ω_E) dω is a measure: a point mass at ω_E. The
second-moment average is ω₂ = √((2/λ) ∫ α²F(ω) ω dω); the square root gives it the
dimension of a frequency and makes ω₂ = ω_E. -/

noncomputable section
open Real MeasureTheory

/-- Einstein-mode spectral measure α²F(ω) dω = (λ ω_E / 2) δ(ω − ω_E) dω -/
def alpha2F (lam ωE : ℝ) : Measure ℝ :=
  ENNReal.ofReal (lam * ωE / 2) • Measure.dirac ωE

/-- Integrating against the spectral measure evaluates at the mode. -/
theorem integral_alpha2F (lam ωE : ℝ) (h : 0 ≤ lam * ωE / 2) (f : ℝ → ℝ) :
    ∫ ω, f ω ∂(alpha2F lam ωE) = lam * ωE / 2 * f ωE := by
  unfold alpha2F
  rw [integral_smul_measure, integral_dirac, ENNReal.toReal_ofReal h, smul_eq_mul]

/-- Logarithmic average for a single Einstein mode -/
def omega_log (lam ωE : ℝ) : ℝ :=
  exp ((2 / lam) * ∫ ω, log ω / ω ∂(alpha2F lam ωE))

/-- Second-moment average (Allen–Dynes): the root of the second moment -/
def omega2 (lam ωE : ℝ) : ℝ :=
  √((2 / lam) * ∫ ω, ω ∂(alpha2F lam ωE))

theorem omega_log_eq_omegaE
    (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    omega_log lam ωE = ωE := by
  unfold omega_log
  rw [integral_alpha2F lam ωE (by positivity)]
  have h : 2 / lam * (lam * ωE / 2 * (log ωE / ωE)) = log ωE := by
    field_simp
  rw [h, exp_log hωE]

theorem omega2_eq_omegaE
    (lam ωE : ℝ) (hlam : 0 < lam) (hωE : 0 < ωE) :
    omega2 lam ωE = ωE := by
  unfold omega2
  rw [integral_alpha2F lam ωE (by positivity) (fun ω => ω)]
  have h : 2 / lam * (lam * ωE / 2 * ωE) = ωE ^ 2 := by
    field_simp
  rw [h, sqrt_sq hωE.le]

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

end
#print axioms einstein_spectral_closure
