/- Core Lean integer certificate for a_n=(15/16)^(2^n).
Residual is numerator/(denominator-numerator); nine-step bound is
cross-multiplied exactly, avoiding rational-field tactics.
Analytic operator convergence is proved in the linked written derivation. -/
namespace HeronNewtonResidual
def num (n : Nat) : Nat := 15^(2^n)
def den (n : Nat) : Nat := 16^(2^n)
theorem base_lt_one : (15 : Nat) < 16 := by decide
theorem initial_values : num 0 = 15 ∧ den 0 = 16 := by decide
theorem a_square (n : Nat) : num (n+1) = num n * num n := by
  unfold num
  rw [Nat.pow_succ, Nat.pow_mul, Nat.pow_succ, Nat.pow_one]
theorem den_square (n : Nat) : den (n+1) = den n * den n := by
  unfold den
  rw [Nat.pow_succ, Nat.pow_mul, Nat.pow_succ, Nat.pow_one]
set_option maxRecDepth 4096 in
set_option maxHeartbeats 0 in
theorem residual_at_nine : num 9 * (10^13+1) < den 9 := by decide
end HeronNewtonResidual
#print axioms HeronNewtonResidual.base_lt_one
#print axioms HeronNewtonResidual.initial_values
#print axioms HeronNewtonResidual.a_square
#print axioms HeronNewtonResidual.den_square
#print axioms HeronNewtonResidual.residual_at_nine
