(* ETNS — Epistemic Topology of Negative Space, operator layer.
   Coq twin of ETNSOperators.lean. Coq standard library only.

   The Lean file proves these statements for complex matrices with Mathlib. Here the
   same algebra is proved abstractly, in the style of P27.v: A is a *-algebra over the
   reals with a real-linear, cyclic, faithful trace tr. Complex n x n matrices are such
   an algebra, with tr = Re o Tr (Re Tr(y* y) = sum |y_ij|^2, so tr is faithful).
   A state is a positive element rho = b* b (for matrices this is exactly positive
   semidefiniteness). P is the coherent projector P_E, H := 1 - P is the ETNS complement
   (OmniState: H = I - P), and the leakage of a state is tr(H rho) (OmniState:
   qt.expect(H, rho)).

   Corrections carried by the theorems (as in the Lean file):
   - the ETNS space is the complement im H, not the set difference H \ supp(rho_I);
   - OmniState's update rho -> P rho P + (1-a) H rho H loses trace; [recover] returns
     the lost mass to a state sigma inside E47, and its fixed states are exactly
     the states with rho = P rho P;
   - the Babylonian fixed point phi^(-5/2) is strictly below Omega_c = 47/125. *)

From Coq Require Import Reals Lra Psatz QArith Lqa List.
Import ListNotations.

(* ======================================================================= *)
Section Operators.
Local Open Scope R_scope.

Variable A : Type.
Variables (zero one : A) (add mul : A -> A -> A) (opp star : A -> A).
Variable smul : R -> A -> A.
Variable tr : A -> R.

(* Ring laws (multiplication need not commute). *)
Hypothesis add_assoc : forall a b c, add (add a b) c = add a (add b c).
Hypothesis add_comm : forall a b, add a b = add b a.
Hypothesis add_zero : forall a, add a zero = a.
Hypothesis add_opp : forall a, add a (opp a) = zero.
Hypothesis mul_assoc : forall a b c, mul (mul a b) c = mul a (mul b c).
Hypothesis mul_one_l : forall a, mul one a = a.
Hypothesis mul_one_r : forall a, mul a one = a.
Hypothesis mul_add_l : forall a b c, mul a (add b c) = add (mul a b) (mul a c).
Hypothesis mul_add_r : forall a b c, mul (add a b) c = add (mul a c) (mul b c).
(* Involution. *)
Hypothesis star_add : forall a b, star (add a b) = add (star a) (star b).
Hypothesis star_mul : forall a b, star (mul a b) = mul (star b) (star a).
Hypothesis star_star : forall a, star (star a) = a.
Hypothesis star_one : star one = one.
Hypothesis star_opp : forall a, star (opp a) = opp (star a).
(* Real scalars. *)
Hypothesis smul_add : forall r a b, smul r (add a b) = add (smul r a) (smul r b).
Hypothesis add_smul : forall r s a, smul (r + s) a = add (smul r a) (smul s a).
Hypothesis one_smul : forall a, smul 1 a = a.
Hypothesis smul_mul_l : forall r a b, mul (smul r a) b = smul r (mul a b).
Hypothesis smul_mul_r : forall r a b, mul a (smul r b) = smul r (mul a b).
(* Trace: linear, cyclic, faithful. *)
Hypothesis tr_add : forall a b, tr (add a b) = tr a + tr b.
Hypothesis tr_smul : forall r a, tr (smul r a) = r * tr a.
Hypothesis tr_comm : forall a b, tr (mul a b) = tr (mul b a).
Hypothesis tr_faithful : forall y, tr (mul (star y) y) = 0 -> y = zero.

Definition sub (a b : A) : A := add a (opp b).
Definition positive (rho : A) : Prop := exists b, rho = mul (star b) b.

(* ---------- Elementary algebra ---------- *)

Lemma add_zero_l : forall a, add zero a = a.
Proof. intro a. rewrite add_comm. apply add_zero. Qed.

Lemma add_opp_l : forall a, add (opp a) a = zero.
Proof. intro a. rewrite add_comm. apply add_opp. Qed.

Lemma add_cancel_l : forall a b c, add a b = add a c -> b = c.
Proof.
  intros a b c h.
  rewrite <- (add_zero_l b), <- (add_zero_l c), <- (add_opp_l a), !add_assoc, h.
  reflexivity.
