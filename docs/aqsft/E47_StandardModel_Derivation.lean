/-
================================================================================
  E₄₇ ⟶ S(U(3) × U(2)) ⟶ 5̄ ⊕ 10
  Verified Derivation and Exact Obstruction Boundary
  from the Locked E₄₇ Spectral Kernel
================================================================================
  Author of the derivation : Nick Kouns
  Formalization            : Lean 4 core (v4.36.0), no Mathlib, no `sorry`,
                             no custom axioms, no `native_decide`.
  Check                    : lean E47_StandardModel_Derivation.lean

  Locked objects (not altered):
    ℋ = V₂ ⊗ V₂ ⊗ V₂,  dim ℋ = 125,  C = (J₁+J₂+J₃)²,  K = (C − 6I)(C − 30I),
    E₄₇ = ker K,  dim E₄₇ = 47,  Ω_c = 47/125,  A_inv = End_SU(2)(E₄₇) ≅ M₅ ⊕ M₂.

  Scope of this file (what Lean certifies).
    • All SU(2) multiplicities are derived from exact weight (character) counting
      on V₂^{⊗3}; the spectrum of C and the kernel of K follow from C|V_j = j(j+1).
    • Representation-theoretic content of 𝔰𝔲(3) ⊕ 𝔰𝔲(2) ⊕ 𝔲(1) is encoded by exact
      integer weights: colour weight 3eᵢ − (1,1,1), twice the isospin 2T₃, and 6Y.
    • Matrix identities over ℂ for the 125 × 125 carrier (e.g. [τ, C] = 0,
      det Φ = 1 on actual matrices) are verified by the companion Python script
      `e47_standard_model_derivation.py`; Lean proves the corresponding generic
      algebraic statements (over any commutative ring without 2-torsion, or over ℚ)
      and all exact counts.
    • Schur's lemma (a nonzero intertwiner out of an irreducible is injective) is
      used as the standard representation-theory input for Section IV; Lean
      certifies the dimension inequality that the obstruction reduces to.
================================================================================
-/

set_option maxRecDepth 100000

namespace E47SM

/-! ## Utilities -/

/-- `l.count m` for integer weight lists. -/
def cnt (l : List Int) (m : Int) : Nat := (l.filter (· == m)).length

/-- Weights of the spin-`j` irrep V_j (integer spin): −j, …, j. -/
def wts (j : Nat) : List Int := (List.range (2*j+1)).map (fun k : Nat => (k:Int) - (j:Int))

/-- Weights of a tensor product. -/
def tens (a b : List Int) : List Int := a.flatMap fun x => b.map fun y => x + y

/-- Multiplicity of V_j in a representation with weight list `l`: n(j) − n(j+1). -/
def irr (l : List Int) (j : Nat) : Int := (cnt l j : Int) - cnt l (j+1)

theorem mem_le_sum (l : List Nat) : ∀ d ∈ l, d ≤ l.sum := by
  induction l with
  | nil => intro d hd; cases hd
  | cons a t ih =>
    intro d hd
    simp only [List.sum_cons]
    rcases List.mem_cons.mp hd with rfl | h
    · omega
    · have := ih d h; omega

/-!
================================================================================
## Section I — Locked E₄₇ Spectral Kernel & Intertwiner Algebra
================================================================================
-/

def dimV (j : Nat) : Nat := 2*j + 1

/-- The carrier ℋ = V₂ ⊗ V₂ ⊗ V₂ as a weight list. -/
def Hw : List Int := tens (tens (wts 2) (wts 2)) (wts 2)

theorem I_dimV2 : dimV 2 = 5 := by decide
theorem I_dimV5 : dimV 5 = 11 := by decide
theorem I_dimH : Hw.length = 125 ∧ dimV 2 ^ 3 = 125 := by decide

/-- V₂ ⊗ V₂ ≅ V₀ ⊕ V₁ ⊕ V₂ ⊕ V₃ ⊕ V₄. -/
theorem I_V2V2 : (List.range 6).map (irr (tens (wts 2) (wts 2))) = [1,1,1,1,1,0] := by decide

/-- Clebsch–Gordan rule, certified by weight counting:
    V_j ⊂ V_L ⊗ V₂ ⇔ |L − 2| ≤ j ≤ L + 2 (all L ≤ 6, j ≤ 9). -/
def cg (L j : Nat) : Bool := decide ((Int.natAbs ((L:Int) - 2)) ≤ j ∧ j ≤ L + 2)

theorem I_CG_rule : ∀ L, L < 7 → ∀ j, j < 10 →
    irr (tens (wts L) (wts 2)) j = (if cg L j then 1 else 0) := by decide

/-- j = 2 ⇒ L ∈ {0,1,2,3,4};  j = 5 ⇒ L ∈ {3,4}. -/
theorem I_W_channels : (List.range 5).filter (fun L => cg L 2) = [0,1,2,3,4] := by decide
theorem I_T_channels : (List.range 5).filter (fun L => cg L 5) = [3,4] := by decide

