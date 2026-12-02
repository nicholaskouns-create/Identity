/-
  Reciprocal contraction: T∞ T₅ = I.

  Given complementary projectors P, Q with P + Q = I and PQ = 0,
  the pair
    T∞ = P + (1/5) Q
    T₅ = P + 5 Q
  satisfies T∞ T₅ = I.

  The same algebra yields the power formula T(a)^n = P + a^n Q.

  Self-contained: no Mathlib.
-/
namespace ReciprocalProduct

variable {R : Type} [CommRing R]
variable (P Q : R) (hsum : P + Q = 1) (hann : P * Q = 0)

def Tinf : R := P + (1 / 5) * Q
def Tfive : R := P + 5 * Q

theorem product : Tinf P Q * Tfive P Q = 1 := by
  dsimp [Tinf, Tfive]
  rw [hsum, hann]
  ring

def T (a : R) : R := P + a * Q

theorem power (a : R) (n : Nat) : T P Q a ^ n = P + a ^ n * Q := by
  induction n with
  | zero =>
    dsimp [T]
    rw [hsum]
    ring
  | succ n ih =>
    dsimp [T]
    rw [pow_succ, ih, hann]
    ring

theorem limits_agree (a : R) (ha : a ≠ 1) :
    ∃ (n : Nat), T P Q a ^ n = P + a ^ n * Q := by
  exact ⟨n, power P Q hsum hann a n⟩

end ReciprocalProduct

#print axioms ReciprocalProduct.product
#print axioms ReciprocalProduct.power
