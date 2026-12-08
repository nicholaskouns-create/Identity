(* ETNS — Epistemic Topology of Negative Space, finite layer.
   Coq twin of ETNSFinite.lean.

   Carrier V = V2 (x) V2 (x) V2 (dim 125), Casimir C = (J1 + J2 + J3)^2, filter
   K = (C - 6I)(C - 30I), coherent kernel E47 = ker K, projector P_E, ETNS complement
   H := I - P_E (Accordant Algebra primer, 2026-11-14; OmniState compiler, 2026-09-10).
   Every number below is computed from the definitions. Coq standard library only;
   every theorem is closed by computation or by lia. *)

From Coq Require Import ZArith List Lia.
Import ListNotations.
Open Scope Z_scope.

(* ---------- Weights and spin content of V2^(x)3 ---------- *)

(* Weight of basis index k = 0..4 of one spin-2 factor: m = 2 - k. *)
Definition wt (k : nat) : Z := 2 - Z.of_nat k.

(* Number of product basis states of total weight M, indexed by i = 25a + 5b + c
   (the Base5 packing). *)
Definition weightCount (M : Z) : nat :=
  length (filter (fun i => Z.eqb (wt (i / 25)%nat + wt ((i / 5) mod 5)%nat + wt (i mod 5)%nat) M)
                 (seq 0 125)).

(* Multiplicity of total spin J: highest-weight count n(J) - n(J+1). *)
Definition mult (J : nat) : nat :=
  (weightCount (Z.of_nat J) - weightCount (Z.of_nat J + 1))%nat.

(* Dimension of the isotypic sector W_J. *)
Definition sectorDim (J : nat) : nat := ((2 * J + 1) * mult J)%nat.

Definition sumNat (l : list nat) : nat := fold_right Nat.add 0%nat l.

Theorem weight_counts :
  map (fun i => weightCount (Z.of_nat i - 6)) (seq 0 13) =
    [1; 3; 6; 10; 15; 18; 19; 18; 15; 10; 6; 3; 1]%nat.
Proof. vm_compute. reflexivity. Qed.

Theorem multiplicities : map mult (seq 0 7) = [1; 3; 5; 4; 3; 2; 1]%nat.
Proof. vm_compute. reflexivity. Qed.

Theorem sector_dims : map sectorDim (seq 0 7) = [1; 9; 25; 28; 27; 22; 13]%nat.
Proof. vm_compute. reflexivity. Qed.

Theorem carrier_dim : sumNat (map sectorDim (seq 0 7)) = 125%nat.
Proof. vm_compute. reflexivity. Qed.

(* ---------- The Casimir filter K and its square ---------- *)

(* Casimir eigenvalue lambda_J = J(J+1) on W_J. *)
Definition casimir (J : nat) : Z := Z.of_nat J * (Z.of_nat J + 1).

(* Eigenvalue of K = (C - 6I)(C - 30I) on W_J. *)
Definition kEig (J : nat) : Z := (casimir J - 6) * (casimir J - 30).

Theorem casimir_spectrum : map casimir (seq 0 7) = [0; 2; 6; 12; 20; 30; 42].
Proof. vm_compute. reflexivity. Qed.

(* K is indefinite: sectors 3 and 4 carry -108 and -140. *)
Theorem K_spectrum : map kEig (seq 0 7) = [180; 112; 0; -108; -140; 0; 432].
Proof. vm_compute. reflexivity. Qed.

Theorem K_sq_spectrum :
  map (fun J => kEig J * kEig J) (seq 0 7) = [32400; 12544; 0; 11664; 19600; 0; 186624].
Proof. vm_compute. reflexivity. Qed.

(* The kernel of K is exactly the sectors J = 2 and J = 5. *)
Theorem kernel_sectors : filter (fun J => Z.eqb (kEig J) 0) (seq 0 7) = [2; 5]%nat.
Proof. vm_compute. reflexivity. Qed.

Definition kernelDim : nat :=
  sumNat (map sectorDim (filter (fun J => Z.eqb (kEig J) 0) (seq 0 7))).

(* Dimension of the ETNS complement im H = E47^perp. *)
Definition etnsDim : nat :=
  sumNat (map sectorDim (filter (fun J => negb (Z.eqb (kEig J) 0)) (seq 0 7))).

Theorem kernel_dim : kernelDim = 47%nat.
Proof. vm_compute. reflexivity. Qed.

Theorem etns_dim : etnsDim = 78%nat.
Proof. vm_compute. reflexivity. Qed.

(* The canonical split 125 = 47 + 78. *)
Theorem split_47_78 : (kernelDim + etnsDim = 125)%nat.
Proof. vm_compute. reflexivity. Qed.

(* ---------- Spectral gap of K^2 on the ETNS complement ---------- *)