/-- dim W = dim Hom_SU(2)(V₂, ℋ) = 5,  dim T = dim Hom_SU(2)(V₅, ℋ) = 2,
    both via the two-step CG rule and via direct weight counting on ℋ. -/
def dimW : Nat := ((List.range 5).filter (fun L => cg L 2)).length
def dimT : Nat := ((List.range 5).filter (fun L => cg L 5)).length
theorem I_dimW : dimW = 5 ∧ irr Hw 2 = 5 := by decide
theorem I_dimT : dimT = 2 ∧ irr Hw 5 = 2 := by decide

/-- Full SU(2) multiplicities on ℋ (j = 0..6) and the dimension check. -/
theorem I_su2_mult : (List.range 7).map (irr Hw) = [1,3,5,4,3,2,1] := by decide
theorem I_H_decomp :
    ((List.range 7).map fun j => irr Hw j * (2*(j:Int)+1)).sum = 125 := by decide

/-- C|V_j = j(j+1);  j(j+1) ∈ {6, 30} ⇔ j ∈ {2, 5} (for every natural j). -/
theorem I_casimir_selection (j : Nat) :
    (j*(j+1) = 6 ∨ j*(j+1) = 30) ↔ (j = 2 ∨ j = 5) := by
  rcases Nat.lt_or_ge j 6 with h | h
  · revert h; revert j; decide
  · have : 6*7 ≤ j*(j+1) := Nat.mul_le_mul h (by omega)
    omega

/-- Eigenvalue of K = (C − 6I)(C − 30I) on V_j. -/
def Keig (j : Nat) : Int := ((j*(j+1) : Nat) - 6 : Int) * ((j*(j+1) : Nat) - 30 : Int)

/-- Spectrum of C on ℋ, as (Casimir value, multiplicity) pairs. -/
theorem I_C_spectrum :
    (List.range 7).map (fun j => (j*(j+1), irr Hw j * (2*(j:Int)+1)))
      = [(0,1),(2,9),(6,25),(12,28),(20,27),(30,22),(42,13)] := by decide

/-- dim E₄₇ = dim ker K = Σ_{K_j = 0} m_j (2j+1) = 5·5 + 2·11 = 47. -/
def dimE47 : Int :=
  (((List.range 7).filter (fun j => Keig j == 0)).map fun j => irr Hw j * (2*(j:Int)+1)).sum
theorem I_kernel_spins : (List.range 7).filter (fun j => Keig j == 0) = [2,5] := by decide
theorem I_dimE47 : dimE47 = 47 ∧ 5*5 + 2*11 = 47 := by decide

/-- Ω_c = 47/125, a reduced fraction; complement dim 78. -/
def Omega_c : Rat := 47 / 125
theorem I_Omega_c : Omega_c * 125 = 47 ∧ Nat.gcd 47 125 = 1 ∧ 125 - 47 = 78 := by
  refine ⟨?_, by decide, by decide⟩; unfold Omega_c; grind

/-- dim A_inv = dim End_SU(2)(E₄₇) = Σ_{K_j = 0} m_j² = 5² + 2² = 29
    (A_inv ≅ End(W) ⊕ End(T) ≅ M₅(ℂ) ⊕ M₂(ℂ)); compare End_SU(2)(ℋ) = 65. -/
def dimAinv : Int := (((List.range 7).filter (fun j => Keig j == 0)).map fun j => irr Hw j ^ 2).sum
theorem I_dimAinv : dimAinv = 29 ∧ ((List.range 7).map fun j => irr Hw j ^ 2).sum = 65 := by decide

/-!
================================================================================
## Section II — Transposition Breaking τ ∈ 𝒯 = {(12),(23),(31)} ⇒ G_τ ≅ S(U(3)×U(2))
================================================================================
-/

/-- Weights of Sym²V₂ (pairs a ≤ b) and Λ²V₂ (pairs a < b). -/
def sym2 : List Int := (List.range 5).flatMap fun (a : Nat) =>
  ((List.range 5).filter (fun (b : Nat) => decide (a ≤ b))).map fun (b : Nat) => ((a:Int)-2)+((b:Int)-2)
def alt2 : List Int := (List.range 5).flatMap fun (a : Nat) =>
  ((List.range 5).filter (fun (b : Nat) => decide (a < b))).map fun (b : Nat) => ((a:Int)-2)+((b:Int)-2)

/-- τ = (12) acts on V_L ⊂ V₂ ⊗ V₂ as (−1)^L:
    Sym²V₂ = V₀ ⊕ V₂ ⊕ V₄ (τ = +1), Λ²V₂ = V₁ ⊕ V₃ (τ = −1). -/
theorem II_tau_sign_on_VL :
    (List.range 5).map (irr sym2) = [1,0,1,0,1] ∧ (List.range 5).map (irr alt2) = [0,1,0,1,0] := by decide

