import Mathlib

/-!
# ETNS — Epistemic Topology of Negative Space, operator layer

Statements follow the Accordant Algebra primer (2026-11-14) and the OmniState
compiler (2026-09-10). `P` is the coherent projector `P_E` (`P² = P`, `Pᴴ = P`),
`H := I − P` is the ETNS complement (OmniState: `H = I - P`), and the leakage of a
state is `⟨H⟩_ρ = Tr(Hρ)` (OmniState: `qt.expect(H, ρ)`). The theorems are stated
for any finite dimension, so they apply to the 125-dimensional carrier with
`P = P_E` and `K = (C − 6I)(C − 30I)`; the finite facts about that carrier
(47 ⊕ 78, the spectrum of K², the weight profile of E₄₇) are in ETNSFinite.lean.

Two statements of the corpus are corrected here, in the theorems that replace them:

* The ETNS space is the orthogonal complement `im H = E₄₇^⊥`, not the set
  difference `ℋ \ supp(ρ_I)` (primer §X), which is not a subspace. A state has no
  ETNS content exactly when `ρ = PρP` (`leakage_eq_zero_iff`).
* OmniState's update `ρ ↦ PρP + (1−α)HρH` loses the mass `α·Tr(HρH)` at every step.
  `recover` returns that mass to a reference state `σ` inside E₄₇: it preserves
  trace and positivity, leakage falls as `(1−α)ⁿ`, and its fixed states are exactly
  the states with `ρ = PρP`, which is the primer's `ρ_I^stable ≈ P_E ρ_I P_E`
  made exact.
-/

open Matrix
open scoped ComplexOrder

namespace ETNS

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- The ETNS complement `H := I − P` (OmniState: `H = I - P`). -/
def etns (P : Matrix n n ℂ) : Matrix n n ℂ := 1 - P

/-! ## Complementary projectors -/

section Projector
variable {P : Matrix n n ℂ}

theorem etns_idem (hP : P * P = P) : etns P * etns P = etns P := by
  simp [etns, sub_mul, mul_sub, hP]

theorem etns_herm (hPh : Pᴴ = P) : (etns P)ᴴ = etns P := by
  simp [etns, conjTranspose_sub, hPh]

theorem proj_mul_etns (hP : P * P = P) : P * etns P = 0 := by
  simp [etns, mul_sub, hP]

theorem etns_mul_proj (hP : P * P = P) : etns P * P = 0 := by
  simp [etns, sub_mul, hP]

theorem proj_add_etns (P : Matrix n n ℂ) : P + etns P = 1 := by
  simp [etns]

end Projector

/-! ## Absence as signal: the leakage functional -/

/-- ETNS leakage `⟨H⟩_ρ = Tr(Hρ)` (OmniState: `qt.expect(H, ρ)`). -/
def leakage (P ρ : Matrix n n ℂ) : ℂ := (etns P * ρ).trace

/-- For an idempotent `Q`, `Tr(QρQ) = Tr(Qρ)`. -/
theorem trace_conj_idem {Q : Matrix n n ℂ} (hQ : Q * Q = Q) (ρ : Matrix n n ℂ) :
    (Q * ρ * Q).trace = (Q * ρ).trace := by
  rw [Matrix.trace_mul_comm, ← Matrix.mul_assoc, hQ]

/-- A Hermitian state with no `H`-component lies in the coherent block. -/
theorem eq_conj_of_etns_mul_eq_zero {P ρ : Matrix n n ℂ} (hPh : Pᴴ = P) (hρ : ρᴴ = ρ)
    (h : etns P * ρ = 0) : ρ = P * ρ * P := by
  have hρH : ρ * etns P = 0 := by
    have := congrArg conjTranspose h
    rwa [conjTranspose_mul, etns_herm hPh, hρ, conjTranspose_zero] at this
  have h1 : ρ = P * ρ := by
    calc ρ = (P + etns P) * ρ := by rw [proj_add_etns, Matrix.one_mul]
      _ = P * ρ := by rw [Matrix.add_mul, h, add_zero]
  have h2 : ρ = ρ * P := by
    calc ρ = ρ * (P + etns P) := by rw [proj_add_etns, Matrix.mul_one]
      _ = ρ * P := by rw [Matrix.mul_add, hρH, add_zero]
  calc ρ = P * ρ := h1
    _ = P * (ρ * P) := by rw [← h2]
    _ = P * ρ * P := (Matrix.mul_assoc _ _ _).symm

