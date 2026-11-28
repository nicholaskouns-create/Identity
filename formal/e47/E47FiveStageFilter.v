(* Exact five-stage spectral filter for E47.
   Self-contained: Coq standard library only, no axioms, no Admitted.
   Style matches formal/e47/E47OddsContraction.v and E47WeightAlgebra.v
   in nicholaskouns-create/Identity.

   NOESIS: every result below is a verified lemma, pending human approval.
   Nothing in this file is a promoted theorem.

   CLAIM
   Let C have spectrum {0,2,6,12,20,30,42}. Let K = (C-6)(C-30), and let
     q(x) = (1 - x/186624)(1 - x/32400)(1 - x/19600)(1 - x/12544)(1 - x/11664)
   be the scalar polynomial with those five nonzero K^2 eigenvalues as roots
   (descending order: J6, J0, J4, J1, J3). Then q(0) = 1 and q vanishes at
   each of those five values. Equivalently, writing
     p(c) = q( ((c-6)(c-30))^2 ),
   one has p(6) = p(30) = 1 and p(c) = 0 for c in {0,2,12,20,42}.
   In the diagonal eigenbasis model, the product
     P = prod_i (I - K^2 / lambda_i)
   therefore acts as the spectral projector onto ker K = levels 6 and 30
   (dimension 25+22 = 47).

   WHAT IS FORMALIZED HERE
   (1) The integer table of K(c) and K^2(c) on the seven Casimir nodes,
       the identification of the five lambdas with the off-kernel K^2 values,
       and the recorded block dimensions 1,9,25,28,27,22,13 summing to 125
       with kernel 25+22 = 47 (matching E47Spectral / E47WeightAlgebra).
   (2) The scalar identities for q and p, proved by vm_compute on Q.
   (3) A general bound: if lambda > 0 and 0 <= x <= 2*lambda then
       |1 - x/lambda| <= 1 over Q, proved from the QArith shift lemmas
       (no Reals, no axioms).
   (4) Restricted stage factors: in descending-lambda order, after previous
       target levels have been removed, every surviving node satisfies
       |1 - K^2(c)/lambda_j| <= 1. Also the unrestricted prefix products
       of the first k factors have absolute value <= 1 at every node.
   (5) The five unrestricted single-factor operator-norm candidates
       (max |1 - K^2(c)/lambda| over the seven nodes) equal
       1, 119/25, 10439/1225, 680/49, 15.
   (6) The diagonal-model lift: the five-stage multiplier equals the
       {6,30}-indicator on the spectrum, so it is the spectral projector
       onto those levels in any eigenbasis in which C acts by those scalars.

   WHAT IS NOT FORMALIZED
   - The 125-by-125 matrices C, K, and the product of (I - K^2/lambda_i)
     are not constructed. This file does not prove a matrix identity in
     Mat_125. The passage from "C is a real-symmetric 125x125 operator
     with this spectrum" to "polynomials in C act by scalars on eigenspaces"
     is the standard spectral theorem and is used only as the interpretation
     of the diagonal model, not as a formalized theorem.
   - The 8-qubit unitary dilation, postselection probabilities, and the
     float64 numerical checks (8.27e-12 and companions) live in
     compute_e47_filter.py / results.json; they are not proved here.
   - The iterative contraction Gamma = I - K^2/99144, rate 15/17, is
     already formalized in E47OddsContraction.v and is not re-proved.
*)

From Coq Require Import List ZArith Lia QArith.
Import ListNotations.

Open Scope Z_scope.

Module FiveStageFilter.

(* ---- spectrum, K, and K^2 ---- *)

Definition levels : list Z := [0; 2; 6; 12; 20; 30; 42].
Definition kernel_levels : list Z := [6; 30].
Definition off_levels : list Z := [0; 2; 12; 20; 42].

Definition K (c : Z) : Z := (c - 6) * (c - 30).
Definition K2 (c : Z) : Z := K c * K c.

(* Descending lambda order: J6, J0, J4, J1, J3. *)
Definition lam_J6 : Z := 186624.
Definition lam_J0 : Z := 32400.
Definition lam_J4 : Z := 19600.
Definition lam_J1 : Z := 12544.
Definition lam_J3 : Z := 11664.
Definition lambdas : list Z := [lam_J6; lam_J0; lam_J4; lam_J1; lam_J3].
Definition kill_order : list Z := [42; 0; 20; 2; 12].