(* Eigenvalues of K^2 on im H (sectors 0, 1, 3, 4, 6). *)
Definition etnsSquares : list Z :=
  map (fun J => kEig J * kEig J) (filter (fun J => negb (Z.eqb (kEig J) 0)) (seq 0 7)).

Theorem etns_squares : etnsSquares = [32400; 12544; 11664; 19600; 186624].
Proof. vm_compute. reflexivity. Qed.

(* The smallest eigenvalue of K^2 on im H is 108^2 = 11664, from sector 3 —
   not 112^2 = 12544 from sector 1. *)
Theorem gap_from_sector_three :
  forallb (fun mu => Z.leb 11664 mu) etnsSquares = true /\ kEig 3 * kEig 3 = 11664.
Proof. vm_compute. split; reflexivity. Qed.

(* The largest is 432^2 = 186624, from sector 6. *)
Theorem top_from_sector_six :
  forallb (fun mu => Z.leb mu 186624) etnsSquares = true /\ kEig 6 * kEig 6 = 186624.
Proof. vm_compute. split; reflexivity. Qed.

(* Condition number kappa = 186624 / 11664 = 16. *)
Theorem condition_number : 186624 = 16 * 11664.
Proof. reflexivity. Qed.

(* ---------- Contraction constants for T_eps = I - eps K^2 ---------- *)

(* Edge of the convergence window: 2 / 186624 = 1 / 93312. *)
Theorem window_edge : 2 * 93312 = 186624.
Proof. reflexivity. Qed.

(* Optimal step eps* = 2 / (11664 + 186624) = 1 / 99144. *)
Theorem optimal_step : 11664 + 186624 = 2 * 99144.
Proof. reflexivity. Qed.

(* At eps* = 1/99144 every mode of im H satisfies |1 - mu/99144| <= 15/17,
   with equality at both ends of the spectrum. *)
Theorem optimal_ratio :
  forallb (fun mu => Z.leb (17 * Z.abs (99144 - mu)) (15 * 99144)) etnsSquares = true /\
  17 * (99144 - 11664) = 15 * 99144 /\ 17 * (186624 - 99144) = 15 * 99144.
Proof. vm_compute. repeat split; reflexivity. Qed.

(* Why the first-order map I - eps K cannot contract: on sector 4,
   1 - eps K_4 = 1 + 140 eps > 1 for every step eps = p/q > 0. *)
Theorem first_order_map_expands : forall p q : Z, 0 < p -> q < q - p * kEig 4.
Proof.
  intros p q hp.
  replace (kEig 4) with (-140) by (vm_compute; reflexivity).
  lia.
Qed.

(* ---------- Lindblad dephasing of the cross block ---------- *)

(* With jump operator sqrt(gamma) K the coherence P rho H decays at rate gamma mu / 2
   on each eigenvalue mu of K^2 on im H; the slowest rate is 5832 gamma. *)
Theorem slowest_dephasing : 11664 = 2 * 5832.
Proof. reflexivity. Qed.

(* ---------- E47 by total weight ---------- *)

(* Dimension of E47 = W2 (+) W5 inside total weight M: each kernel sector of spin
   J >= |M| contributes its multiplicity. *)
Definition e47WeightDim (M : Z) : nat :=
  sumNat (map mult (filter (fun J => andb (Z.eqb (kEig J) 0) (Z.leb (Z.abs M) (Z.of_nat J)))
                           (seq 0 7))).

Theorem e47_weight_dims :
  map (fun i => e47WeightDim (Z.of_nat i - 6)) (seq 0 13) =
    [0; 2; 2; 2; 7; 7; 7; 7; 7; 2; 2; 2; 0]%nat.
Proof. vm_compute. reflexivity. Qed.

Theorem e47_weight_total :
  sumNat (map (fun i => e47WeightDim (Z.of_nat i - 6)) (seq 0 13)) = 47%nat.
Proof. vm_compute. reflexivity. Qed.

Print Assumptions weight_counts.
Print Assumptions multiplicities.
Print Assumptions sector_dims.
Print Assumptions carrier_dim.
Print Assumptions casimir_spectrum.
Print Assumptions K_spectrum.
Print Assumptions K_sq_spectrum.
Print Assumptions kernel_sectors.
Print Assumptions kernel_dim.
Print Assumptions etns_dim.
Print Assumptions split_47_78.
Print Assumptions etns_squares.
Print Assumptions gap_from_sector_three.
Print Assumptions top_from_sector_six.
Print Assumptions condition_number.
Print Assumptions window_edge.
Print Assumptions optimal_step.
Print Assumptions optimal_ratio.
Print Assumptions first_order_map_expands.
Print Assumptions slowest_dephasing.
Print Assumptions e47_weight_dims.
Print Assumptions e47_weight_total.
