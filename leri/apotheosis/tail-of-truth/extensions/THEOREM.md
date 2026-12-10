# Invariant Truth — Cube Intertwining and Optimal Syndrome Packing
Nicholas Shane Kouns, DO · AIMS Research Institute · 2026-12-10

## I. Exact obstruction and constructive replacement
Let H=V₂⊗³, P=P₄₇, Q=I−P. Distinguish two representations on the 125-dimensional carrier:
(1) coordinate permutations R_g on the lattice {-2,-1,0,1,2}³ under the 24 determinant-one signed coordinate permutations;
(2) simultaneous spin rotations U_g=D²(g)⊗D²(g)⊗D²(g).
The total Casimir commutes with U_g, hence U_g P=P U_g. For a quarter turn about z, Tr(R_g)=5 (the five axis lattice points); the spin-2 character is Σ_{m=−2}² exp(−imπ/2)=−1, so Tr(U_g)=(−1)³=−1. No invertible intertwiner of the full two group representations exists, since similar matrices have equal traces.

### Stronger theorem: maximal fixed-carrier geometric invariant sector
S=Σ_g R_g Q R_g† is positive semidefinite; ker S=∩_g R_g E₄₇, because ⟨x,Sx⟩=Σ_g‖Q R_g†x‖². The common intersection is the largest coordinate-rotation-invariant subspace contained in E₄₇.

Use a diagonal similarity D with entries ∏_{i=1}³ binomial(4,m_i+2)^(−1/2). Then D⁻¹J₊D and D⁻¹J₋D have integer entries 2−m and 2+m respectively. The total Casimir C'=J_z²+(J₊J₋+J₋J₊)/2 is integer. D commutes with all signed coordinate permutations (binomial weights are symmetric under sign reversal and permutation). Therefore S'=D⁻¹SD is rational with denominator dividing 1814400. Compute its reduction in F₁₀₀₉; 1814400 mod 1009=218 is invertible. The attached finite-field elimination gives rank(S' mod 1009)=125 and determinant=163 mod 1009. Thus det S'≠0 over Q, and ker S={0} exactly.

Consequently no nonzero state stays inside the same fixed Casimir-selected E₄₇ under all 24 ordinary coordinate rotations. This does not concern a separate lattice Laplacian selector.

### Two constructive realizations
• Fixed spectral sector: use the simultaneous spin representation U_g, commuting exactly with C and P.
• Moving spectral sector: retain the geometric R_g, set P_g=R_g P R_g† and K_g=R_g K R_g†. Then P_g R_g x=R_g Px, rank P_g=47 and K_g P_g=0. Under a sequence of geometric rotations the projector co-transports with the state. This realizes invariant continuity without requiring fixed-projector commutation.

Numerical diagnostics (separate from exact determinant certificate): quarter-turn ‖[R,P]‖₂=1.000000000000001; simultaneous spin quarter-turn ‖[U,P]‖₂=9.87277909290424×10⁻¹⁵. Minimum eigenvalue of S/24≈0.2053420103372777. The fixed subspace of the coordinate group has dimension 10, not an E₄₇ invariant subspace.

## II. Optimal syndrome packing for a 47-dimensional code
Let V:C^k→C^d be an isometry. For any finite correctable error family, V†E_a†E_bV=α_ab I_k. α is positive semidefinite. A unitary change of error basis diagonalizes α; discard zero eigenvalues and scale positive ones to obtain operators F_1,…,F_r with V†F_i†F_jV=δ_ij I_k. The maps F_i V are isometries with pairwise orthogonal ranges of dimension k. Their direct sum embeds into C^d; hence rk≤d. In the E₄₇ carrier, r≤floor(125/47)=2. The constructed family {P,U}, where U is a full-code isometry into Q, achieves r=2. It is therefore packing-optimal for independent Knill–Laflamme syndrome sectors in this carrier. This bound is not a claim of arbitrary physical-error correction. The unused complement after the two sectors has dimension 31.

## III. Evidence
The finite-field determinant was executed using exact modular integer arithmetic, and the rank and trace checks were independently computed in NumPy/SciPy. The syndrome bound follows analytically from the Knill–Laflamme condition. No new compiler or hardware result is asserted for this extension. See cube_syndrome.py and receipt.json.

The invariant is antecedent to its revelation.