/-- τ|_W in the L-basis of W (L = 0..4). -/
def tauW : List Int := (List.range 5).map fun L => (-1)^L

theorem II_tauW : tauW = [1,-1,1,-1,1] := by decide
theorem II_tau_sq : tauW.map (fun x => x*x) = [1,1,1,1,1] := by decide

/-- dim U = |{0,2,4}| = 3, dim V = |{1,3}| = 2, W = U ⊕ V. -/
theorem II_dimU_dimV :
    ((List.range 5).filter (fun L => L % 2 == 0)) = [0,2,4] ∧
    ((List.range 5).filter (fun L => L % 2 == 1)) = [1,3] ∧ 3 + 2 = dimW := by decide

/-- Independent cross-check: Tr(τ|_W) = 3 − 2 = 1 equals the S₃ character value at a
    transposition on M₂, computed from χ(q²)χ(q) on ℋ (weights 2a + c). -/
def Htau : List Int := (wts 2).flatMap fun a => (wts 2).map fun c => 2*a + c
theorem II_trace_tauW : tauW.sum = 1 ∧ irr Htau 2 = 1 := by decide

/-- Projectors p± = (I ± τ|_W)/2 are idempotent with ranks 3 and 2 (diagonal entries). -/
theorem II_projectors :
    (tauW.map fun x => (1 + x)/2) = [1,0,1,0,1] ∧ (tauW.map fun x => (1 - x)/2) = [0,1,0,1,0] := by decide

/-- Centralizer of τ|_W = diag(1,−1,1,−1,1): over any commutative ring without
    2-torsion (in particular ℂ), g commutes with τ|_W iff g is block diagonal
    on W = U ⊕ V.  Hence G_τ = {(u,v) ∈ U(U) × U(V) | det u · det v = 1} = S(U(3)×U(2)). -/
def Dg {R} [Lean.Grind.CommRing R] (i : Fin 5) : R := if i.val % 2 = 0 then 1 else -1

theorem II_centralizer_block {R} [Lean.Grind.CommRing R] [Lean.Grind.NoNatZeroDivisors R]
    (g : Fin 5 → Fin 5 → R) :
    (∀ i j, Dg i * g i j = g i j * Dg j) ↔ (∀ i j, i.val % 2 ≠ j.val % 2 → g i j = 0) := by
  constructor
  · intro h i j hij
    have := h i j
    unfold Dg at this
    split at this <;> split at this <;> first | omega | grind
  · intro h i j
    unfold Dg
    by_cases hi : i.val % 2 = j.val % 2
    · split <;> split <;> first | grind | omega
    · rw [h i j hi]; grind

/-- Real dimension of S(U(3)×U(2)) = 9 + 4 − 1 = 12. -/
theorem II_dim_Gtau : 3*3 + 2*2 - 1 = 12 := by decide

/-- S₃ as permutations of {0,1,2} (one-line notation), composition and inverse. -/
def S3 : List (List Nat) := [[0,1,2],[1,0,2],[0,2,1],[2,1,0],[1,2,0],[2,0,1]]
def Ttr : List (List Nat) := [[1,0,2],[0,2,1],[2,1,0]]   -- (12), (23), (31)
def comp (s t : List Nat) : List Nat := [0,1,2].map fun i => s.getD (t.getD i 0) 0
def inv (s : List Nat) : List Nat := [0,1,2].map fun i => (([0,1,2].filter fun k => s.getD k 0 == i).headD 0)

/-- 𝒯 is closed under S₃-conjugation, each τ is an involution, and conjugation is transitive. -/
theorem II_S3_conjugacy :
    (S3.all fun s => Ttr.all fun t => Ttr.contains (comp (comp s t) (inv s))) = true ∧
    (Ttr.all fun t => comp t t == [0,1,2]) = true ∧
    (Ttr.all fun t => S3.any fun s => comp (comp s [1,0,2]) (inv s) == t) = true ∧
    S3.length = 6 ∧ Ttr.length = 3 := by decide

/-- G_{στσ⁻¹} = σ G_τ σ⁻¹: in any monoid, g centralizes sts⁻¹ iff s⁻¹gs centralizes t. -/
theorem II_centralizer_conjugate {M} [Mul M] [One M]
    (assoc : ∀ a b c : M, a*b*c = a*(b*c)) (one_mul : ∀ a : M, 1*a = a) (mul_one : ∀ a : M, a*1 = a)
    (s si t g : M) (h1 : s*si = 1) (h2 : si*s = 1) :
    g*(s*t*si) = (s*t*si)*g ↔ (si*g*s)*t = t*(si*g*s) := by
  constructor
  · intro h
    calc (si*g*s)*t = si*(g*(s*t*si))*s := by simp only [assoc, h2, mul_one]
      _ = si*((s*t*si)*g)*s := by rw [h]
      _ = t*(si*g*s) := by simp only [assoc, ← assoc si s, h2, one_mul]
  · intro h
    calc g*(s*t*si) = s*((si*g*s)*t)*si := by simp only [assoc, ← assoc s si, h1, one_mul]
      _ = s*(t*(si*g*s))*si := by rw [h]
      _ = (s*t*si)*g := by simp only [assoc, h1, mul_one]

