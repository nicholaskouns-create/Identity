(* E47 dynamic continuity: independent Coq algebra and real scalar envelope. *)
Require Import Reals Lra.
Section Transport.
Context {X : Type}.
Fixpoint evolve (T : nat -> X -> X) (n : nat) (x : X) : X :=
  match n with O => x | S k => T k (evolve T k x) end.
Definition step (U V : nat -> X -> X) (G : X -> X) (n : nat) (x : X) :=
  U (S n) (G (V n x)).
Definition proj (U V : nat -> X -> X) (P : X -> X) (n : nat) (x : X) :=
  U n (P (V n x)).
Theorem transport : forall U V G,
  (forall n x, V n (U n x) = x) ->
  forall n x, evolve (step U V G) n (U O x) = U n (evolve (fun _ => G) n x).
Proof. intros U V G H n; induction n; intro x; simpl.
- reflexivity.
- rewrite IHn. unfold step. rewrite H. reflexivity.
Qed.
Theorem moving_idempotent : forall U V P,
  (forall n x, V n (U n x) = x) -> (forall x, P (P x) = P x) ->
  forall n x, proj U V P n (proj U V P n x) = proj U V P n x.
Proof. intros U V P H HP n x. unfold proj. rewrite H, HP. reflexivity. Qed.
Theorem moving_intertwining : forall U V P G,
  (forall n x, V n (U n x) = x) -> (forall x, G (P x) = P (G x)) ->
  forall n x, step U V G n (proj U V P n x) = proj U V P (S n) (step U V G n x).
Proof. intros U V P G H HC n x. unfold step, proj. repeat rewrite H. rewrite HC. reflexivity. Qed.
Theorem fixed_iter : forall G x, G x = x -> forall n, evolve (fun _ => G) n x = x.
Proof. intros G x H n; induction n; simpl; [reflexivity|rewrite IHn; exact H]. Qed.
Theorem protected_transport : forall U V G,
  (forall n x, V n (U n x) = x) -> forall x, G x = x ->
  forall n, evolve (step U V G) n (U O x) = U n x.
Proof. intros U V G H x HX n. rewrite (transport U V G H n x). rewrite (fixed_iter G x HX n). reflexivity. Qed.
Theorem protected_observable : forall (Y:Type) (size:X->Y) U V G,
  (forall n x, V n (U n x) = x) -> (forall n x, size (U n x) = size x) ->
  forall x, G x=x -> forall n, size (evolve (step U V G) n (U O x))=size x.
Proof. intros Y size U V G H HS x HX n. rewrite (protected_transport U V G H x HX n). apply HS. Qed.
End Transport.
Open Scope R_scope.
Fixpoint envelope (rho delta e0 : R) (n : nat) : R :=
  match n with O => e0 | S k => rho * envelope rho delta e0 k + delta end.
Theorem leakage_bound : forall rho delta (e : nat -> R),
  0 <= rho -> (forall n, e (S n) <= rho * e n + delta) ->
  forall n, e n <= envelope rho delta (e O) n.
Proof.
  intros rho delta e HR H n; induction n; simpl.
  - lra.
  - specialize (H n). nra.
Qed.
Theorem geometric_envelope : forall rho delta e0,
  rho <> 1 -> forall n,
  (1-rho)*envelope rho delta e0 n =
  (1-rho)*rho^n*e0 + delta*(1-rho^n).
Proof.
  intros rho delta e0 HR n; induction n; simpl.
  - ring.
  - replace ((1-rho)*(rho*envelope rho delta e0 n+delta))
      with (rho*((1-rho)*envelope rho delta e0 n)+(1-rho)*delta) by ring.
    rewrite IHn. ring.
Qed.
Theorem e47_radius : (15/17 : R)+2*(1/17)=1.
Proof. field. Qed.
Print Assumptions transport.
Print Assumptions moving_intertwining.
Print Assumptions protected_observable.
Print Assumptions leakage_bound.
Print Assumptions geometric_envelope.