Qed.

Lemma opp_unique : forall a b, add a b = zero -> b = opp a.
Proof.
  intros a b h. apply (add_cancel_l a). rewrite h, add_opp. reflexivity.
Qed.

Lemma opp_opp : forall a, opp (opp a) = a.
Proof. intro a. symmetry. apply opp_unique. apply add_opp_l. Qed.

Lemma opp_zero : opp zero = zero.
Proof. symmetry. apply opp_unique. apply add_zero. Qed.

Lemma mul_zero_r : forall a, mul a zero = zero.
Proof.
  intro a. apply (add_cancel_l (mul a zero)).
  rewrite <- mul_add_l, !add_zero. reflexivity.
Qed.

Lemma mul_zero_l : forall a, mul zero a = zero.
Proof.
  intro a. apply (add_cancel_l (mul zero a)).
  rewrite <- mul_add_r, !add_zero. reflexivity.
Qed.

Lemma mul_opp_l : forall a b, mul (opp a) b = opp (mul a b).
Proof.
  intros a b. apply opp_unique. rewrite <- mul_add_r, add_opp. apply mul_zero_l.
Qed.

Lemma mul_opp_r : forall a b, mul a (opp b) = opp (mul a b).
Proof.
  intros a b. apply opp_unique. rewrite <- mul_add_l, add_opp. apply mul_zero_r.
Qed.

Lemma star_zero : star zero = zero.
Proof.
  apply (add_cancel_l (star zero)).
  rewrite <- star_add, !add_zero. reflexivity.
Qed.

Lemma smul_zero : forall r, smul r zero = zero.
Proof.
  intro r. apply (add_cancel_l (smul r zero)).
  rewrite <- smul_add, !add_zero. reflexivity.
Qed.

Lemma zero_smul : forall a, smul 0 a = zero.
Proof.
  intro a. apply (add_cancel_l (smul 0 a)).
  rewrite <- add_smul, Rplus_0_r, add_zero. reflexivity.
Qed.

Lemma tr_zero : tr zero = 0.
Proof.
  assert (h : tr (add zero zero) = tr zero + tr zero) by apply tr_add.
  rewrite add_zero in h. Lra.lra.
Qed.

(* ---------- Complementary projectors ---------- *)

Variable P : A.
Hypothesis P_idem : mul P P = P.
Hypothesis P_star : star P = P.

Definition H : A := sub one P.

Theorem etns_idem : mul H H = H.
Proof.
  unfold H, sub.
  rewrite mul_add_l, !mul_add_r, !mul_one_l, !mul_one_r, mul_opp_l, mul_opp_r, opp_opp, P_idem,
    add_opp_l, add_zero.
  reflexivity.
Qed.

Theorem etns_star : star H = H.
Proof. unfold H, sub. rewrite star_add, star_one, star_opp, P_star. reflexivity. Qed.

Theorem proj_mul_etns : mul P H = zero.
Proof.
  unfold H, sub. rewrite mul_add_l, mul_one_r, mul_opp_r, P_idem. apply add_opp.
Qed.

Theorem etns_mul_proj : mul H P = zero.
Proof.
  unfold H, sub. rewrite mul_add_r, mul_one_l, mul_opp_l, P_idem. apply add_opp.
Qed.

Theorem proj_add_etns : add P H = one.
Proof.
  unfold H, sub. rewrite add_comm, add_assoc, add_opp_l. apply add_zero.
Qed.

(* ---------- Absence as signal ---------- *)

Lemma tr_conj_idem : forall Q rho, mul Q Q = Q -> tr (mul (mul Q rho) Q) = tr (mul Q rho).
Proof.
  intros Q rho hQ. rewrite tr_comm, <- mul_assoc, hQ. reflexivity.
Qed.

(* A self-adjoint element with no H-component lies in the coherent block. *)
Lemma eq_conj_of_etns_mul_eq_zero :
  forall rho, star rho = rho -> mul H rho = zero -> rho = mul (mul P rho) P.