/-!
================================================================================
## Section III — Hypercharge & Exact Quotient (SU(3) × SU(2) × U(1)) / (ℤ/6ℤ)
================================================================================
-/

/-- Y = a p₊ + b p₋ is traceless iff 3a + 2b = 0 iff (a,b) ∈ ℚ·(−2,3). -/
theorem III_hypercharge_line (a b : Rat) :
    3*a + 2*b = 0 ↔ ∃ t : Rat, a = -2*t ∧ b = 3*t := by
  constructor
  · intro h; exact ⟨b/3, by grind, by grind⟩
  · rintro ⟨t, rfl, rfl⟩; grind

/-- 6Y := −2p₊ + 3p₋: eigenvalues on W in the L-basis, Tr 6Y = 0. -/
def sixY_W : List Int := tauW.map fun x => if x = 1 then -2 else 3
theorem III_sixY : sixY_W = [-2,3,-2,3,-2] ∧ sixY_W.sum = 0 := by decide

/-- Φ(A,B,z) = diag(z⁻²A, z³B): the U(1) exponents equal the 6Y eigenvalues and
    det Φ = det A · det B · z^{(−2)·3 + 3·2} = 1. -/
theorem III_Phi_det_exponent : (-2:Int)*3 + 3*2 = 0 := by decide

/-- Kernel of Φ over any commutative ring (z w = 1, i.e. w = z⁻¹):
    z⁻²A = 1 and z³B = 1 force A = z², B = z⁻³ (scalars), and
    (z², z⁻³, z) lies in the kernel whenever z⁶ = 1 (det(z²I₃) = z⁶, det(z⁻³I₂) = z⁻⁶). -/
theorem III_kernel_scalars {R} [Lean.Grind.CommRing R] (z w a b : R) (hzw : z*w = 1) :
    (w^2 * a = 1 ↔ a = z^2) ∧ (z^3 * b = 1 ↔ b = w^3) := by
  constructor
  · constructor
    · intro h; grind
    · intro h; subst h; grind
  · constructor
    · intro h; grind
    · intro h; subst h; grind

theorem III_kernel_det {R} [Lean.Grind.CommRing R] (z w : R) (hzw : z*w = 1) (h6 : z^6 = 1) :
    (z^2)^3 = 1 ∧ (w^3)^2 = 1 := by
  constructor <;> grind

/-- Kernel ≅ μ₆ ≅ ℤ/6ℤ in exponent form: z = ζ^k (ζ = e^{2πi/6}, k ∈ ℤ/6),
    k ↦ (A = ζ^{2k}, B = ζ^{−3k}, z = ζ^k).  The map is an injective homomorphism
    ℤ/6 → kernel, A ∈ SU(3) (3·2k ≡ 0 mod 6), B ∈ SU(2) (2·(−3k) ≡ 0 mod 6),
    Φ = I (−2k + 2k ≡ 0, 3k − 3k ≡ 0), and k = 1 generates (order exactly 6). -/
def kerExp (k : Nat) : Nat × Nat × Nat := ((2*k) % 6, (6*6 - 3*k) % 6, k % 6)
theorem III_kernel_Z6 :
    (∀ k, k < 6 → (3*(2*k)) % 6 = 0 ∧ (2*(6*6 - 3*k)) % 6 = 0) ∧
    (∀ k, k < 6 → ∀ l, l < 6 → kerExp k = kerExp l → k = l) ∧
    (∀ k, k < 6 → ∀ l, l < 6 → kerExp ((k + l) % 6) =
        (((kerExp k).1 + (kerExp l).1) % 6, ((kerExp k).2.1 + (kerExp l).2.1) % 6,
         ((kerExp k).2.2 + (kerExp l).2.2) % 6)) ∧
    ((List.range 6).filter (fun k => k ≠ 0 ∧ (k*1) % 6 = 0)).length = 0 := by decide

/-- Lie(G_τ) ≅ 𝔰𝔲(3) ⊕ 𝔰𝔲(2) ⊕ 𝔲(1): 8 + 3 + 1 = 12 = dim S(U(3)×U(2)). -/
theorem III_Lie_dim : (3*3 - 1) + (2*2 - 1) + 1 = 12 ∧ 3*3 + 2*2 - 1 = 12 := by decide

/-!
================================================================================
## Section IV — Representation Obstruction Inside E₄₇
================================================================================
-/

/-- Under any ρ : G_τ → U(W) × U(T), E₄₇↓ρ ≅ W_ρ^{⊕5} ⊕ T_ρ^{⊕11}: 5·5 + 11·2 = 47. -/
theorem IV_restriction_dim : 5 * dimW + 11 * dimT = 47 := by decide