/-- **Absence-as-signal.** For a positive semidefinite state, the ETNS leakage
vanishes exactly when the state lies wholly in the coherent block: `Tr(Hρ) = 0 ↔
ρ = PρP`. This is the seal OmniState's `audit_absence_as_signal` tests numerically. -/
theorem leakage_eq_zero_iff {P ρ : Matrix n n ℂ} (hP : P * P = P) (hPh : Pᴴ = P)
    (hρ : ρ.PosSemidef) : leakage P ρ = 0 ↔ ρ = P * ρ * P := by
  have hHh := etns_herm hPh
  have hA : (etns P * ρ * etns P).PosSemidef := by
    have := hρ.conjTranspose_mul_mul_same (etns P)
    rwa [hHh] at this
  have htr : leakage P ρ = (etns P * ρ * etns P).trace := by
    rw [leakage, trace_conj_idem (etns_idem hP)]
  constructor
  · intro h0
    have hA0 : etns P * ρ * etns P = 0 :=
      hA.trace_eq_zero_iff.mp (by rw [← htr]; exact h0)
    have hρH : ρ * etns P = 0 := by
      rw [Matrix.ext_iff_mulVec]
      intro v
      have hq : star v ⬝ᵥ (((etns P)ᴴ * ρ * etns P) *ᵥ v) = 0 := by
        rw [hHh, hA0, Matrix.zero_mulVec, dotProduct_zero]
      have hv : star (etns P *ᵥ v) ⬝ᵥ (ρ *ᵥ (etns P *ᵥ v)) = 0 := by
        simpa only [star_mulVec, dotProduct_mulVec, vecMul_vecMul] using hq
      have hz := hρ.dotProduct_mulVec_zero_iff.mp hv
      rw [Matrix.mulVec_mulVec] at hz
      rw [hz, Matrix.zero_mulVec]
    have hHρ : etns P * ρ = 0 := by
      have := congrArg conjTranspose hρH
      rwa [conjTranspose_mul, hHh, hρ.isHermitian.eq, conjTranspose_zero] at this
    exact eq_conj_of_etns_mul_eq_zero hPh hρ.isHermitian.eq hHρ
  · intro hρP
    rw [leakage, hρP, ← Matrix.mul_assoc, ← Matrix.mul_assoc, etns_mul_proj hP,
      Matrix.zero_mul, Matrix.zero_mul, Matrix.trace_zero]

/-- **Kernel form** (primer §XIII, `K_D x = 0 ⇔ x ∈ S_D*`, for states). If `KP = 0`
and `K` is invertible on `im H` (some `G` with `GK = H`; for the Casimir filter, `K`
has the nonzero eigenvalues 180, 112, −108, −140, 432 there), then a Hermitian state
is annihilated by `K` exactly when `ρ = PρP`. -/
theorem kernel_iff {P K G ρ : Matrix n n ℂ} (hPh : Pᴴ = P) (hKP : K * P = 0)
    (hG : G * K = etns P) (hρ : ρᴴ = ρ) : K * ρ = 0 ↔ ρ = P * ρ * P := by
  constructor
  · intro hK0
    apply eq_conj_of_etns_mul_eq_zero hPh hρ
    rw [← hG, Matrix.mul_assoc, hK0, Matrix.mul_zero]
  · intro hρP
    rw [hρP, ← Matrix.mul_assoc, ← Matrix.mul_assoc, hKP, Matrix.zero_mul, Matrix.zero_mul]

/-- With `K` Hermitian, `Kρ = 0` also gives `ρK = 0`. -/
theorem mul_kernel_of_kernel_mul {K ρ : Matrix n n ℂ} (hK : Kᴴ = K) (hρ : ρᴴ = ρ)
    (h : K * ρ = 0) : ρ * K = 0 := by
  have := congrArg conjTranspose h
  rwa [conjTranspose_mul, hK, hρ, conjTranspose_zero] at this

/-! ## The trace-preserving recovery channel -/