Proof.
  intros rho hrho h.
  assert (hr : mul rho H = zero).
  { rewrite <- hrho, <- etns_star, <- star_mul, h. apply star_zero. }
  assert (h1 : rho = mul P rho).
  { rewrite <- (mul_one_l rho) at 1. rewrite <- proj_add_etns, mul_add_r, h. apply add_zero. }
  assert (h2 : rho = mul rho P).
  { rewrite <- (mul_one_r rho) at 1. rewrite <- proj_add_etns, mul_add_l, hr. apply add_zero. }
  rewrite mul_assoc, <- h2. exact h1.
Qed.

(* Absence-as-signal: a state has zero ETNS leakage exactly when it lies wholly in the
   coherent block. This is the seal OmniState's audit_absence_as_signal tests. *)
Theorem leakage_eq_zero_iff :
  forall rho, positive rho -> (tr (mul H rho) = 0 <-> rho = mul (mul P rho) P).
Proof.
  intros rho [b hb]. split.
  - intro h0.
    assert (hbH : mul b H = zero).
    { apply tr_faithful.
      rewrite star_mul, etns_star, mul_assoc, <- (mul_assoc (star b) b H), <- hb.
      rewrite tr_comm, mul_assoc, etns_idem, tr_comm. exact h0. }
    assert (hstar : star rho = rho).
    { rewrite hb, star_mul, star_star. reflexivity. }
    apply eq_conj_of_etns_mul_eq_zero; [exact hstar |].
    rewrite <- hstar, <- etns_star, <- star_mul, hb, mul_assoc, hbH, mul_zero_r.
    apply star_zero.
  - intro hp. rewrite hp, <- !mul_assoc, etns_mul_proj, !mul_zero_l. apply tr_zero.
Qed.

(* Kernel form (primer XIII, for states): if K P = 0 and K is invertible on im H
   (some G with G K = H), a self-adjoint element is annihilated by K exactly when
   rho = P rho P. *)
Theorem kernel_iff :
  forall K G rho, mul K P = zero -> mul G K = H -> star rho = rho ->
  (mul K rho = zero <-> rho = mul (mul P rho) P).
Proof.
  intros K G rho hKP hG hrho. split.
  - intro hK0. apply eq_conj_of_etns_mul_eq_zero; [exact hrho |].
    rewrite <- hG, mul_assoc, hK0. apply mul_zero_r.
  - intro hp. rewrite hp, <- !mul_assoc, hKP, !mul_zero_l. reflexivity.
Qed.

Theorem mul_kernel_of_kernel_mul :
  forall K rho, star K = K -> star rho = rho -> mul K rho = zero -> mul rho K = zero.
Proof.
  intros K rho hK hrho h.
  rewrite <- hK, <- hrho, <- star_mul, h. apply star_zero.
Qed.

(* ---------- The trace-preserving recovery channel ---------- *)

(* rho -> P rho P + (1-a) H rho H + a tr(H rho) sigma, sigma a state inside E47. *)
Definition recover (sigma : A) (a : R) (rho : A) : A :=
  add (add (mul (mul P rho) P) (smul (1 - a) (mul (mul H rho) H)))
      (smul (a * tr (mul H rho)) sigma).

Theorem recover_trace :
  forall sigma a rho, tr sigma = 1 -> tr (recover sigma a rho) = tr rho.
Proof.
  intros sigma a rho hs. unfold recover.
  rewrite !tr_add, !tr_smul, (tr_conj_idem P rho P_idem), (tr_conj_idem H rho etns_idem), hs.
  assert (hsplit : tr (mul P rho) + tr (mul H rho) = tr rho).
  { rewrite <- tr_add, <- mul_add_r, proj_add_etns, mul_one_l. reflexivity. }
  Lra.lra.
Qed.

(* Each step multiplies the leakage by 1 - a. *)
Theorem leakage_recover :
  forall sigma a rho, mul (mul P sigma) P = sigma ->
  tr (mul H (recover sigma a rho)) = (1 - a) * tr (mul H rho).
Proof.
  intros sigma a rho hs. unfold recover.
  assert (t1 : mul H (mul (mul P rho) P) = zero).
  { rewrite <- !mul_assoc, etns_mul_proj, !mul_zero_l. reflexivity. }
  assert (t2 : mul H (mul (mul H rho) H) = mul (mul H rho) H).
  { rewrite <- !mul_assoc, etns_idem. reflexivity. }
  assert (t3 : mul H sigma = zero).
  { rewrite <- hs, <- !mul_assoc, etns_mul_proj, !mul_zero_l. reflexivity. }
  rewrite !mul_add_l, !smul_mul_r, t1, t2, t3, smul_zero, add_zero, add_zero_l, tr_smul,
    (tr_conj_idem H rho etns_idem).
  reflexivity.
Qed.

Fixpoint iterate (sigma : A) (a : R) (k : nat) (rho : A) : A :=
  match k with
  | O => rho
  | S k' => recover sigma a (iterate sigma a k' rho)
  end.

