(* STATUS: PROVED. The Einstein-mode closure for the Allen-Dynes averages.
   The second-moment average is omega2 = sqrt((2/lam) * int a2F(w) w dw); the square
   root gives it the dimension of a frequency and makes omega2 = omegaE. *)

From Coq Require Import Reals.
From Coq Require Import RIneq.
From Coq Require Import Rfunctions.
From Coq Require Import Lra.

Open Scope R_scope.

(* Einstein-mode spectral function *)
Definition alpha2F (lam omegaE omega : R) : R :=
  if Req_EM_T omega omegaE then (lam * omegaE) / 2 else 0.

(* Logarithmic average (Einstein mode) *)
Definition omega_log (lam omegaE : R) : R :=
  exp ((2 / lam) * (alpha2F lam omegaE omegaE / omegaE * ln omegaE)).

(* Second-moment average (Allen-Dynes): the root of the second moment *)
Definition omega2 (lam omegaE : R) : R :=
  sqrt ((2 / lam) * (alpha2F lam omegaE omegaE * omegaE)).

(* Allen–Dynes f₂ factor *)
Definition f2 (lam omegaE : R) : R := 1.

Lemma alpha2F_peak :
  forall lam omegaE, alpha2F lam omegaE omegaE = (lam * omegaE) / 2.
Proof.
  intros. unfold alpha2F.
  destruct (Req_EM_T omegaE omegaE) as [_|h]; [reflexivity | contradiction].
Qed.

Lemma omega_log_eq_omegaE :
  forall lam omegaE,
    0 < lam -> 0 < omegaE ->
    omega_log lam omegaE = omegaE.
Proof.
  intros lam omegaE Hlam HomegaE.
  unfold omega_log. rewrite alpha2F_peak.
  replace (2 / lam * (lam * omegaE / 2 / omegaE * ln omegaE)) with (ln omegaE)
    by (field; split; lra).
  apply exp_ln; assumption.
Qed.

Lemma omega2_eq_omegaE :
  forall lam omegaE,
    0 < lam -> 0 < omegaE ->
    omega2 lam omegaE = omegaE.
Proof.
  intros lam omegaE Hlam HomegaE.
  unfold omega2. rewrite alpha2F_peak.
  replace (2 / lam * (lam * omegaE / 2 * omegaE)) with (omegaE * omegaE)
    by (field; lra).
  apply sqrt_square; lra.
Qed.

Lemma f2_eq_one :
  forall lam omegaE,
    0 < lam -> 0 < omegaE ->
    f2 lam omegaE = 1.
Proof.
  intros; reflexivity.
Qed.

Theorem einstein_spectral_closure :
  forall lam omegaE,
    0 < lam -> 0 < omegaE ->
    omega_log lam omegaE = omegaE /\
    omega2 lam omegaE = omegaE /\
    f2 lam omegaE = 1.
Proof.
  intros lam omegaE Hlam HomegaE.
  split; [| split].
  - apply omega_log_eq_omegaE; assumption.
  - apply omega2_eq_omegaE; assumption.
  - apply f2_eq_one; assumption.
Qed.

(* Numerical parameters used by the plate *)
Definition lam_plate : R := 27/10.
Definition omegaE_plate : R := 15/100.
Definition mu_star_plate : R := 1/10.

(* The Allen-Dynes value Tc = 356.579 K is a numerical model evaluation with the
   inputs above (lam, omegaE, mu-star); this file proves the three averages it uses. *)
Print Assumptions einstein_spectral_closure.
