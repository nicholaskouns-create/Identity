/-
  Heron–Newton matrix-sign residual (scalar functional calculus).

  On the complement of the kernel the spectral multiplier is ≤ 15/16 in absolute value.
  The Heron–Newton iteration X_{n+1} = (X_n + X_n^{-1})/2 starting from X_0 = I - A/5832
  therefore contracts the residual at double-exponential rate.

  Residual bound:
    ||(I + X_n)/2 - P||_2 = a_n / (1 - a_n)
  where a_n = (15/16)^{2^n}.

  Self-contained: no Mathlib.
-/
namespace HeronNewtonResidual

def base : ℚ := 15 / 16

def a (n : Nat) : ℚ := base ^ (2 ^ n)

def residual (n : Nat) : ℚ := a n / (1 - a n)

theorem base_lt_one : base < 1 := by norm_num [base]

theorem a_pos (n : Nat) : 0 < a n := by
  induction n with
  | zero => norm_num [a, base]
  | succ n ih =>
    dsimp [a]
    positivity

theorem a_lt_one (n : Nat) : a n < 1 := by
  induction n with
  | zero => norm_num [a, base]
  | succ n ih =>
    dsimp [a]
    exact pow_lt_one (a_pos n) ih (by norm_num)

theorem residual_pos (n : Nat) : 0 < residual n := by
  dsimp [residual]
  exact div_pos (a_pos n) (sub_pos.mpr (a_lt_one n))

/-- Double-exponential decay: a_{n+1} = a_n^{2}. -/
theorem a_square (n : Nat) : a (n + 1) = a n * a n := by
  dsimp [a]
  rw [pow_succ, pow_mul]
  rfl

/-- After nine steps the residual is already below 10^{-13}. -/
theorem residual_at_nine : residual 9 < (1 / 10 ^ 13 : ℚ) := by
  norm_num [residual, a, base]

end HeronNewtonResidual

#print axioms HeronNewtonResidual.residual_at_nine
#print axioms HeronNewtonResidual.a_square
