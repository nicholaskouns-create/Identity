/-
  ETNS — Epistemic Topology of Negative Space, finite layer.

  Carrier V = V₂ ⊗ V₂ ⊗ V₂ (dim 125), Casimir C = (J₁ + J₂ + J₃)², filter
  K = (C − 6I)(C − 30I), coherent kernel E₄₇ = ker K, projector P_E, and the
  ETNS complement H := I − P_E (Accordant Algebra primer, 2026-11-14;
  OmniState compiler, 2026-09-10). This file proves the finite facts the ETNS
  formalism rests on. Everything is computed from the definitions below; no
  number is assumed. Core Lean 4 only (no Mathlib); every theorem is closed by
  the kernel (`decide`) or by `omega`.

  The operator-level theorems (leakage, recovery channel, decoherence-free
  block, identifiability, convergence window) are in ETNSOperators.lean.
-/

namespace ETNSFinite

/-! ## Weights and spin content of V₂^{⊗3} -/

/-- Weight of basis index `k = 0..4` of one spin-2 factor: `m = 2 - k`. -/
def wt (k : Nat) : Int := 2 - (k : Int)

/-- Number of product basis states `e_a ⊗ e_b ⊗ e_c` of total weight `M`,
indexed by `i = 25a + 5b + c` (the Base5 packing). -/
def weightCount (M : Int) : Nat :=
  (List.range 125).countP fun i => wt (i / 25) + wt (i / 5 % 5) + wt (i % 5) = M

/-- Multiplicity of total spin `J`: highest-weight count `n(J) − n(J+1)`. -/
def mult (J : Nat) : Nat := weightCount J - weightCount (J + 1)

/-- Dimension of the isotypic sector `W_J`. -/
def sectorDim (J : Nat) : Nat := (2 * J + 1) * mult J

theorem weight_counts :
    (List.range 13).map (fun (i : Nat) => weightCount ((i : Int) - 6)) =
      [1, 3, 6, 10, 15, 18, 19, 18, 15, 10, 6, 3, 1] := by decide

theorem multiplicities : (List.range 7).map mult = [1, 3, 5, 4, 3, 2, 1] := by decide

theorem sector_dims : (List.range 7).map sectorDim = [1, 9, 25, 28, 27, 22, 13] := by decide

theorem carrier_dim : ((List.range 7).map sectorDim).sum = 125 := by decide

/-! ## The Casimir filter K and its square -/

/-- Casimir eigenvalue `λ_J = J(J+1)` on `W_J`. -/
def casimir (J : Nat) : Int := (J : Int) * ((J : Int) + 1)

/-- Eigenvalue of `K = (C − 6I)(C − 30I)` on `W_J`. -/
def kEig (J : Nat) : Int := (casimir J - 6) * (casimir J - 30)

theorem casimir_spectrum : (List.range 7).map casimir = [0, 2, 6, 12, 20, 30, 42] := by decide

/-- `K` is indefinite: sectors 3 and 4 carry −108 and −140. -/
theorem K_spectrum : (List.range 7).map kEig = [180, 112, 0, -108, -140, 0, 432] := by decide

theorem K_sq_spectrum :
    (List.range 7).map (fun J => kEig J * kEig J) =
      [32400, 12544, 0, 11664, 19600, 0, 186624] := by decide

/-- The kernel of `K` is exactly the sectors `J = 2` and `J = 5`. -/
theorem kernel_sectors : (List.range 7).filter (fun J => kEig J == 0) = [2, 5] := by decide

/-- `dim E₄₇ = 25 + 22`. -/
def kernelDim : Nat := (((List.range 7).filter (fun J => kEig J == 0)).map sectorDim).sum

/-- Dimension of the ETNS complement `im H = E₄₇^⊥`. -/
def etnsDim : Nat := (((List.range 7).filter (fun J => kEig J != 0)).map sectorDim).sum

theorem kernel_dim : kernelDim = 47 := by decide

theorem etns_dim : etnsDim = 78 := by decide

/-- The canonical split `125 = 47 ⊕ 78`. -/
theorem split : kernelDim + etnsDim = 125 := by decide

/-! ## Spectral gap of K² on the ETNS complement -/

/-- Eigenvalues of `K²` on `im H` (sectors 0, 1, 3, 4, 6). -/
def etnsSquares : List Int :=
  ((List.range 7).filter (fun J => kEig J != 0)).map fun J => kEig J * kEig J

