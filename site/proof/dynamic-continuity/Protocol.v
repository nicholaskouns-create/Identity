From Coq Require Import ZArith Lia Ring.
Open Scope Z_scope.
Definition p (i : Z) : Z := if i <? 47 then 1 else 0.
Definition g1 (i : Z) : Z := if andb (64 <=? i) (i <? 111) then 1 else 0.
Definition g2 (i : Z) : Z := 1-p i-g1 i.
Definition gram (i j w : Z) : Z := if i =? j then w else 0.
Theorem partition : forall i, p i+g1 i+g2 i=1.
Proof. intro; unfold g2; ring. Qed.
Theorem kraus_completeness : forall i j,
 gram i j (17*p i+15*(1-p i))+gram i j (2*g1 i)+gram i j (2*g2 i)=gram i j 17.
Proof. intros; unfold gram,g2; destruct (i =? j); ring. Qed.
Theorem leakage_scaled : forall x y : Z, 15*x+15*y=15*(x+y).
Proof. intros; ring. Qed.
Theorem phase_feedback : forall x : Z, -(-x)=x.
Proof. intros; ring. Qed.
Theorem branch_recombine : forall a b x : Z, a+b=1 -> a*x+b*x=x.
Proof. intros a b x H; replace (a*x+b*x) with ((a+b)*x) by ring; rewrite H; ring. Qed.
Theorem tag_count : 4^5-1=960+48+15. Proof. reflexivity. Qed.
Theorem tag_bound : 48*20<1023. Proof. lia. Qed.
Theorem carrier_capacity : 2^5<=47 /\ 47<2^6 /\ 47+81=128.
Proof. lia. Qed.
