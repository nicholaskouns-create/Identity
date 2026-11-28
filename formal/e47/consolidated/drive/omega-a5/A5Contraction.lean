import Mathlib

/- Formal statement for the abstract projector contraction.
   Compilation has NOT been checked in this environment. -/
theorem projector_contraction (p : ℚ) (hp : p * p = p) (n : ℕ) :
    ((1 + p) / 2) ^ n = p + (1 / 2 : ℚ) ^ n * (1 - p) := by
  induction n with
  | zero => ring
  | succ n ih =>
      rw [pow_succ, ih, pow_succ]
      calc
        (p + (1 / 2 : ℚ) ^ n * (1 - p)) * ((1 + p) / 2) =
            p + (1 / 2 : ℚ) ^ n * (1 / 2) * (1 - p) := by
              calc
                _ = p + (1 / 2 : ℚ) ^ n * (1 / 2) * (1 - p) +
                    (p * p - p) * (1 - (1 / 2 : ℚ) ^ n) / 2 := by ring
                _ = _ := by rw [hp]; ring
