(*
  PQC_NTT_SHOE.v — Paired Coq 8.18.0 Formalization (Section 4 of PQC Primer)
  Error-Corrected Post-Quantum Cryptography Verification Suite
  Author: Nicholas Shane Kouns, DO · AIMS Research Institute
  Evidence Tier: [E0] Constructive kernel arithmetic (0 axioms, 0 Admitted)


  Formalizes:
    1. Validated NTT parameter profiles:
         - MLKEM_256: N = 256, q = 3329 (prime), zeta = 17, zeta^-1 = 1175, N^-1 = 3316, 12-bit word
         - NTT_1024:  N = 1024, q = 12289 (prime), zeta = 10302, zeta^-1 = 8974, N^-1 = 12277, 14-bit word
    2. Constructive refutation (no-go theorem) of invalid profile (N = 1024, q = 3329):
       (3329 - 1) mod 1024 = 256 <> 0, so no primitive 1024-th root exists mod 3329.
    3. SHOE dual-residual fail-closed release gate (Section 4.3):
       Release(x) = (true, x) iff r_K <= tau_K /\ r_P <= tau_P, else (false, zero),
       with soundness, fail-closed zeroization on breach, and exact-kernel admissibility.
    4. Coordinate-accurate bus framing & 10-stage registered latency bound:
       47 * 32 = 1504 bits (8 beats at 192 b/beat), 125 * 32 = 4000 bits (21 beats),
       and 10/3 ns > 3.333 ns.
*)


From Coq Require Import Arith Bool List Lia String.
Import ListNotations.
Open Scope nat_scope.


Module E47_PQC_NTT_SHOE.


(** * 1. Parameterized NTT Profile Specification & Modular Arithmetic *)


(** Binary modular exponentiation [a ^ e mod m]. *)
Fixpoint pow_mod_aux (fuel a e m acc : nat) : nat :=
  match fuel with
  | 0 => acc mod m
  | S fuel' =>
      match e with
      | 0 => acc mod m
      | _ =>
          let acc' := if Nat.odd e then (acc * a) mod m else acc in
          pow_mod_aux fuel' ((a * a) mod m) (Nat.div2 e) m acc'
      end
  end.


Definition pow_mod (a e m : nat) : nat :=
  match m with
  | 0 => 0
  | _ => pow_mod_aux (S e) (a mod m) e m 1
  end.


(** Trial-division primality test up to [sqrt(n)]. *)
Fixpoint is_prime_aux (d n fuel : nat) : bool :=
  match fuel with
  | 0 => true
  | S fuel' =>
      if n <? d * d then true
      else if (n mod d) =? 0 then false
      else is_prime_aux (S d) n fuel'
  end.


Definition is_prime (n : nat) : bool :=
  if n <? 2 then false else is_prime_aux 2 n n.


(** Exact primitive [2^k]-th root of unity predicate over [Z/qZ]. *)
Definition is_primitive_pow2_root (zeta k q : nat) : bool :=
  let N := 2 ^ k in
  (1 <? q) &&
  (1 <=? k) &&
  (((q - 1) mod N) =? 0) &&
  ((pow_mod zeta N q) =? 1) &&
  negb ((pow_mod zeta (2 ^ (k - 1)) q) =? 1).


Record NTTProfile : Type := mkNTTProfile {
  ntt_name      : string;
  ntt_log2N     : nat;
  ntt_N         : nat;
  ntt_q         : nat;
  ntt_zeta      : nat;
  ntt_zeta_inv  : nat;
  ntt_n_inv     : nat;
  ntt_word_bits : nat
}.


Definition valid_ntt_profile (p : NTTProfile) : bool :=
  (ntt_N p =? 2 ^ ntt_log2N p) &&
  is_prime (ntt_q p) &&
  (((ntt_q p - 1) mod ntt_N p) =? 0) &&
  is_primitive_pow2_root (ntt_zeta p) (ntt_log2N p) (ntt_q p) &&
  (((ntt_zeta p * ntt_zeta_inv p) mod ntt_q p) =? 1) &&
  (ntt_zeta_inv p <? ntt_q p) &&
  (((ntt_N p * ntt_n_inv p) mod ntt_q p) =? 1) &&
  (ntt_n_inv p <? ntt_q p) &&
  (ntt_q p <? 2 ^ ntt_word_bits p).


(** Validated Profile 1: ML-KEM (FIPS 203) 256-point NTT over Z_3329. *)
Definition MLKEM_256 : NTTProfile := {|
  ntt_name      := "MLKEM_256"%string;
  ntt_log2N     := 8;
  ntt_N         := 256;
  ntt_q         := 3329;
  ntt_zeta      := 17;
  ntt_zeta_inv  := 1175;
  ntt_n_inv     := 3316;
  ntt_word_bits := 12
|}.