/-- ETNS recovery: `ρ ↦ PρP + (1−α)HρH + α⟨H⟩_ρ σ` with `σ` a state inside E₄₇
(for example `P/47`). It replaces OmniState's `execute_contraction`, which drops
the third term and therefore loses trace. -/
def recover (P σ : Matrix n n ℂ) (α : ℝ) (ρ : Matrix n n ℂ) : Matrix n n ℂ :=
  P * ρ * P + (1 - (α : ℂ)) • (etns P * ρ * etns P) + ((α : ℂ) * leakage P ρ) • σ

theorem recover_trace {P σ ρ : Matrix n n ℂ} {α : ℝ} (hP : P * P = P) (hσ : σ.trace = 1) :
    (recover P σ α ρ).trace = ρ.trace := by
  have hsplit : (P * ρ).trace + (etns P * ρ).trace = ρ.trace := by
    rw [← Matrix.trace_add, ← Matrix.add_mul, proj_add_etns, Matrix.one_mul]
  rw [recover, Matrix.trace_add, Matrix.trace_add, Matrix.trace_smul, Matrix.trace_smul,
    trace_conj_idem hP, trace_conj_idem (etns_idem hP), hσ, smul_eq_mul, smul_eq_mul,
    mul_one, leakage]
  linear_combination hsplit

/-- Each step multiplies the leakage by `1 − α`. -/
theorem leakage_recover {P σ ρ : Matrix n n ℂ} {α : ℝ} (hP : P * P = P)
    (hσP : P * σ * P = σ) :
    leakage P (recover P σ α ρ) = (1 - (α : ℂ)) * leakage P ρ := by
  have hHP := etns_mul_proj hP
  have hH := etns_idem hP
  have t1 : etns P * (P * ρ * P) = 0 := by
    rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, hHP, Matrix.zero_mul, Matrix.zero_mul]
  have t2 : etns P * (etns P * ρ * etns P) = etns P * ρ * etns P := by
    rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, hH]
  have t3 : etns P * σ = 0 := by
    rw [← hσP, ← Matrix.mul_assoc, ← Matrix.mul_assoc, hHP, Matrix.zero_mul, Matrix.zero_mul]
  rw [leakage, recover, Matrix.mul_add, Matrix.mul_add, Matrix.mul_smul, Matrix.mul_smul,
    t1, t2, t3, smul_zero, add_zero, zero_add, Matrix.trace_smul, trace_conj_idem hH,
    smul_eq_mul, leakage]

