Require Import Reals Lra ZArith.
Open Scope R_scope.
Theorem variational_bound : forall a b e : R,
  0 <= a -> 0 <= b -> 11664*b <= e ->
  5832*(a+b) <= e+5832*(a-b).
Proof. intros; lra. Qed.
Theorem variational_unique : forall a b e : R,
  0 <= a -> 0 <= b -> 11664*b <= e ->
  e+5832*(a-b)=0 -> a=0 /\ b=0.
Proof. intros; split; lra. Qed.
Theorem minimum_value : (-5832 * 47 = -274104)%Z.
Proof. reflexivity. Qed.