(* Recorded eigenspace dimensions, matching E47Spectral:
   multiplicity of spin j times (2j+1). *)
Definition dim (c : Z) : nat :=
  match c with
  | 0 => 1 | 2 => 9 | 6 => 25 | 12 => 28
  | 20 => 27 | 30 => 22 | 42 => 13
  | _ => 0
  end.

(* verified lemma, pending human approval *)
Lemma K_values :
  K 0 = 180 /\ K 2 = 112 /\ K 6 = 0 /\ K 12 = -108 /\
  K 20 = -140 /\ K 30 = 0 /\ K 42 = 432.
Proof. vm_compute. repeat split; reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma K2_values :
  K2 0 = 32400 /\ K2 2 = 12544 /\ K2 6 = 0 /\ K2 12 = 11664 /\
  K2 20 = 19600 /\ K2 30 = 0 /\ K2 42 = 186624.
Proof. vm_compute. repeat split; reflexivity. Qed.

(* K is not nonnegative on the spectrum, so the filter must use K^2. *)
(* verified lemma, pending human approval *)
Lemma K_negative_at_12_and_20 : K 12 = -108 /\ K 20 = -140.
Proof. split; reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma kernel_vanishes : K 6 = 0 /\ K 30 = 0 /\ K2 6 = 0 /\ K2 30 = 0.
Proof. vm_compute. repeat split; reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma lambdas_are_offkernel_K2 :
  lambdas = map K2 kill_order.
Proof. vm_compute. reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma lambdas_positive :
  0 < lam_J6 /\ 0 < lam_J0 /\ 0 < lam_J4 /\ 0 < lam_J1 /\ 0 < lam_J3.
Proof. repeat split; lia. Qed.

(* verified lemma, pending human approval *)
Lemma dims_from_spin_blocks :
  (1 * 1 = 1 /\ 3 * 3 = 9 /\ 5 * 5 = 25 /\ 4 * 7 = 28 /\
   3 * 9 = 27 /\ 2 * 11 = 22 /\ 1 * 13 = 13)%nat.
Proof. repeat split; reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma dim_values :
  (dim 0 = 1 /\ dim 2 = 9 /\ dim 6 = 25 /\ dim 12 = 28 /\
   dim 20 = 27 /\ dim 30 = 22 /\ dim 42 = 13)%nat.
Proof. repeat split; reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma dim_total :
  (dim 0 + dim 2 + dim 6 + dim 12 + dim 20 + dim 30 + dim 42 = 125)%nat.
Proof. reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma dim_kernel : (dim 6 + dim 30 = 47)%nat.
Proof. reflexivity. Qed.

(* ---- rational polynomials q and p ---- *)

Definition qZ (n : Z) : Q := inject_Z n.

Definition factor (lam x : Z) : Q := (1 - qZ x / qZ lam)%Q.

Fixpoint qprod (xs : list Q) : Q :=
  match xs with
  | [] => 1%Q
  | h :: t => (h * qprod t)%Q
  end.

Definition q_of (x : Z) : Q :=
  qprod (map (fun lam => factor lam x) lambdas).

Definition p_of (c : Z) : Q := q_of (K2 c).

Definition qabs (x : Q) : Q := if Qle_bool 0%Q x then x else Qopp x.

(* verified lemma, pending human approval *)
Lemma q_at_zero : (q_of 0 == 1)%Q.
Proof. vm_compute. reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma q_kills_each_lambda :
  (q_of lam_J6 == 0 /\ q_of lam_J0 == 0 /\ q_of lam_J4 == 0 /\
   q_of lam_J1 == 0 /\ q_of lam_J3 == 0)%Q.
Proof. vm_compute. repeat split; reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma p_on_kernel : (p_of 6 == 1 /\ p_of 30 == 1)%Q.
Proof. vm_compute. split; reflexivity. Qed.

(* verified lemma, pending human approval *)
Lemma p_off_kernel :
  (p_of 0 == 0 /\ p_of 2 == 0 /\ p_of 12 == 0 /\ p_of 20 == 0 /\ p_of 42 == 0)%Q.
Proof. vm_compute. repeat split; reflexivity. Qed.

Definition projector (c : Z) : Q :=
  if orb (Z.eqb c 6) (Z.eqb c 30) then 1%Q else 0%Q.

