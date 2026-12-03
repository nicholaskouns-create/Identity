/- E47 dynamic continuity: operator composition in a moving frame.
   Core Lean only; no Mathlib required. Norm inequalities are separate analytic obligations. -/
namespace E47Dynamic
variable {X : Type}
def evolve (T : Nat → X → X) : Nat → X → X
  | 0, x => x
  | n+1, x => T n (evolve T n x)
def step (U V : Nat → X → X) (G : X → X) (n : Nat) (x : X) : X :=
  U (n+1) (G (V n x))
def proj (U V : Nat → X → X) (P : X → X) (n : Nat) (x : X) : X :=
  U n (P (V n x))
theorem transport (U V : Nat → X → X) (G : X → X)
    (h : ∀ n x, V n (U n x) = x) (n : Nat) (x : X) :
    evolve (step U V G) n (U 0 x) = U n (evolve (fun _ => G) n x) := by
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [evolve, step, ih, h]
theorem moving_idempotent (U V : Nat → X → X) (P : X → X)
    (h : ∀ n x, V n (U n x) = x) (hp : ∀ x, P (P x) = P x)
    (n : Nat) (x : X) :
    proj U V P n (proj U V P n x) = proj U V P n x := by
  simp only [proj, h, hp]
theorem moving_intertwining (U V : Nat → X → X) (P G : X → X)
    (h : ∀ n x, V n (U n x) = x)
    (hc : ∀ x, G (P x) = P (G x)) (n : Nat) (x : X) :
    step U V G n (proj U V P n x) = proj U V P (n+1) (step U V G n x) := by
  simp only [step, proj, h, hc]
theorem fixed_iter (G : X → X) (x : X) (h : G x = x) (n : Nat) :
    evolve (fun _ => G) n x = x := by
  induction n with
  | zero => rfl
  | succ n ih => simp only [evolve, ih, h]
theorem protected_transport (U V : Nat → X → X) (G : X → X)
    (h : ∀ n x, V n (U n x) = x) (x : X) (hx : G x = x) (n : Nat) :
    evolve (step U V G) n (U 0 x) = U n x := by
  rw [transport U V G h n x, fixed_iter G x hx n]
theorem protected_observable (U V : Nat → X → X) (G : X → X)
    {Y : Type} (size : X → Y) (h : ∀ n x, V n (U n x) = x)
    (iso : ∀ n x, size (U n x) = size x) (x : X) (hx : G x = x) (n : Nat) :
    size (evolve (step U V G) n (U 0 x)) = size x := by
  rw [protected_transport U V G h x hx n, iso]
theorem census : 1+9+25+28+27+22+13 = 125 ∧ 25+22=47 := by decide
theorem radius_identity : 15+2*1=17 := by decide
#print axioms transport
#print axioms moving_idempotent
#print axioms moving_intertwining
#print axioms protected_transport
#print axioms protected_observable
end E47Dynamic