/-- Leakage after `k` steps is exactly `(1 − α)^k` times the initial leakage. -/
theorem leakage_iterate {P σ ρ : Matrix n n ℂ} {α : ℝ} (hP : P * P = P)
    (hσP : P * σ * P = σ) (k : ℕ) :
    leakage P ((recover P σ α)^[k] ρ) = (1 - (α : ℂ)) ^ k * leakage P ρ := by
  induction k with
  | zero => simp
  | succ k ih =>
    rw [Function.iterate_succ_apply', leakage_recover hP hσP, ih, pow_succ]
    ring

/-- For `0 ≤ α ≤ 1`, the channel maps states to positive semidefinite matrices. -/
theorem recover_posSemidef {P σ ρ : Matrix n n ℂ} {α : ℝ} (hP : P * P = P) (hPh : Pᴴ = P)
    (hρ : ρ.PosSemidef) (hσ : σ.PosSemidef) (h0 : 0 ≤ α) (h1 : α ≤ 1) :
    (recover P σ α ρ).PosSemidef := by
  have t1 : (P * ρ * P).PosSemidef := by
    have := hρ.conjTranspose_mul_mul_same P
    rwa [hPh] at this
  have t2 : (etns P * ρ * etns P).PosSemidef := by
    have := hρ.conjTranspose_mul_mul_same (etns P)
    rwa [etns_herm hPh] at this
  have c1 : (0 : ℂ) ≤ 1 - (α : ℂ) := by
    have : (0 : ℂ) ≤ ((1 - α : ℝ) : ℂ) := Complex.zero_le_real.mpr (by linarith)
    simpa using this
  have hL : (0 : ℂ) ≤ leakage P ρ := by
    rw [leakage, ← trace_conj_idem (etns_idem hP)]
    exact t2.trace_nonneg
  have c2 : (0 : ℂ) ≤ (α : ℂ) * leakage P ρ := mul_nonneg (Complex.zero_le_real.mpr h0) hL
  exact (t1.add (t2.smul c1)).add (hσ.smul c2)

/-- For `α > 0`, the fixed states of the channel are exactly the states with
`ρ = PρP`: the primer's `ρ_I^stable ≈ P_E ρ_I P_E`, as an equivalence. -/
theorem recover_fixed_iff {P σ ρ : Matrix n n ℂ} {α : ℝ} (hP : P * P = P) (hPh : Pᴴ = P)
    (hσP : P * σ * P = σ) (hρ : ρ.PosSemidef) (hα : 0 < α) :
    recover P σ α ρ = ρ ↔ ρ = P * ρ * P := by
  constructor
  · intro hfix
    have hL : (1 - (α : ℂ)) * leakage P ρ = leakage P ρ := by
      rw [← leakage_recover hP hσP, hfix]
    have hαL : (α : ℂ) * leakage P ρ = 0 := by linear_combination -hL
    have hα0 : (α : ℂ) ≠ 0 := by exact_mod_cast hα.ne'
    have hL0 : leakage P ρ = 0 := (mul_eq_zero.mp hαL).resolve_left hα0
    exact (leakage_eq_zero_iff hP hPh hρ).mp hL0
  · intro hρP
    have hL0 : leakage P ρ = 0 := (leakage_eq_zero_iff hP hPh hρ).mpr hρP
    have hHρH : etns P * ρ * etns P = 0 := by
      rw [hρP, ← Matrix.mul_assoc, ← Matrix.mul_assoc, etns_mul_proj hP, Matrix.zero_mul,
        Matrix.zero_mul, Matrix.zero_mul]
    rw [recover, hL0, hHρH, mul_zero, zero_smul, smul_zero, add_zero, add_zero, ← hρP]

/-- Kraus completeness `Σ MₖᴴMₖ = I` for the Kraus set `{P, √(1−α) H}` together with
the rank-one operators `√(α/47) |e_a⟩⟨h_b|`, whose `MᴴM` terms sum to `αH` for
orthonormal bases `e_a` of E₄₇ and `h_b` of `im H`. -/
theorem kraus_completeness {P : Matrix n n ℂ} (α : ℝ) (hP : P * P = P) (hPh : Pᴴ = P) :
    Pᴴ * P + (1 - (α : ℂ)) • ((etns P)ᴴ * etns P) + (α : ℂ) • etns P = 1 := by
  rw [hPh, hP, etns_herm hPh, etns_idem hP, add_assoc, ← add_smul, sub_add_cancel, one_smul,
    proj_add_etns]

/-! ## Lindblad protection of the coherent block -/

/-- GKSL dissipator for one jump operator `L`: `LρLᴴ − ½{LᴴL, ρ}`. -/
noncomputable def dissipator (L ρ : Matrix n n ℂ) : Matrix n n ℂ :=
  L * ρ * Lᴴ - (1 / 2 : ℂ) • (Lᴴ * L * ρ + ρ * (Lᴴ * L))

/-- With jump operator `K` (Hermitian, `KP = 0`), the coherent block is
decoherence-free: `D(PρP) = 0`. -/
theorem dissipator_kernel_block {P K ρ : Matrix n n ℂ} (hK : Kᴴ = K) (hKP : K * P = 0)
    (hPh : Pᴴ = P) : dissipator K (P * ρ * P) = 0 := by
  have hPK : P * K = 0 := by
    have := congrArg conjTranspose hKP
    rwa [conjTranspose_mul, hPh, hK, conjTranspose_zero] at this
  have hKP' : ∀ X : Matrix n n ℂ, K * (P * X) = 0 := fun X => by
    rw [← Matrix.mul_assoc, hKP, Matrix.zero_mul]
  have hPK' : ∀ X : Matrix n n ℂ, P * (K * X) = 0 := fun X => by
    rw [← Matrix.mul_assoc, hPK, Matrix.zero_mul]
  simp only [dissipator, hK, Matrix.mul_assoc, hKP', hPK', Matrix.mul_zero, Matrix.zero_mul,
    add_zero, smul_zero, sub_zero]

/-- The cross block `PρH` evolves as `D(PρH) = −½ PρH K²`: it decays at rate `½μ` on
each eigenvalue `μ` of `K²` on `im H`, at least `5832` for the Casimir filter
(ETNSFinite.gap_from_sector_three, ETNSFinite.slowest_dephasing). -/
theorem dissipator_cross_block {P K ρ : Matrix n n ℂ} (hK : Kᴴ = K) (hKP : K * P = 0) :
    dissipator K (P * ρ * etns P) = -((1 / 2 : ℂ) • (P * ρ * etns P * (K * K))) := by
  have hKP' : ∀ X : Matrix n n ℂ, K * (P * X) = 0 := fun X => by
    rw [← Matrix.mul_assoc, hKP, Matrix.zero_mul]
  simp only [dissipator, hK, Matrix.mul_assoc, hKP', Matrix.mul_zero, Matrix.zero_mul, zero_add,
    zero_sub]

/-! ## Convergence window of T_ε = I − εK² on the ETNS complement -/

/-- Eigenvalues of `K²` on `im H` (ETNSFinite.etns_squares). -/
def etnsSpectrum : List ℚ := [32400, 12544, 11664, 19600, 186624]

/-- Every ETNS mode contracts (`|1 − εμ| < 1`) exactly when `0 < ε < 1/93312`. -/
theorem window (ε : ℚ) :
    (∀ μ ∈ etnsSpectrum, |1 - ε * μ| < 1) ↔ 0 < ε ∧ ε < 1 / 93312 := by
  constructor
  · intro h
    have h1 := h 11664 (by simp [etnsSpectrum])
    have h2 := h 186624 (by simp [etnsSpectrum])
    rw [abs_lt] at h1 h2
    constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]
  · rintro ⟨h0, h1⟩ μ hμ
    simp [etnsSpectrum] at hμ
    rw [abs_lt]
    rcases hμ with rfl | rfl | rfl | rfl | rfl <;> constructor <;> linarith