(* Combined spectral identity for p. *)
(* verified lemma, pending human approval *)
Lemma p_is_kernel_indicator :
  (p_of 0 == projector 0 /\ p_of 2 == projector 2 /\ p_of 6 == projector 6 /\
   p_of 12 == projector 12 /\ p_of 20 == projector 20 /\ p_of 30 == projector 30 /\
   p_of 42 == projector 42)%Q.
Proof. vm_compute. repeat split; reflexivity. Qed.

(* ---- general contraction bound on a single factor ---- *)

Lemma Qle_bool_elim : forall x y : Q, Qle_bool x y = true -> (x <= y)%Q.
Proof.
  intros x y H. unfold Qle, Qle_bool in *.
  apply Z.leb_le. exact H.
Qed.

Lemma inject_Z_le : forall n m : Z, (n <= m) -> (inject_Z n <= inject_Z m)%Q.
Proof.
  intros n m H. unfold Qle, inject_Z; simpl.
  rewrite !Z.mul_1_r. exact H.
Qed.

(* verified lemma, pending human approval *)
Lemma factor_bounds :
  forall lam x : Z,
    0 < lam -> 0 <= x -> x <= 2 * lam ->
    (-1 <= factor lam x)%Q /\ (factor lam x <= 1)%Q.
Proof.
  intros lam x Hlam Hx H2.
  unfold factor, qZ.
  assert (Hpos : (0 < inject_Z lam)%Q).
  { unfold Qlt, inject_Z; simpl.
    rewrite !Z.mul_1_r.
    apply Z.compare_lt_iff.
    exact Hlam. }
  assert (Ha : (0 <= inject_Z x / inject_Z lam)%Q).
  { apply Qle_shift_div_l; [exact Hpos|].
    rewrite Qmult_0_l.
    apply inject_Z_le. exact Hx. }
  assert (Hb : (inject_Z x / inject_Z lam <= 2)%Q).
  { apply Qle_shift_div_r; [exact Hpos|].
    change 2%Q with (inject_Z 2).
    rewrite <- inject_Z_mult.
    apply inject_Z_le. exact H2. }
  split.
  - pose proof Hb as Hb'.
    apply (Qopp_le_compat (inject_Z x / inject_Z lam) 2%Q) in Hb'.
    apply (Qplus_le_compat 1%Q 1%Q _ _ (Qle_refl 1%Q)) in Hb'.
    exact Hb'.
  - pose proof Ha as Ha'.
    apply (Qopp_le_compat 0%Q (inject_Z x / inject_Z lam)) in Ha'.
    apply (Qplus_le_compat 1%Q 1%Q _ _ (Qle_refl 1%Q)) in Ha'.
    change (-0)%Q with 0%Q in Ha'.
    exact Ha'.
Qed.

(* verified lemma, pending human approval *)
Lemma qabs_le_1_of_bounds :
  forall f : Q, (-1 <= f)%Q -> (f <= 1)%Q -> (qabs f <= 1)%Q.
Proof.
  intros f Hlo Hhi. unfold qabs.
  destruct (Qle_bool 0%Q f) eqn:E.
  - apply Qle_bool_elim in E. exact Hhi.
  - apply Qopp_le_compat in Hlo.
    change (- -1)%Q with 1%Q in Hlo.
    exact Hlo.
Qed.

(* verified lemma, pending human approval *)
Lemma factor_abs_le_1 :
  forall lam x : Z,
    0 < lam -> 0 <= x -> x <= 2 * lam ->
    (qabs (factor lam x) <= 1)%Q.
Proof.
  intros lam x Hlam Hx H2.
  destruct (factor_bounds lam x Hlam Hx H2) as [Hlo Hhi].
  apply qabs_le_1_of_bounds; assumption.
Qed.

(* K^2 is nonnegative everywhere. *)
(* verified lemma, pending human approval *)
Lemma K2_nonneg : forall c, 0 <= K2 c.
Proof. intro c. unfold K2. apply Z.square_nonneg. Qed.

(* ---- restricted stage factors in descending lambda order ---- *)

(* Stage index 0..4. Levels killed by previous stages. *)
Definition killed_before (stage : nat) : list Z := firstn stage kill_order.

Definition surviving (stage : nat) (c : Z) : bool :=
  negb (existsb (Z.eqb c) (killed_before stage)).

Definition stage_lambda (stage : nat) : Z := nth stage lambdas 0.