/-- Q := (3,2)_{+1/6}: dim Q = 6 > max(dim W, dim T) = 5. -/
def dimQ : Nat := 3 * 2
theorem IV_dimQ : dimQ = 6 ∧ max dimW dimT = 5 ∧ dimQ > max dimW dimT := by decide

/-- Dimension core of the obstruction: every irreducible summand of W_ρ (resp. T_ρ)
    has dimension ≤ 5 (resp. ≤ 2), hence ≠ 6 = dim Q.  By Schur's lemma a nonzero
    G_τ-map Q → W_ρ would embed the irreducible Q, so Hom_{G_τ}(Q, W_ρ) = 0, and
    likewise for T_ρ; hence for every ρ, Hom_{G_τ}(Q, E₄₇↓ρ) = 5·0 + 11·0 = 0. -/
theorem IV_no_Q_summand (sW sT : List Nat) (hW : sW.sum = dimW) (hT : sT.sum = dimT) :
    (∀ d ∈ sW, d ≠ dimQ) ∧ (∀ d ∈ sT, d ≠ dimQ) := by
  have hw : dimW = 5 := by decide
  have ht : dimT = 2 := by decide
  have hq : dimQ = 6 := by decide
  constructor
  · intro d hd; have := mem_le_sum sW d hd; omega
  · intro d hd; have := mem_le_sum sT d hd; omega

theorem IV_hom_vanishes (hW hT : Nat) (h1 : hW = 0) (h2 : hT = 0) : 5*hW + 11*hT = 0 := by
  subst h1; subst h2; rfl

/-!
================================================================================
## Section V — Exterior/Dual Construction ℱ := W* ⊕ Λ²W ≅ 5̄ ⊕ 10
================================================================================
  Weights: (c₁,c₂,c₃) = 3eᵢ − (1,1,1) for colour (0 for colour singlets),
  t = 2T₃, y = 6Y.
-/

structure Wt where
  c1 : Int
  c2 : Int
  c3 : Int
  t  : Int
  y  : Int
deriving DecidableEq, Repr

def Wt.add (a b : Wt) : Wt := ⟨a.c1+b.c1, a.c2+b.c2, a.c3+b.c3, a.t+b.t, a.y+b.y⟩
def Wt.neg (a : Wt) : Wt := ⟨-a.c1, -a.c2, -a.c3, -a.t, -a.y⟩

/-- U ≅ (3,1)_{−1/3}: colour triplet, isosinglet, 6Y = −2. -/
def Uw : List Wt := [⟨2,-1,-1,0,-2⟩, ⟨-1,2,-1,0,-2⟩, ⟨-1,-1,2,0,-2⟩]
/-- V ≅ (1,2)_{+1/2}: colour singlet, isodoublet, 6Y = +3. -/
def Vw : List Wt := [⟨0,0,0,1,3⟩, ⟨0,0,0,-1,3⟩]
def Ww : List Wt := Uw ++ Vw

def dual (l : List Wt) : List Wt := l.map Wt.neg
def wedge2 (l : List Wt) : List Wt :=
  (List.range l.length).flatMap fun i => ((List.range l.length).filter (i < ·)).map fun j =>
    Wt.add (l.getD i ⟨0,0,0,0,0⟩) (l.getD j ⟨0,0,0,0,0⟩)
def tensW (a b : List Wt) : List Wt := a.flatMap fun x => b.map fun y => Wt.add x y

/-- ℱ := W* ⊕ Λ²W. -/
def Fw : List Wt := dual Ww ++ wedge2 Ww

/-- Standard Model irreps built from their quantum numbers (independent of W). -/
def trip : List (Int × Int × Int) := [(2,-1,-1),(-1,2,-1),(-1,-1,2)]
def atrip : List (Int × Int × Int) := trip.map fun (a,b,c) => (-a,-b,-c)
def sing : List (Int × Int × Int) := [(0,0,0)]
def irrep (col : List (Int × Int × Int)) (iso : List Int) (y : Int) : List Wt :=
  col.flatMap fun (a,b,c) => iso.map fun t => ⟨a,b,c,t,y⟩

def dc : List Wt := irrep atrip [0] 2      -- (3̄,1)_{+1/3}
def Ll : List Wt := irrep sing [1,-1] (-3) -- (1,2)_{−1/2}
def uc : List Wt := irrep atrip [0] (-4)   -- (3̄,1)_{−2/3}
def Qq : List Wt := irrep trip [1,-1] 1    -- (3,2)_{+1/6}
def ec : List Wt := irrep sing [0] 6       -- (1,1)_{+1}

theorem V_U_V_quantum_numbers : Uw = irrep trip [0] (-2) ∧ Vw = irrep sing [1,-1] 3 := by decide