/-- The primer's condition `0 < ε < 1/‖K²‖` lies inside the window, and under it every
ETNS mode decays without oscillation (`0 < 1 − εμ < 1`). -/
theorem accordant_condition (ε : ℚ) (h0 : 0 < ε) (h1 : ε < 1 / 186624) :
    ∀ μ ∈ etnsSpectrum, 0 < 1 - ε * μ ∧ 1 - ε * μ < 1 := by
  intro μ hμ
  simp [etnsSpectrum] at hμ
  rcases hμ with rfl | rfl | rfl | rfl | rfl <;> constructor <;> linarith

/-- At the optimal step `ε* = 1/99144` every ETNS mode contracts by at most `15/17`. -/
theorem optimal_step_ratio : ∀ μ ∈ etnsSpectrum, |1 - μ / 99144| ≤ 15 / 17 := by
  intro μ hμ
  simp [etnsSpectrum] at hμ
  rcases hμ with rfl | rfl | rfl | rfl | rfl <;> rw [abs_le] <;> constructor <;> norm_num

/-- …and `15/17` is attained at both ends of the spectrum. -/
theorem optimal_step_ratio_attained :
    |1 - (11664 : ℚ) / 99144| = 15 / 17 ∧ |1 - (186624 : ℚ) / 99144| = 15 / 17 := by
  constructor
  · rw [abs_of_pos (by norm_num)]; norm_num
  · rw [abs_of_neg (by norm_num)]; norm_num

/-! ## Recovering the masked channels (identifiability) -/

section Identifiability
variable {𝕜 V W : Type*} [Field 𝕜] [AddCommGroup V] [Module 𝕜 V] [AddCommGroup W] [Module 𝕜 W]

/-- States in `E` are determined by what `obs` shows exactly when no nonzero state of
`E` is invisible to `obs`: `ker Π_obs ∩ E = {0}`. -/
theorem unique_recovery_iff (E : Submodule 𝕜 V) (obs : V →ₗ[𝕜] W) :
    (∀ x ∈ E, ∀ y ∈ E, obs x = obs y → x = y) ↔ Disjoint (LinearMap.ker obs) E := by
  rw [Submodule.disjoint_def]
  constructor
  · intro h z hz hzE
    exact h z hzE 0 E.zero_mem (by rw [map_zero]; exact LinearMap.mem_ker.mp hz)
  · intro h x hx y hy hxy
    have hk : x - y ∈ LinearMap.ker obs := by
      rw [LinearMap.mem_ker, map_sub, hxy, sub_self]
    exact sub_eq_zero.mp (h (x - y) hk (E.sub_mem hx hy))