Definition check_restricted : bool :=
  forallb (fun stage =>
    forallb (fun c =>
      if surviving stage c
      then andb (K2 c <=? stage_lambda stage)
                (Qle_bool (qabs (factor (stage_lambda stage) (K2 c))) 1)
      else true)
      levels)
    [0; 1; 2; 3; 4]%nat.

(* At a surviving level of stage j one has 0 <= K^2(c) <= lambda_j
   (hence <= 2*lambda_j) and |1 - K^2(c)/lambda_j| <= 1. *)
(* verified lemma, pending human approval *)
Lemma restricted_stage_factors_abs_le_1 : check_restricted = true.
Proof. vm_compute. reflexivity. Qed.

Definition check_restricted_two_lambda : bool :=
  forallb (fun stage =>
    forallb (fun c =>
      if surviving stage c
      then andb (0 <? stage_lambda stage)
                (andb (0 <=? K2 c) (K2 c <=? 2 * stage_lambda stage))
      else true)
      levels)
    [0; 1; 2; 3; 4]%nat.

(* verified lemma, pending human approval *)
Lemma restricted_stage_via_general_bound : check_restricted_two_lambda = true.
Proof. vm_compute. reflexivity. Qed.

(* ---- prefix products of the ordered factors ---- *)

Definition prefix (k : nat) : list Z := firstn k lambdas.

Definition q_prefix (k : nat) (x : Z) : Q :=
  qprod (map (fun lam => factor lam x) (prefix k)).

Definition check_prefixes : bool :=
  forallb (fun k =>
    forallb (fun c => Qle_bool (qabs (q_prefix k (K2 c))) 1)
            levels)
    [1; 2; 3; 4; 5]%nat.

(* For every prefix length 1..5 and every Casimir node, the running
   product has absolute value <= 1. Descending lambda order keeps every
   partial product a contraction on the whole spectrum (killed levels
   have already been zeroed). *)
(* verified lemma, pending human approval *)
Lemma prefix_products_abs_le_1 : check_prefixes = true.
Proof. vm_compute. reflexivity. Qed.

(* After all five stages the prefix product is exactly p. *)
(* verified lemma, pending human approval *)
Lemma prefix_five_is_p :
  (q_prefix 5 (K2 0) == p_of 0 /\
   q_prefix 5 (K2 2) == p_of 2 /\
   q_prefix 5 (K2 6) == p_of 6 /\
   q_prefix 5 (K2 12) == p_of 12 /\
   q_prefix 5 (K2 20) == p_of 20 /\
   q_prefix 5 (K2 30) == p_of 30 /\
   q_prefix 5 (K2 42) == p_of 42)%Q.
Proof. vm_compute. repeat split; reflexivity. Qed.

(* ---- unrestricted single-factor norms (max over the seven nodes) ---- *)

Definition check_unrestricted_le (lam : Z) (bound : Q) : bool :=
  forallb (fun c => Qle_bool (qabs (factor lam (K2 c))) bound) levels.

(* verified lemma, pending human approval *)
Lemma unrestricted_factor_J6_max :
  check_unrestricted_le lam_J6 1 = true /\
  (factor lam_J6 (K2 6) == 1)%Q.
Proof. vm_compute. split; reflexivity. Qed.

