From Coq Require Import ZArith Lia.
Open Scope Z_scope.
Theorem ghz_minor : forall s : Z, s = 1 \/ s = -1 -> 1*s-0*0 <> 0.
Proof. intros s [H|H]; subst s; discriminate. Qed.
Theorem seed_zero : 0*0+0=0. Proof. reflexivity. Qed.
Theorem seed_minus_one : 0*0-1 = -1 /\ (-1)*(-1)-1=0.
Proof. split; reflexivity. Qed.
Theorem seed_minus_two : 0*0-2 = -2 /\ (-2)*(-2)-2=2 /\ 2*2-2=2.
Proof. repeat split; reflexivity. Qed.