(** Validated Profile 2: Ring-LWE 1024-point NTT over Z_12289. *)
Definition NTT_1024 : NTTProfile := {|
  ntt_name      := "NTT_1024"%string;
  ntt_log2N     := 10;
  ntt_N         := 1024;
  ntt_q         := 12289;
  ntt_zeta      := 10302;
  ntt_zeta_inv  := 8974;
  ntt_n_inv     := 12277;
  ntt_word_bits := 14
|}.


Theorem mlkem_256_valid : valid_ntt_profile MLKEM_256 = true.
Proof. vm_compute. reflexivity. Qed.


Theorem ntt_1024_valid : valid_ntt_profile NTT_1024 = true.
Proof. vm_compute. reflexivity. Qed.


(** * 2. Explicit Rejection of Invalid Pair (N = 1024, q = 3329) *)


Theorem reject_1024_3329_remainder : (3329 - 1) mod 1024 = 256.
Proof. vm_compute. reflexivity. Qed.


Theorem no_primitive_1024_root_mod_3329 :
  forall zeta : nat, is_primitive_pow2_root zeta 10 3329 = false.
Proof.
  intro zeta.
  unfold is_primitive_pow2_root.
  (* ((3329 - 1) mod 2^10) =? 0 evaluates to false identically for all zeta *)
  vm_compute. reflexivity.
Qed.


(** * 3. SHOE Dual-Residual Fail-Closed Gate & Bus Framing *)


Record SHOEResiduals : Type := mkSHOEResiduals {
  r_K  : nat;
  r_P  : nat;
  e_RI : nat
}.


Record SHOEThreshold : Type := mkSHOEThreshold {
  tau_K : nat;
  tau_P : nat
}.


Definition shoe_gate_pass (thr : SHOEThreshold) (res : SHOEResiduals) : bool :=
  (r_K res <=? tau_K thr) && (r_P res <=? tau_P thr).


Definition shoe_release {A : Type} (zero : A) (thr : SHOEThreshold)
    (res : SHOEResiduals) (x : A) : bool * A :=
  if shoe_gate_pass thr res then (true, x) else (false, zero).


Theorem shoe_release_iff :
  forall (A : Type) (zero : A) (thr : SHOEThreshold) (res : SHOEResiduals) (x : A),
    fst (shoe_release zero thr res x) = true <->
    (r_K res <= tau_K thr /\ r_P res <= tau_P thr).
Proof.
  intros A zero thr res x.
  unfold shoe_release, shoe_gate_pass.
  destruct (r_K res <=? tau_K thr) eqn:HK;
  destruct (r_P res <=? tau_P thr) eqn:HP;
  simpl;
  rewrite ?Nat.leb_le, ?Nat.leb_gt in *;
  split; intro H; try lia; try discriminate.
Qed.


Theorem shoe_fail_closed_zeroizes :
  forall (A : Type) (zero : A) (thr : SHOEThreshold) (res : SHOEResiduals) (x : A),
    ~ (r_K res <= tau_K thr /\ r_P res <= tau_P thr) ->
    shoe_release zero thr res x = (false, zero).
Proof.
  intros A zero thr res x Hbreach.
  unfold shoe_release, shoe_gate_pass.
  destruct (r_K res <=? tau_K thr) eqn:HK;
  destruct (r_P res <=? tau_P thr) eqn:HP;
  rewrite ?Nat.leb_le, ?Nat.leb_gt in *;
  simpl; try reflexivity.
  exfalso. apply Hbreach. lia.
Qed.


Theorem shoe_exact_kernel_passes :
  forall (A : Type) (zero : A) (thr : SHOEThreshold) (x : A),
    shoe_release zero thr (mkSHOEResiduals 0 0 0) x = (true, x).
Proof.
  intros A zero thr x.
  unfold shoe_release, shoe_gate_pass.
  simpl. reflexivity.
Qed.


(** * 4. Coordinate-Accurate Bus Framing & 10-Stage Registered Latency Bound *)


Definition ceil_div (a b : nat) : nat :=
  (a + b - 1) / b.


Definition coord_bits : nat := 32.
Definition host_bus_bits : nat := 192.


Definition e47_payload_bits : nat := 47 * coord_bits.
Definition ambient_payload_bits : nat := 125 * coord_bits.


Theorem bus_framing_exact :
  e47_payload_bits = 1504 /\
  ceil_div e47_payload_bits host_bus_bits = 8 /\
  ambient_payload_bits = 4000 /\
  ceil_div ambient_payload_bits host_bus_bits = 21.
Proof.
  vm_compute. repeat split; reflexivity.
Qed.


Theorem registered_10stage_latency_exceeds_3333ps :
  10 * 1000 > 3 * 3333 /\ 10 * 1000 < 3 * 3334.
Proof.
  lia.
Qed.


End E47_PQC_NTT_SHOE.
