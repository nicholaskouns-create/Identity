Section InvariantTruth.
Variables X Y : Type.
Variable T : X -> X.
Variable f : X -> Y.
Fixpoint iter (n : nat) (x : X) : X :=
  match n with O => x | S k => T (iter k x) end.
Hypothesis preserves : forall x, f (T x) = f x.
Theorem invariant_iterate : forall n x, f (iter n x) = f x.
Proof. induction n; intro x; simpl. reflexivity. rewrite preserves. apply IHn. Qed.
End InvariantTruth.
Section Retraction.
Variables X E : Type.
Variable r : X -> E.
Variable i : E -> X.
Hypothesis ri : forall y, r (i y) = y.
Theorem retract_idempotent : forall x, i (r (i (r x))) = i (r x).
Proof. intro x. rewrite ri. reflexivity. Qed.
End Retraction.