(* Leakage after k steps is exactly (1 - a)^k times the initial leakage. *)
Theorem leakage_iterate :
  forall sigma a rho k, mul (mul P sigma) P = sigma ->
  tr (mul H (iterate sigma a k rho)) = (1 - a) ^ k * tr (mul H rho).
Proof.
  intros sigma a rho k hs. induction k as [| k ih]; simpl.
  - ring.
  - rewrite leakage_recover, ih by exact hs. ring.
Qed.

(* For a > 0, the fixed states of the channel are exactly the states with
   rho = P rho P: the primer's rho_stable ~ P_E rho P_E, as an equivalence. *)
Theorem recover_fixed_iff :
  forall sigma a rho, mul (mul P sigma) P = sigma -> positive rho -> 0 < a ->
  (recover sigma a rho = rho <-> rho = mul (mul P rho) P).
Proof.
  intros sigma a rho hs hpos ha. split.
  - intro hfix.
    assert (hL : (1 - a) * tr (mul H rho) = tr (mul H rho)).
    { rewrite <- (leakage_recover sigma a rho hs). rewrite hfix. reflexivity. }
    assert (hL0 : tr (mul H rho) = 0) by Lra.nra.
    apply (proj1 (leakage_eq_zero_iff rho hpos)). exact hL0.
  - intro hp.
    assert (hL0 : tr (mul H rho) = 0) by (apply (proj2 (leakage_eq_zero_iff rho hpos)); exact hp).
    assert (hHH : mul (mul H rho) H = zero).
    { rewrite hp, <- !mul_assoc, etns_mul_proj, !mul_zero_l. reflexivity. }
    unfold recover. rewrite hL0, hHH, Rmult_0_r, zero_smul, smul_zero, !add_zero.
    symmetry. exact hp.
Qed.

(* Kraus completeness: P*P + (1-a) H*H + a H = 1. The last term is the sum of M*M over
   the rank-one Kraus operators sqrt(a/47) |e_i><h_j| for orthonormal bases e_i of E47
   and h_j of im H. *)
Theorem kraus_completeness :
  forall a, add (add (mul (star P) P) (smul (1 - a) (mul (star H) H))) (smul a H) = one.
Proof.
  intro a.
  rewrite P_star, P_idem, etns_star, etns_idem, add_assoc, <- add_smul.
  replace (1 - a + a) with 1 by ring.
  rewrite one_smul. apply proj_add_etns.
Qed.

(* ---------- Lindblad protection of the coherent block ---------- *)

(* GKSL dissipator for one jump operator L: L rho L* - 1/2 {L* L, rho}. *)
Definition dissipator (L rho : A) : A :=
  sub (mul (mul L rho) (star L))
      (smul (/ 2) (add (mul (mul (star L) L) rho) (mul rho (mul (star L) L)))).

(* With a self-adjoint jump operator K with K P = 0, the coherent block is
   decoherence-free: D(P rho P) = 0. *)
Theorem dissipator_kernel_block :
  forall K rho, star K = K -> mul K P = zero -> dissipator K (mul (mul P rho) P) = zero.
Proof.
  intros K rho hK hKP.
  assert (hPK : mul P K = zero).
  { rewrite <- P_star, <- hK, <- star_mul, hKP. apply star_zero. }
  unfold dissipator, sub. rewrite hK.
  assert (e1 : mul (mul K (mul (mul P rho) P)) K = zero).
  { rewrite <- !mul_assoc, hKP, !mul_zero_l. reflexivity. }
  assert (e2 : mul (mul K K) (mul (mul P rho) P) = zero).
  { rewrite !mul_assoc, <- (mul_assoc K P), hKP, mul_zero_l, !mul_zero_r. reflexivity. }
  assert (e3 : mul (mul (mul P rho) P) (mul K K) = zero).
  { rewrite !mul_assoc, <- (mul_assoc P K K), hPK, mul_zero_l, !mul_zero_r. reflexivity. }
  rewrite e1, e2, e3, add_zero, smul_zero, opp_zero. apply add_zero.
Qed.

(* The cross block evolves as D(P rho H) = -1/2 P rho H K^2: it decays at rate mu/2 on
   each eigenvalue mu of K^2 on im H, at least 5832 for the Casimir filter
   (ETNSFinite.gap_from_sector_three, ETNSFinite.slowest_dephasing). *)
Theorem dissipator_cross_block :
  forall K rho, star K = K -> mul K P = zero ->
  dissipator K (mul (mul P rho) H) = opp (smul (/ 2) (mul (mul (mul P rho) H) (mul K K))).
Proof.
  intros K rho hK hKP.
  unfold dissipator, sub. rewrite hK.
  assert (e1 : mul (mul K (mul (mul P rho) H)) K = zero).
  { rewrite <- !mul_assoc, hKP, !mul_zero_l. reflexivity. }
  assert (e2 : mul (mul K K) (mul (mul P rho) H) = zero).
  { rewrite !mul_assoc, <- (mul_assoc K P), hKP, mul_zero_l, !mul_zero_r. reflexivity. }
  rewrite e1, e2, add_zero_l, add_zero_l. reflexivity.
Qed.

(* ---------- The Babylonian fixed point is not Omega_c ---------- *)

(* The primer's section IV fixed point psi* = phi^(-5/2) ~ 0.30028 is strictly below
   Omega_c = 47/125 = 0.376. *)
Theorem heron_root_lt_omega_c : sqrt ((/ ((1 + sqrt 5) / 2)) ^ 5) < 47 / 125.
Proof.
  pose proof (sqrt_pos 5) as hs0.
  pose proof (sqrt_sqrt 5 ltac:(Lra.lra)) as hs2.
  assert (hs_lo : 2236 / 1000 < sqrt 5) by Lra.nra.
  set (t := / ((1 + sqrt 5) / 2)).
  assert (ht_eq : t = 2 / (1 + sqrt 5)) by (unfold t; field; Lra.lra).
  assert (ht0 : 0 <= t).
  { rewrite ht_eq. apply Rlt_le, Rdiv_lt_0_compat; Lra.lra. }
  assert (ht : t <= 62 / 100).
  { rewrite ht_eq. apply Rle_trans with (2 / (1 + 2236 / 1000)).
    - apply Rmult_le_compat_l; [Lra.lra |]. apply Rinv_le_contravar; Lra.lra.
    - Lra.lra. }
  assert (hpow : t ^ 5 <= (62 / 100) ^ 5) by (apply pow_incr; Lra.lra).
  assert (hlt : t ^ 5 < (47 / 125) ^ 2) by (eapply Rle_lt_trans; [exact hpow | Lra.lra]).
  rewrite <- (sqrt_pow2 (47 / 125)) by Lra.lra.
  apply sqrt_lt_1_alt. split; [apply pow_le; exact ht0 | exact hlt].
Qed.

Theorem heron_root_ne_omega_c : sqrt ((/ ((1 + sqrt 5) / 2)) ^ 5) <> 47 / 125.
Proof. apply Rlt_not_eq. apply heron_root_lt_omega_c. Qed.

End Operators.

(* ======================================================================= *)
(* Convergence window of T_eps = I - eps K^2 on the ETNS complement, over Q. *)
Section Window.
Local Open Scope Q_scope.

(* Eigenvalues of K^2 on im H (ETNSFinite.etns_squares). *)
Definition etnsSpectrum : list Q := [32400; 12544; 11664; 19600; 186624].

(* Every ETNS mode contracts (-1 < 1 - eps mu < 1) exactly when 0 < eps < 1/93312. *)
Theorem window : forall eps : Q,
  (forall mu, In mu etnsSpectrum -> -1 < 1 - eps * mu /\ 1 - eps * mu < 1) <->
  0 < eps /\ eps < 1 # 93312.
Proof.
  intro eps. split.
  - intro h.
    destruct (h 11664) as [_ h1]; [simpl; tauto |].
    destruct (h 186624) as [h2 _]; [simpl; tauto |].
    split; Lqa.lra.
  - intros [h0 h1] mu hmu. simpl in hmu.
    repeat destruct hmu as [<- | hmu]; try contradiction; split; Lqa.lra.
Qed.

(* The primer's condition 0 < eps < 1/||K^2|| lies inside the window, and under it
   every ETNS mode decays without oscillation (0 < 1 - eps mu < 1). *)
Theorem accordant_condition : forall eps : Q, 0 < eps -> eps < 1 # 186624 ->
  forall mu, In mu etnsSpectrum -> 0 < 1 - eps * mu /\ 1 - eps * mu < 1.
Proof.
  intros eps h0 h1 mu hmu. simpl in hmu.
  repeat destruct hmu as [<- | hmu]; try contradiction; split; Lqa.lra.
Qed.

(* At the optimal step eps* = 1/99144 every ETNS mode contracts by at most 15/17. *)
Theorem optimal_step_ratio : forall mu, In mu etnsSpectrum ->
  -(15 # 17) <= 1 - mu * (1 # 99144) /\ 1 - mu * (1 # 99144) <= 15 # 17.
Proof.
  intros mu hmu. simpl in hmu.
  repeat destruct hmu as [<- | hmu]; try contradiction; split; Lqa.lra.
Qed.

(* ... and 15/17 is attained at both ends of the spectrum. *)
Theorem optimal_step_ratio_attained :
  1 - 11664 * (1 # 99144) == 15 # 17 /\ 1 - 186624 * (1 # 99144) == -(15 # 17).
Proof. split; Lqa.lra. Qed.

End Window.

(* ======================================================================= *)
(* Recovering the masked channels (identifiability), uniqueness form. The Lean file
   also proves the rank form rank(Pi_obs P) = rank P. *)
Section Identifiability.

Variables (V W : Type) (vzero : V) (vsub : V -> V -> V) (wzero : W) (wsub : W -> W -> W).
Variable obs : V -> W.
Hypothesis obs_sub : forall x y, obs (vsub x y) = wsub (obs x) (obs y).
Hypothesis obs_zero : obs vzero = wzero.
Hypothesis vsub_eq_zero : forall x y, vsub x y = vzero <-> x = y.
Hypothesis wsub_eq_zero : forall x y, wsub x y = wzero <-> x = y.
Variable E : V -> Prop.
Hypothesis E_zero : E vzero.
Hypothesis E_sub : forall x y, E x -> E y -> E (vsub x y).

(* States in E are determined by what obs shows exactly when no nonzero state of E
   is invisible to obs: ker obs /\ E = {0}. *)
Theorem unique_recovery_iff :
  (forall x y, E x -> E y -> obs x = obs y -> x = y) <->
  (forall z, E z -> obs z = wzero -> z = vzero).
Proof.
  split.
  - intros h z hz h0. apply h; [exact hz | exact E_zero |]. rewrite h0, obs_zero. reflexivity.
  - intros h x y hx hy hxy. apply vsub_eq_zero. apply h; [apply E_sub; assumption |].
    rewrite obs_sub. apply wsub_eq_zero. exact hxy.
Qed.

End Identifiability.

Print Assumptions etns_idem.
Print Assumptions etns_star.
Print Assumptions proj_mul_etns.
Print Assumptions etns_mul_proj.
Print Assumptions proj_add_etns.
Print Assumptions eq_conj_of_etns_mul_eq_zero.
Print Assumptions leakage_eq_zero_iff.
Print Assumptions kernel_iff.
Print Assumptions mul_kernel_of_kernel_mul.
Print Assumptions recover_trace.
Print Assumptions leakage_recover.
Print Assumptions leakage_iterate.
Print Assumptions recover_fixed_iff.
Print Assumptions kraus_completeness.
Print Assumptions dissipator_kernel_block.
Print Assumptions dissipator_cross_block.
Print Assumptions heron_root_lt_omega_c.
Print Assumptions heron_root_ne_omega_c.
Print Assumptions window.
Print Assumptions accordant_condition.
Print Assumptions optimal_step_ratio.
Print Assumptions optimal_step_ratio_attained.
Print Assumptions unique_recovery_iff.