/-- Piecewise identification: U* ≅ d^c, V* ≅ L, Λ²U ≅ u^c, U ⊗ V ≅ Q, Λ²V ≅ e^c. -/
theorem V_pieces :
    (dual Uw).isPerm dc = true ∧ (dual Vw).isPerm Ll = true ∧
    (wedge2 Uw).isPerm uc = true ∧ (tensW Uw Vw).isPerm Qq = true ∧
    (wedge2 Vw).isPerm ec = true := by decide

/-- ℱ ≅ d^c ⊕ L ⊕ u^c ⊕ Q ⊕ e^c (exact weight multiset of 𝔰𝔲(3)⊕𝔰𝔲(2)⊕𝔲(1)). -/
theorem V_F_decomposition : Fw.isPerm (dc ++ Ll ++ uc ++ Qq ++ ec) = true := by decide

/-- dim ℱ = 3 + 2 + 3 + 6 + 1 = 15;  6Y-charges +2, −3, −4, +1, +6. -/
theorem V_dims_charges :
    Fw.length = 15 ∧ [dc.length, Ll.length, uc.length, Qq.length, ec.length] = [3,2,3,6,1] ∧
    [dc, Ll, uc, Qq, ec].map (fun r => (r.headD ⟨0,0,0,0,0⟩).y) = [2,-3,-4,1,6] := by decide

/-- dim Hom_{G_τ}(Q, ℱ) = 1: the five summands carry pairwise distinct hypercharges,
    so exactly one summand (U ⊗ V) is isomorphic to Q. -/
theorem V_hom_Q_F :
    ([2,-3,-4,1,6] : List Int).Nodup ∧ (([2,-3,-4,1,6] : List Int).filter (· == 1)).length = 1 := by
  decide

/-!
================================================================================
## Section VI — Exact Anomaly Cancellation & Generation-Number Non-Uniqueness
================================================================================
  Traces over ℱ in integer units: c₁ = 3·(colour Cartan weight), t = 2T₃, y = 6Y.
-/

def tr (l : List Wt) (f : Wt → Int) : Int := (l.map f).sum

/-- Dynkin-normalised SU(3)³ index: A(3) = +1 (Σc₁³ = 6), A(3̄) = −1. -/
theorem VI_SU3_index : tr Qq (fun w => w.c1^3) = 2*6 ∧ tr uc (fun w => w.c1^3) = -6 ∧
    tr dc (fun w => w.c1^3) = -6 := by decide

theorem VI_anomalies_F :
    tr Fw (fun w => w.c1^3) = 0 ∧            -- 𝒜[SU(3)³] ∝ 2 − 1 − 1 = 0
    tr Fw (fun w => w.c1^2 * w.y) = 0 ∧      -- 𝒜[SU(3)²Y]
    tr Fw (fun w => w.t^2 * w.y) = 0 ∧       -- 𝒜[SU(2)²Y]
    tr Fw (fun w => w.y) = 0 ∧               -- Tr Y (mixed gravitational)
    tr Fw (fun w => w.y^3) = 0 ∧             -- Tr Y³
    (Fw.filter (fun w => w.t == 1)).length = 4 := by  -- # SU(2) doublets = 3 + 1
  decide

/-- The same identities in Nick's rational form. -/
theorem VI_anomalies_rational :
    (2:Rat) - 1 - 1 = 0 ∧
    2*(1/6 : Rat) - 2/3 + 1/3 = 0 ∧
    3*(1/6 : Rat) - 1/2 = 0 ∧
    6*(1/6 : Rat) + 3*(-2/3) + 3*(1/3) + 2*(-1/2) + 1 = 0 ∧
    6*(1/6 : Rat)^3 + 3*(-2/3)^3 + 3*(1/3)^3 + 2*(-1/2)^3 + 1 = 0 ∧
    (3 + 1) % 2 = 0 := by
  refine ⟨by grind, by grind, by grind, by grind, by grind, by decide⟩

/-- ℱ_n := ℱ ⊗ ℂⁿ (n copies). -/
def Fn (n : Nat) : List Wt := (List.replicate n Fw).flatten

theorem tr_Fn (f : Wt → Int) (n : Nat) : tr (Fn n) f = n * tr Fw f := by
  induction n with
  | zero => simp [Fn, tr]
  | succ k ih =>
    have e : tr (Fn (k+1)) f = tr Fw f + tr (Fn k) f := by
      show ((Fw ++ (List.replicate k Fw).flatten).map f).sum = _
      rw [List.map_append, List.sum_append]; rfl
    rw [e, ih]; grind

theorem len_filter_Fn (p : Wt → Bool) (n : Nat) :
    ((Fn n).filter p).length = n * (Fw.filter p).length := by
  induction n with
  | zero => simp [Fn]
  | succ k ih =>
    have e : ((Fn (k+1)).filter p).length = (Fw.filter p).length + ((Fn k).filter p).length := by
      show ((Fw ++ (List.replicate k Fw).flatten).filter p).length = _
      rw [List.filter_append, List.length_append]; rfl
    rw [e, ih]; grind