/-- The same condition as a dimension count: `dim Π_obs(E) = dim E`. -/
theorem disjoint_iff_finrank_map_eq [FiniteDimensional 𝕜 V] (E : Submodule 𝕜 V)
    (obs : V →ₗ[𝕜] W) :
    Disjoint (LinearMap.ker obs) E ↔ Module.finrank 𝕜 (E.map obs) = Module.finrank 𝕜 E := by
  have key := LinearMap.finrank_range_add_finrank_ker (obs.comp E.subtype)
  rw [LinearMap.range_comp, Submodule.range_subtype, LinearMap.ker_comp] at key
  rw [disjoint_comm, Submodule.disjoint_iff_comap_eq_bot, ← Submodule.finrank_eq_zero]
  omega

/-- In projector form: `rank(Π_obs P) = rank P ⇔ ker Π_obs ∩ im P = {0}`; with
`P = P_E` this is `rank(Π_obs P) = 47`. -/
theorem rank_criterion [FiniteDimensional 𝕜 V] (Pr : V →ₗ[𝕜] V) (obs : V →ₗ[𝕜] W) :
    Module.finrank 𝕜 (LinearMap.range (obs ∘ₗ Pr)) = Module.finrank 𝕜 (LinearMap.range Pr) ↔
      Disjoint (LinearMap.ker obs) (LinearMap.range Pr) := by
  rw [LinearMap.range_comp, disjoint_iff_finrank_map_eq]

end Identifiability

/-! ## The Babylonian fixed point is not Ω_c -/

/-- The primer's §IV fixed point `ψ* = φ^{-5/2} ≈ 0.30028` is strictly below
`Ω_c = 47/125 = 0.376`, so the two cannot be identified. -/
theorem heron_root_lt_omega_c : Real.sqrt (Real.goldenRatio⁻¹ ^ 5) < 47 / 125 := by
  have h5 : Real.sqrt 5 < 2.2361 := by
    rw [Real.sqrt_lt' (by norm_num : (0 : ℝ) < 2.2361)]
    norm_num
  have hinv : Real.goldenRatio⁻¹ = (Real.sqrt 5 - 1) / 2 := by
    rw [Real.inv_goldenRatio, Real.goldenConj]
    ring
  have ht0 : 0 ≤ Real.goldenRatio⁻¹ := inv_nonneg.mpr Real.goldenRatio_pos.le
  have ht : Real.goldenRatio⁻¹ ≤ 0.62 := by
    rw [hinv]
    linarith
  rw [Real.sqrt_lt' (by norm_num : (0 : ℝ) < 47 / 125)]
  calc Real.goldenRatio⁻¹ ^ 5 ≤ 0.62 ^ 5 := pow_le_pow_left₀ ht0 ht 5
    _ < (47 / 125) ^ 2 := by norm_num

theorem heron_root_ne_omega_c : Real.sqrt (Real.goldenRatio⁻¹ ^ 5) ≠ 47 / 125 :=
  heron_root_lt_omega_c.ne

end ETNS

#print axioms ETNS.etns_idem
#print axioms ETNS.etns_herm
#print axioms ETNS.proj_mul_etns
#print axioms ETNS.etns_mul_proj
#print axioms ETNS.proj_add_etns
#print axioms ETNS.trace_conj_idem
#print axioms ETNS.eq_conj_of_etns_mul_eq_zero
#print axioms ETNS.leakage_eq_zero_iff
#print axioms ETNS.kernel_iff
#print axioms ETNS.mul_kernel_of_kernel_mul
#print axioms ETNS.recover_trace
#print axioms ETNS.leakage_recover
#print axioms ETNS.leakage_iterate
#print axioms ETNS.recover_posSemidef
#print axioms ETNS.recover_fixed_iff
#print axioms ETNS.kraus_completeness
#print axioms ETNS.dissipator_kernel_block
#print axioms ETNS.dissipator_cross_block
#print axioms ETNS.window
#print axioms ETNS.accordant_condition
#print axioms ETNS.optimal_step_ratio
#print axioms ETNS.optimal_step_ratio_attained
#print axioms ETNS.unique_recovery_iff
#print axioms ETNS.disjoint_iff_finrank_map_eq
#print axioms ETNS.rank_criterion
#print axioms ETNS.heron_root_lt_omega_c
#print axioms ETNS.heron_root_ne_omega_c
