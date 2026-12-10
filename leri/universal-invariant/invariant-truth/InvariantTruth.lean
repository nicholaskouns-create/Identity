namespace InvariantTruth
def iterate {X : Type} (T : X → X) : Nat → X → X
  | 0, x => x
  | n+1, x => T (iterate T n x)
theorem invariant_iterate {X Y : Type} (T : X → X) (f : X → Y)
    (h : ∀ x, f (T x) = f x) (n : Nat) (x : X) :
    f (iterate T n x) = f x := by
  induction n with
  | zero => rfl
  | succ n ih => exact (h (iterate T n x)).trans ih
theorem retract_idempotent {X E : Type} (r : X → E) (i : E → X)
    (h : ∀ y, r (i y) = y) (x : X) :
    i (r (i (r x))) = i (r x) := congrArg i (h (r x))
theorem transport_kernel {X Y : Type} (K : X → X) (L : Y → Y)
    (B : X → Y) (z : X) (w : Y)
    (h : ∀ x, B (K x) = L (B x)) (hz : B z = w)
    (x : X) (hx : K x = z) : L (B x) = w :=
  (h x).symm.trans ((congrArg B hx).trans hz)
end InvariantTruth