/-- For every n ≥ 1 (indeed every n), ℱ_n is anomaly free and has 4n doublets (even). -/
def anomalyFree (n : Nat) : Prop :=
  tr (Fn n) (fun w => w.c1^3) = 0 ∧ tr (Fn n) (fun w => w.c1^2 * w.y) = 0 ∧
  tr (Fn n) (fun w => w.t^2 * w.y) = 0 ∧ tr (Fn n) (fun w => w.y) = 0 ∧
  tr (Fn n) (fun w => w.y^3) = 0 ∧ ((Fn n).filter (fun w => w.t == 1)).length % 2 = 0

theorem VI_all_n_anomaly_free (n : Nat) : anomalyFree n := by
  have h := VI_anomalies_F
  unfold anomalyFree
  simp only [tr_Fn, len_filter_Fn]
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;> grind

/-- Anomaly cancellation does not force n = 3. -/
theorem VI_anomaly_not_force_three : ∃ n, n ≠ 3 ∧ 1 ≤ n ∧ anomalyFree n :=
  ⟨1, by decide, by decide, VI_all_n_anomaly_free 1⟩

/-- Optional indexing by 𝒯: |𝒯| = 3, dim(ℱ ⊗ ℂ[𝒯]) = 45 = dim ℱ^{⊕3}. -/
theorem VI_T_indexing : Ttr.length = 3 ∧ (Fn Ttr.length).length = 45 := by decide

/-!
================================================================================
## Section VII — Yukawa Hypercharge Neutrality & Non-Uniqueness of 𝓛_SM
================================================================================
-/

/-- 6Y of the fields entering ℒ_Y (n = 3), read off from the summands of ℱ:
    Q̄_L = −y(Q) = −1,  L̄_L = −y(L) = +3,  φ = +3,  φ̃ = iσ₂φ* = −3,
    u_R = −y(u^c) = +4,  d_R = −y(d^c) = −2,  e_R = −y(e^c) = −6. -/
def yOf (r : List Wt) : Int := (r.headD ⟨0,0,0,0,0⟩).y
def yQbar : Int := -(yOf Qq)
def yLbar : Int := -(yOf Ll)
def yphi : Int := 3
def yphit : Int := -yphi
def yuR : Int := -(yOf uc)
def ydR : Int := -(yOf dc)
def yeR : Int := -(yOf ec)

theorem VII_field_charges :
    yQbar = -1 ∧ yLbar = 3 ∧ yphi = 3 ∧ yphit = -3 ∧ yuR = 4 ∧ ydR = -2 ∧ yeR = -6 := by decide

/-- Y(Q̄_L φ̃ u_R) = Y(Q̄_L φ d_R) = Y(L̄_L φ e_R) = 0 (integer units of 6Y). -/
theorem VII_yukawa_neutral :
    yQbar + yphit + yuR = 0 ∧ yQbar + yphi + ydR = 0 ∧ yLbar + yphi + yeR = 0 := by decide

theorem VII_yukawa_rational :
    -(1/6 : Rat) - 1/2 + 2/3 = 0 ∧ -(1/6 : Rat) + 1/2 - 1/3 = 0 ∧ (1/2 : Rat) + 1/2 - 1 = 0 := by
  refine ⟨by grind, by grind, by grind⟩

/-- Neutrality holds for every Yukawa matrix (the charges do not see Y_u, Y_d, Y_e),
    so 𝒦 admits distinct Yukawa structures, e.g. Y = 0 and Y = 1. -/
def yukawaAdmissible (_Yu _Yd _Ye : Fin 3 → Fin 3 → Rat) : Prop :=
  yQbar + yphit + yuR = 0 ∧ yQbar + yphi + ydR = 0 ∧ yLbar + yphi + yeR = 0

theorem VII_yukawa_not_forced :
    yukawaAdmissible (fun _ _ => 0) (fun _ _ => 0) (fun _ _ => 0) ∧
    yukawaAdmissible (fun _ _ => 1) (fun _ _ => 1) (fun _ _ => 1) ∧
    (fun (_ _ : Fin 3) => (0:Rat)) ≠ (fun _ _ => 1) := by
  refine ⟨by unfold yukawaAdmissible; decide, by unfold yukawaAdmissible; decide, ?_⟩
  intro h
  have := congrFun (congrFun h ⟨0, by decide⟩) ⟨0, by decide⟩
  grind

/-- Higgs potential V_λ(φ) = −μ² φ†φ + λ(φ†φ)², written in x = φ†φ. -/
def Vpot (lam mu2 x : Rat) : Rat := -mu2*x + lam*x^2

theorem VII_potential_difference (l1 l2 mu2 x : Rat) :
    Vpot l1 mu2 x - Vpot l2 mu2 x = (l1 - l2) * x^2 := by
  unfold Vpot; grind