(* |1 - 186624/32400| = 119/25 = 4.76 *)
(* verified lemma, pending human approval *)
Lemma unrestricted_factor_J0_max :
  (qabs (factor lam_J0 (K2 42)) == (119 # 25))%Q /\
  check_unrestricted_le lam_J0 (119 # 25) = true.
Proof. vm_compute. split; reflexivity. Qed.

(* |1 - 186624/19600| = 10439/1225 *)
(* verified lemma, pending human approval *)
Lemma unrestricted_factor_J4_max :
  (qabs (factor lam_J4 (K2 42)) == (10439 # 1225))%Q /\
  check_unrestricted_le lam_J4 (10439 # 1225) = true.
Proof. vm_compute. split; reflexivity. Qed.

(* |1 - 186624/12544| = 680/49 *)
(* verified lemma, pending human approval *)
Lemma unrestricted_factor_J1_max :
  (qabs (factor lam_J1 (K2 42)) == (680 # 49))%Q /\
  check_unrestricted_le lam_J1 (680 # 49) = true.
Proof. vm_compute. split; reflexivity. Qed.

(* |1 - 186624/11664| = 15 *)
(* verified lemma, pending human approval *)
Lemma unrestricted_factor_J3_max :
  (qabs (factor lam_J3 (K2 42)) == (15 # 1))%Q /\
  check_unrestricted_le lam_J3 (15 # 1) = true.
Proof. vm_compute. split; reflexivity. Qed.

(* The four later unrestricted factors are not contractions, because
   the already-killed top weight 42 has K^2 larger than 2*lambda. *)
(* verified lemma, pending human approval *)
Lemma unrestricted_later_factors_exceed_two_lambda :
  2 * lam_J0 < K2 42 /\
  2 * lam_J4 < K2 42 /\
  2 * lam_J1 < K2 42 /\
  2 * lam_J3 < K2 42.
Proof. repeat split; vm_compute; reflexivity. Qed.

(* ---- diagonal-model lift to a spectral projector ---- *)

(* In any eigenbasis of C with the listed spectrum, a polynomial in C
   (hence any polynomial in K^2) acts by the corresponding scalar on
   each eigenspace. The five-stage multiplier is therefore the
   spectral projector onto levels 6 and 30. *)

(* verified lemma, pending human approval *)
Lemma five_stage_is_spectral_projector :
  (p_of 0 == projector 0 /\ p_of 2 == projector 2 /\ p_of 6 == projector 6 /\
   p_of 12 == projector 12 /\ p_of 20 == projector 20 /\ p_of 30 == projector 30 /\
   p_of 42 == projector 42)%Q.
Proof. apply p_is_kernel_indicator. Qed.

(* Explicit action on each block, including dimensions. *)
(* verified lemma, pending human approval *)
Lemma five_stage_block_action :
  (p_of 0 == 0)%Q /\ dim 0 = 1%nat /\
  (p_of 2 == 0)%Q /\ dim 2 = 9%nat /\
  (p_of 6 == 1)%Q /\ dim 6 = 25%nat /\
  (p_of 12 == 0)%Q /\ dim 12 = 28%nat /\
  (p_of 20 == 0)%Q /\ dim 20 = 27%nat /\
  (p_of 30 == 1)%Q /\ dim 30 = 22%nat /\
  (p_of 42 == 0)%Q /\ dim 42 = 13%nat.
Proof.
  repeat split;
    first [ apply p_off_kernel | apply p_on_kernel | reflexivity ].
Qed.

End FiveStageFilter.

Print Assumptions FiveStageFilter.K_values.
Print Assumptions FiveStageFilter.K2_values.
Print Assumptions FiveStageFilter.K_negative_at_12_and_20.
Print Assumptions FiveStageFilter.kernel_vanishes.
Print Assumptions FiveStageFilter.lambdas_are_offkernel_K2.
Print Assumptions FiveStageFilter.lambdas_positive.
Print Assumptions FiveStageFilter.dims_from_spin_blocks.
Print Assumptions FiveStageFilter.dim_total.
Print Assumptions FiveStageFilter.dim_kernel.
Print Assumptions FiveStageFilter.q_at_zero.
Print Assumptions FiveStageFilter.q_kills_each_lambda.
Print Assumptions FiveStageFilter.p_on_kernel.
Print Assumptions FiveStageFilter.p_off_kernel.
Print Assumptions FiveStageFilter.p_is_kernel_indicator.
Print Assumptions FiveStageFilter.factor_bounds.
Print Assumptions FiveStageFilter.qabs_le_1_of_bounds.
Print Assumptions FiveStageFilter.factor_abs_le_1.
Print Assumptions FiveStageFilter.K2_nonneg.
Print Assumptions FiveStageFilter.restricted_stage_factors_abs_le_1.
Print Assumptions FiveStageFilter.restricted_stage_via_general_bound.
Print Assumptions FiveStageFilter.prefix_products_abs_le_1.
Print Assumptions FiveStageFilter.prefix_five_is_p.
Print Assumptions FiveStageFilter.unrestricted_factor_J6_max.
Print Assumptions FiveStageFilter.unrestricted_factor_J0_max.
Print Assumptions FiveStageFilter.unrestricted_factor_J4_max.
Print Assumptions FiveStageFilter.unrestricted_factor_J1_max.
Print Assumptions FiveStageFilter.unrestricted_factor_J3_max.
Print Assumptions FiveStageFilter.unrestricted_later_factors_exceed_two_lambda.
Print Assumptions FiveStageFilter.five_stage_is_spectral_projector.
Print Assumptions FiveStageFilter.five_stage_block_action.
