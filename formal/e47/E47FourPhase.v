(* E47 is one phase of an order-four unitary.
   On total spin J the Casimir is J(J+1), half of it is a triangular number T, and
   U = exp(i pi C / 4) acts as i^T.  The kernel sectors 2 and 5 are exactly those
   with T = 3 (mod 4).  Gaussian integers are pairs (re, im).  No axioms. *)
From Coq Require Import ZArith List Lia Bool.
Import ListNotations.
Open Scope Z_scope.

(* 1. For every integer J: J(J+1) = 6 (mod 8) exactly when J = 2 or 5 (mod 8). *)
Theorem congruence_iff : forall J, (J * (J + 1)) mod 8 = 6 <-> (J mod 8 = 2 \/ J mod 8 = 5).
Proof.
  intro J.
  assert (B : 0 <= J mod 8 < 8) by (apply Z.mod_pos_bound; lia).
  assert (E : (J * (J + 1)) mod 8 = ((J mod 8) * (J mod 8 + 1)) mod 8).
  { pose proof (Z.div_mod J 8 ltac:(lia)) as D.
    set (q := J / 8) in *. set (r := J mod 8) in *.
    replace (J * (J + 1)) with (r * (r + 1) + (8 * q * q + 2 * q * r + q) * 8) by (rewrite D; ring).
    apply Z_mod_plus_full. }
  rewrite E. remember (J mod 8) as r eqn:R. clear E R.
  assert (C : r = 0 \/ r = 1 \/ r = 2 \/ r = 3 \/ r = 4 \/ r = 5 \/ r = 6 \/ r = 7) by lia.
  destruct C as [->|[->|[->|[->|[->|[->|[->| ->]]]]]]];
    vm_compute; split; intro H; try discriminate;
    try (destruct H; discriminate); auto.
Qed.

(* 2. The four-phase sum I + iU - U^2 - iU^3 on a sector where U = i^T. *)
Definition gi := (Z * Z)%type.
Definition gmul (a b : gi) : gi := (fst a * fst b - snd a * snd b, fst a * snd b + snd a * fst b).
Definition gadd (a b : gi) : gi := (fst a + fst b, snd a + snd b).
Definition ipow (t : Z) : gi := nth (Z.to_nat (t mod 4)) [(1,0); (0,1); (-1,0); (0,-1)] (0,0).
Definition four (u : gi) : gi :=
  gadd (1,0) (gadd (gmul (0,1) u) (gadd (gmul (-1,0) (gmul u u)) (gmul (0,-1) (gmul u (gmul u u))))).
Definition tri (J : Z) : Z := J * (J + 1) / 2.
Definition spins := [0; 1; 2; 3; 4; 5; 6].

Theorem order_four : forallb (fun J => let u := ipow (tri J) in
  let q := gmul (gmul u u) (gmul u u) in (fst q =? 1) && (snd q =? 0)) spins = true.
Proof. vm_compute. reflexivity. Qed.

Theorem four_phase_projector :
  map (fun J => four (ipow (tri J))) spins = [(0,0); (0,0); (4,0); (0,0); (0,0); (4,0); (0,0)].
Proof. vm_compute. reflexivity. Qed.

(* 3. Sector dimensions of V2^3, and the four eigenspaces of U: 1 + 22 + 55 + 47. *)
Definition dims := [(0,1); (1,9); (2,25); (3,28); (4,27); (5,22); (6,13)].
Definition residue_dim (r : Z) : Z :=
  fold_right Z.add 0 (map snd (filter (fun p => tri (fst p) mod 4 =? r) dims)).
Theorem eigenspace_dimensions : map residue_dim [0; 1; 2; 3] = [1; 22; 55; 47].
Proof. vm_compute. reflexivity. Qed.

(* 4. Fewer than four equally spaced phases of C/2 cannot isolate the kernel. *)
Definition separates (n : Z) : bool :=
  (tri 2 mod n =? tri 5 mod n) &&
  forallb (fun J => negb (tri J mod n =? tri 2 mod n)) [0; 1; 3; 4; 6].
Theorem four_is_least : map separates [1; 2; 3; 4] = [false; false; false; true].
Proof. vm_compute. reflexivity. Qed.

(* 5. In three bits J = abc the kernel sectors 010 and 101 are the alternating strings. *)
Theorem alternating_bits :
  map (fun J => xorb (Z.testbit J 2) (Z.testbit J 1) && xorb (Z.testbit J 1) (Z.testbit J 0)) spins
  = [false; false; true; false; false; true; false].
Proof. vm_compute. reflexivity. Qed.

Print Assumptions alternating_bits.
Print Assumptions congruence_iff.
Print Assumptions four_phase_projector.
Print Assumptions four_is_least.
