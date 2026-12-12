import Std
namespace E47Protocol
-- Exact scaled diagonal Gram matrices in the compressed eigenframe.
def p (i : Nat) : Int := if i < 47 then 1 else 0
def g1 (i : Nat) : Int := if 64 ≤ i ∧ i < 111 then 1 else 0
def g2 (i : Nat) : Int := 1 - p i - g1 i
def gram (i j : Nat) (w : Int) : Int := if i = j then w else 0

theorem partition (i : Nat) : p i + g1 i + g2 i = 1 := by
  unfold g2
  omega

theorem partition_binary (i : Nat) : g2 i = 0 ∨ g2 i = 1 := by
  by_cases h : i < 47 <;> by_cases k : 64 ≤ i ∧ i < 111 <;>
    simp [g2, p, g1, h, k] <;> omega

-- a = 15/17; all entries multiplied by 17.
theorem kraus_completeness (i j : Nat) :
    gram i j (17*p i + 15*(1-p i)) +
    gram i j (2*g1 i) + gram i j (2*g2 i) = gram i j 17 := by
  by_cases h : i = j
  · simp [gram, h, g2] <;> omega
  · simp [gram, h]

theorem leakage_scaled (x y : Int) : 15*x + 15*y = 15*(x+y) := by omega

theorem phase_feedback (x : Int) : -(-x) = x := by omega

theorem branch_recombine (a b x : Int) (h : a + b = 1) :
    a*x + b*x = x := by
  rw [← Int.add_mul, h, Int.one_mul]

theorem tag_count : 4^5 - 1 = 960 + 48 + 15 := by decide
theorem tag_bound : 48*20 < 1023 := by decide
theorem carrier_capacity : 2^5 ≤ 47 ∧ 47 < 2^6 ∧ 47+81=128 := by decide
end E47Protocol