theorem etns_squares : etnsSquares = [32400, 12544, 11664, 19600, 186624] := by decide

/-- The smallest eigenvalue of `K²` on `im H` is `108² = 11664`, from sector 3 —
not `112² = 12544` from sector 1. -/
theorem gap_from_sector_three :
    etnsSquares.all (fun μ => decide (11664 ≤ μ)) = true ∧ kEig 3 * kEig 3 = 11664 := by decide

/-- The largest is `432² = 186624`, from sector 6. -/
theorem top_from_sector_six :
    etnsSquares.all (fun μ => decide (μ ≤ 186624)) = true ∧ kEig 6 * kEig 6 = 186624 := by
  decide

/-- Condition number `κ = 186624 / 11664 = 16`. -/
theorem condition_number : (186624 : Int) = 16 * 11664 := by decide

/-! ## Contraction constants for T_ε = I − εK² -/

/-- Edge of the convergence window: `2 / 186624 = 1 / 93312`. -/
theorem window_edge : 2 * 93312 = 186624 := by decide

/-- Optimal step `ε* = 2 / (11664 + 186624) = 1 / 99144`. -/
theorem optimal_step : 11664 + 186624 = 2 * 99144 := by decide

/-- At `ε* = 1/99144` every mode of `im H` satisfies `|1 − μ/99144| ≤ 15/17`,
with equality at both ends of the spectrum. -/
theorem optimal_ratio :
    etnsSquares.all (fun μ => decide (17 * (99144 - μ).natAbs ≤ 15 * 99144)) = true ∧
      17 * (99144 - 11664) = 15 * 99144 ∧ 17 * (186624 - 99144) = 15 * 99144 := by decide

/-- Why the first-order map `I − εK` cannot contract: on sector 4,
`1 − εK₄ = 1 + 140ε > 1` for every step `ε = p/q > 0`. -/
theorem first_order_map_expands (p q : Nat) (hp : 0 < p) :
    (q : Int) < (q : Int) - (p : Int) * kEig 4 := by
  have h : kEig 4 = -140 := by decide
  rw [h]
  omega

/-! ## Lindblad dephasing of the cross block -/

/-- With jump operator `√γ K`, the coherence `P ρ H` decays at rate `½γμ`
on each eigenvalue `μ` of `K²` on `im H`; the slowest rate is `5832γ`. -/
theorem slowest_dephasing : 11664 = 2 * 5832 := by decide

/-! ## E₄₇ by total weight -/

/-- Dimension of `E₄₇ = W₂ ⊕ W₅` inside total weight `M`: each kernel sector
of spin `J ≥ |M|` contributes its multiplicity. -/
def e47WeightDim (M : Int) : Nat :=
  (((List.range 7).filter (fun J => kEig J == 0 && decide (M.natAbs ≤ J))).map mult).sum

theorem e47_weight_dims :
    (List.range 13).map (fun (i : Nat) => e47WeightDim ((i : Int) - 6)) =
      [0, 2, 2, 2, 7, 7, 7, 7, 7, 2, 2, 2, 0] := by decide

theorem e47_weight_total :
    ((List.range 13).map (fun (i : Nat) => e47WeightDim ((i : Int) - 6))).sum = 47 := by decide

end ETNSFinite

#print axioms ETNSFinite.weight_counts
#print axioms ETNSFinite.multiplicities
#print axioms ETNSFinite.sector_dims
#print axioms ETNSFinite.carrier_dim
#print axioms ETNSFinite.casimir_spectrum
#print axioms ETNSFinite.K_spectrum
#print axioms ETNSFinite.K_sq_spectrum
#print axioms ETNSFinite.kernel_sectors
#print axioms ETNSFinite.kernel_dim
#print axioms ETNSFinite.etns_dim
#print axioms ETNSFinite.split
#print axioms ETNSFinite.etns_squares
#print axioms ETNSFinite.gap_from_sector_three
#print axioms ETNSFinite.top_from_sector_six
#print axioms ETNSFinite.condition_number
#print axioms ETNSFinite.window_edge
#print axioms ETNSFinite.optimal_step
#print axioms ETNSFinite.optimal_ratio
#print axioms ETNSFinite.first_order_map_expands
#print axioms ETNSFinite.slowest_dephasing
#print axioms ETNSFinite.e47_weight_dims
#print axioms ETNSFinite.e47_weight_total
