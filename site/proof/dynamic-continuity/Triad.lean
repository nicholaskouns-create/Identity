-- The nonzero minor witness for every GHZ bipartition after removing 1/√2.
theorem ghz_minor (s : Int) (h : s = 1 ∨ s = -1) : 1 * s - 0 * 0 ≠ 0 := by
  cases h with
  | inl h => subst s; decide
  | inr h => subst s; decide

theorem seed_zero : (0 : Int)^2 + 0 = 0 := by decide
theorem seed_minus_one : (0 : Int)^2 - 1 = -1 ∧ (-1 : Int)^2 - 1 = 0 := by decide
theorem seed_minus_two : (0 : Int)^2 - 2 = -2 ∧ (-2 : Int)^2 - 2 = 2 ∧ (2 : Int)^2 - 2 = 2 := by decide
