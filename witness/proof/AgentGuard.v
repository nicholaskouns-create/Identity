(* An agent may ask for anything, in any order, any number of times.
   Model of the authorization rules in auth_kernel.py and white_hats.py. *)
Require Import List Arith Lia Bool. Import ListNotations.
Record request := { nonce : nat; actor : nat; action : nat; amount : nat }.
Definition eqr (a b : request) : bool :=
  (nonce a =? nonce b) && (actor a =? actor b) && (action a =? action b) && (amount a =? amount b).
Lemma eqr_true a b : eqr a b = true -> a = b.
Proof. unfold eqr. rewrite !andb_true_iff, !Nat.eqb_eq. destruct a, b; simpl. intros [[[-> ->] ->] ->]. reflexivity. Qed.
Record state := { issued : list request; revoked : list nat; done : list request; budget : nat }.
Definition spent (s : state) := fold_right (fun r n => amount r + n) 0 (done s).
Definition allow (s : state) (r : request) : bool :=
  existsb (eqr r) (issued s) && negb (existsb (Nat.eqb (actor r)) (revoked s))
  && negb (existsb (fun d => nonce d =? nonce r) (done s)) && (amount r + spent s <=? budget s).
(* The agent controls Ask. Only the trusted owner controls Revoke. *)
Inductive event := Ask (r : request) | Revoke (a : nat).
Definition step (s : state) (e : event) : state :=
  match e with
  | Ask r => if allow s r then {| issued := issued s; revoked := revoked s; done := r :: done s; budget := budget s |} else s
  | Revoke a => {| issued := issued s; revoked := a :: revoked s; done := done s; budget := budget s |}
  end.
Definition run := fold_left step.
Definition safe (s : state) := NoDup (map nonce (done s)) /\ incl (done s) (issued s) /\ spent s <= budget s.
Lemma allow_inv s r : allow s r = true ->
  In r (issued s) /\ ~ In (actor r) (revoked s) /\ ~ In (nonce r) (map nonce (done s)) /\ amount r + spent s <= budget s.
Proof.
  unfold allow. rewrite !andb_true_iff, !negb_true_iff, Nat.leb_le. intros [[[H1 H2] H3] H4]. repeat split; auto.
  - apply existsb_exists in H1 as [x [Hx E]]. apply eqr_true in E. subst. exact Hx.
  - intro H. assert (existsb (Nat.eqb (actor r)) (revoked s) = true) by (apply existsb_exists; exists (actor r); split; [exact H | apply Nat.eqb_refl]). congruence.
  - intro H. apply in_map_iff in H as [d [E Hd]]. assert (existsb (fun d => nonce d =? nonce r) (done s) = true) by (apply existsb_exists; exists d; split; [exact Hd | apply Nat.eqb_eq; exact E]). congruence.
Qed.
Lemma step_safe s e : safe s -> safe (step s e).
Proof.
  intros [N [I B]]. destruct e as [r|a]; simpl; [|repeat split; auto].
  destruct (allow s r) eqn:A; [|repeat split; auto]. apply allow_inv in A as [H1 [_ [H3 H4]]].
  repeat split; simpl; [constructor; auto | intros x [->|Hx]; auto | exact H4].
Qed.
(* 1. Nothing runs twice, nothing unapproved runs, and the budget is never exceeded. *)
Theorem always_safe : forall es s, safe s -> safe (run es s).
Proof. induction es; simpl; intros; auto. apply IHes, step_safe, H. Qed.
Corollary from_start : forall reqs b es, safe (run es {| issued := reqs; revoked := []; done := []; budget := b |}).
Proof. intros. apply always_safe. repeat split; simpl; [constructor | intros x [] | unfold spent; simpl; lia]. Qed.
(* 2. Once an agent is revoked, it never completes another action. *)
Theorem revoked_is_final : forall es s a, In a (revoked s) ->
  forall r, In r (done (run es s)) -> actor r = a -> In r (done s).
Proof.
  induction es as [|e es IH]; simpl; intros s a Ha r Hr E; auto.
  assert (Ha' : In a (revoked (step s e))) by (destruct e; simpl; [destruct (allow s r0); auto | auto]).
  specialize (IH _ a Ha' r Hr E). destruct e as [q|q]; simpl in IH; auto.
  destruct (allow s q) eqn:A; auto. simpl in IH. destruct IH as [->|]; auto.
  apply allow_inv in A as [_ [H _]]. rewrite E in H. contradiction.
Qed.
(* 3. The guard is not safe merely by refusing everything: a valid first request runs. *)
Theorem valid_runs : forall r b, amount r <= b ->
  done (step {| issued := [r]; revoked := []; done := []; budget := b |} (Ask r)) = [r].
Proof. intros. unfold step, allow, spent, eqr; simpl. rewrite !Nat.eqb_refl; simpl. rewrite Nat.add_0_r. apply Nat.leb_le in H. rewrite H. reflexivity. Qed.
Print Assumptions from_start. Print Assumptions revoked_is_final. Print Assumptions valid_runs.