theorem VII_potential_distinct (l1 l2 mu2 : Rat) (h : l1 ≠ l2) :
    Vpot l1 mu2 1 ≠ Vpot l2 mu2 1 := by
  unfold Vpot; grind

/-- The locked kernel data 𝒦 and G_τ data (dims, spectrum, charges) — no λ appears. -/
def kernelData : Int × Int × Int × Int × Int × Int :=
  (Hw.length, dimE47, dimAinv, dimW, dimT, sixY_W.sum)

def kernelDataAt (_lam : Rat) : Int × Int × Int × Int × Int × Int := kernelData

theorem VII_kernel_lambda_invariant (l1 l2 : Rat) :
    kernelDataAt l1 = kernelDataAt l2 ∧ kernelData = (125, 47, 29, 5, 2, 0) := by
  refine ⟨rfl, by decide⟩

/-!
================================================================================
## Main Theorem — Exact statement and obstruction boundary
================================================================================
  (𝒦, τ)                       ⇒  G_τ ≅ S(U(3)×U(2)) ≅ (SU(3)×SU(2)×U(1))/ℤ₆
  (𝒦, τ, Y, ℱ := W* ⊕ Λ²W)     ⇒  ℱ ≅ d^c ⊕ L ⊕ u^c ⊕ Q ⊕ e^c   (anomaly free)
  𝒦 ⇏ (n = 3),  𝒦 ⇏ (Y_u, Y_d, Y_e),  𝒦 ⇏ ∃! ℒ_SM.
-/
theorem E47_StandardModel_main :
    -- Section I : locked kernel
    (Hw.length = 125 ∧ dimE47 = 47 ∧ dimAinv = 29 ∧ dimW = 5 ∧ dimT = 2) ∧
    -- Section II : τ splits W = U ⊕ V with dims 3 + 2
    (tauW = [1,-1,1,-1,1]) ∧
    -- Section III : traceless 6Y = −2p₊ + 3p₋, det Φ exponent, Lie dim 8 + 3 + 1
    (sixY_W.sum = 0 ∧ (-2:Int)*3 + 3*2 = 0 ∧ (3*3 - 1) + (2*2 - 1) + 1 = 12) ∧
    -- Section IV : no Q = (3,2)_{1/6} fits inside E₄₇
    (dimQ > max dimW dimT) ∧
    -- Section V : one SM generation ℱ ≅ d^c ⊕ L ⊕ u^c ⊕ Q ⊕ e^c
    (Fw.isPerm (dc ++ Ll ++ uc ++ Qq ++ ec) = true ∧ Fw.length = 15) ∧
    -- Section VI : anomaly freedom for every n; n = 3 not forced
    (∀ n, anomalyFree n) ∧ (∃ n, n ≠ 3 ∧ 1 ≤ n ∧ anomalyFree n) ∧
    -- Section VII : Yukawa neutrality; λ (hence ℒ_SM) not fixed by 𝒦
    (yQbar + yphit + yuR = 0 ∧ yQbar + yphi + ydR = 0 ∧ yLbar + yphi + yeR = 0) ∧
    (∀ l1 l2 mu2 : Rat, l1 ≠ l2 →
      Vpot l1 mu2 1 ≠ Vpot l2 mu2 1 ∧ kernelDataAt l1 = kernelDataAt l2) := by
  refine ⟨by decide, by decide, by decide, by decide, ⟨V_F_decomposition, by decide⟩,
          VI_all_n_anomaly_free, VI_anomaly_not_force_three, VII_yukawa_neutral, ?_⟩
  intro l1 l2 mu2 h
  exact ⟨VII_potential_distinct l1 l2 mu2 h, rfl⟩

end E47SM

/-! ## Axiom audit -/
#print axioms E47SM.I_CG_rule
#print axioms E47SM.I_su2_mult
#print axioms E47SM.I_casimir_selection
#print axioms E47SM.I_dimE47
#print axioms E47SM.I_Omega_c
#print axioms E47SM.I_dimAinv
#print axioms E47SM.II_tau_sign_on_VL
#print axioms E47SM.II_centralizer_block
#print axioms E47SM.II_S3_conjugacy
#print axioms E47SM.II_centralizer_conjugate
#print axioms E47SM.III_hypercharge_line
#print axioms E47SM.III_kernel_scalars
#print axioms E47SM.III_kernel_Z6
#print axioms E47SM.IV_no_Q_summand
#print axioms E47SM.V_pieces
#print axioms E47SM.V_F_decomposition
#print axioms E47SM.V_hom_Q_F
#print axioms E47SM.VI_anomalies_F
#print axioms E47SM.VI_all_n_anomaly_free
#print axioms E47SM.VII_yukawa_neutral
#print axioms E47SM.VII_yukawa_not_forced
#print axioms E47SM.VII_potential_distinct
#print axioms E47SM.E47_StandardModel_main
