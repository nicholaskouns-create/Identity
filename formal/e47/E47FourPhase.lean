/-
  E47 is one phase of an order-four unitary.
  Core Lean 4 only: no Mathlib, only the standard propext and Quot.sound.

  On total spin J the Casimir is J(J+1); T = J(J+1)/2 is a triangular number and
  U = exp(i pi C / 4) acts as i^T.  The kernel sectors 2 and 5 are exactly those
  with T = 3 (mod 4).  Gaussian integers are pairs (re, im).
-/
namespace E47FourPhase

theorem congruence_residues :
    ∀ r, r < 8 → ((r * (r + 1)) % 8 = 6 ↔ (r = 2 ∨ r = 5)) := by decide

/-- For every spin J: J(J+1) = 6 (mod 8) exactly when J = 2 or 5 (mod 8). -/
theorem congruence_iff (J : Nat) :
    (J * (J + 1)) % 8 = 6 ↔ (J % 8 = 2 ∨ J % 8 = 5) := by
  have c : J % 8 = 0 ∨ J % 8 = 1 ∨ J % 8 = 2 ∨ J % 8 = 3 ∨
      J % 8 = 4 ∨ J % 8 = 5 ∨ J % 8 = 6 ∨ J % 8 = 7 := by omega
  rcases c with h | h | h | h | h | h | h | h <;>
    (rw [Nat.mul_mod, Nat.add_mod, h] <;> decide)

/-- Written in three bits J = abc, the kernel sectors 010 and 101 are the alternating strings. -/
theorem alternating_bits : ∀ J, J < 7 →
    (((J / 4 % 2 != J / 2 % 2) && (J / 2 % 2 != J % 2)) = true ↔ (J = 2 ∨ J = 5)) := by decide

/-- The last two bits of the five-bit phase C/2 = J(J+1)/2 are 11 exactly on the kernel. -/
theorem two_phase_bits : ∀ J, J < 7 → (J * (J + 1) / 2 % 4 = 3 ↔ (J = 2 ∨ J = 5)) := by decide

def tri (J : Nat) : Nat := J * (J + 1) / 2
def gmul (a b : Int × Int) : Int × Int := (a.1 * b.1 - a.2 * b.2, a.1 * b.2 + a.2 * b.1)
def gadd (a b : Int × Int) : Int × Int := (a.1 + b.1, a.2 + b.2)
def ipow (t : Nat) : Int × Int :=
  match t % 4 with
  | 0 => (1, 0)
  | 1 => (0, 1)
  | 2 => (-1, 0)
  | _ => (0, -1)

/-- I + iU - U^2 - iU^3 on a sector where U = u. -/
def four (u : Int × Int) : Int × Int :=
  gadd (1, 0) (gadd (gmul (0, 1) u) (gadd (gmul (-1, 0) (gmul u u)) (gmul (0, -1) (gmul u (gmul u u)))))

theorem order_four : ∀ J, J < 7 →
    gmul (gmul (ipow (tri J)) (ipow (tri J))) (gmul (ipow (tri J)) (ipow (tri J))) = (1, 0) := by decide

/-- Four times the projector: 4 on spins 2 and 5, 0 on the other five sectors. -/
theorem four_phase_projector : ∀ J, J < 7 →
    four (ipow (tri J)) = (if J = 2 ∨ J = 5 then (4, 0) else (0, 0)) := by decide

/-- With n equally spaced phases of C/2: spins 2 and 5 agree, and no other spin agrees with them. -/
def separates (n : Nat) : Bool :=
  tri 2 % n == tri 5 % n && [0, 1, 3, 4, 6].all (fun J => tri J % n != tri 2 % n)

theorem fewer_phases_fail : [1, 2, 3].map separates = [false, false, false] := by decide

theorem four_phases_suffice : separates 4 = true := by decide

#print axioms congruence_iff
#print axioms order_four
#print axioms four_phase_projector
#print axioms alternating_bits
#print axioms two_phase_bits
#print axioms fewer_phases_fail
#print axioms four_phases_suffice

end E47FourPhase
