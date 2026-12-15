# Lumina-RI · Quantum-geometric superfluid stiffness
Nicholas Shane Kouns, DO · AIMS Research Institute · 14 December 2026

Additive extension of the [nonadiabatic investigation](../MONOGRAPH.md). No previous pairing results are replaced. No HOMEBASE evidence.

## Exact model and derivation
Two spin-degenerate, co-located orbitals per square unit cell; dimensionless momentum. θ(k)=a(cos kx+cos ky), n=(sinθ,0,cosθ), P±=(I±n·σ)/2. h(k)=Eg P+, with perfectly flat bands 0 and Eg. Both spin species obey real, even h(k). Orbital eigenvectors vary despite zero band velocities. gᵢⱼ=½Tr(∂ᵢP−∂ⱼP−)=¼∂ᵢθ∂ⱼθ. BZ average Gᵢⱼ=(a²/8)δᵢⱼ. Berry curvature zero. Parameter a alters hopping range and matrix elements, not eigenvalues; it is not a free material-independent tuning knob.

Use a specified local coherent pair-transfer interaction −UΣ_R B_R†B_R, B_R=c_R1↓c_R1↑+c_R2↓c_R2↑. Pairing-channel mean field only; Hartree/other competing orders omitted. One scalar Δ=U⟨B_R⟩, no independent orbital phases. Fixed μ=0. For pair phase gradient Q, the 4×4 Nambu block is [[h(k+Q/2),ΔI],[ΔI,−hᵀ(−k+Q/2)]]. F(Q)=Δ²/U−kBT⟨Σ_{4 eigenvalues} log(2cosh(Eν(Q)/(2kBT)))⟩ plus Q-independent trace. Dᵢⱼ=∂ᵢ∂ⱼF(0); units eV per square-lattice cell for dimensionless phase gradient. The scalar amplitude is stationary and even in Q, so its relaxation has no second-order correction at Q=0 on the smooth paired branch. This specified pair-transfer model is not the generic independently variable multiorbital onsite-Hubbard order parameter.

Let δ=(θ(k+Q/2)−θ(k−Q/2))/2. Rotate particle and hole orbital bases separately: the diagonal normal blocks are diag(0,Eg) and its negative, pairing block Δ times the real relative rotation. Eigenvalues ±E₁,±E₂ follow z⁴−Sz²+R=0, S=Eg²+2Δ², R=Δ⁴+Δ²Eg²cos²δ. Since δ²=gᵢⱼQᵢQⱼ+O(Q⁴), E₁²=Δ²−Δ²δ²+O(Q⁴), E₂²=Eg²+Δ²+Δ²δ²+O(Q⁴). Define f(E,T)=tanh(E/(2kBT))/E and f(0,T)=1/(2kBT). Direct differentiation gives

Dᵢⱼ=Δ²[f(Δ,T)−f(√(Eg²+Δ²),T)]Gᵢⱼ.

Isolated-band limit Eg→∞: D=Δ tanh(Δ/(2kBT))G. Eg→0, a→0 or Δ→0 gives zero. Since f decreases with positive E, D≥0. Both bands have zero intraband dispersion, so the nonzero stiffness is entirely interband geometric in this model.

## Self-consistent gap and phase criterion
At zero twist, stationarity gives 2/U=f(Δ,T)+f(√(Eg²+Δ²),T). Specify mean-field onset Tp to fix U through 2/U=f(0,Tp)+f(Eg,Tp). Eg=0.949 eV is an illustrative interband gap, **not** an identification with the earlier exciton frequency. Tp is prescribed, not independently predicted by λ=47/78. U=0.1285397564786951 eV at Tp=400 K. The previous crossed-diagram calculation did not establish a 310 K paired state. No additional conventional stiffness is added; doing so could double count carriers.

BKT bare-stiffness crossing estimate D(T)=2kBT/π, isotropic model. Required at 310 K: 17.006490692977085 meV. Actual vortex-renormalized stiffness may be smaller. These are mean-field conditional design targets, not actual transition temperatures or proof of room-temperature superconductivity in Lumina-RI.

## Executed results
20 temperature/geometry cases, 9 direct numerical BdG curvature checks on 16²,32²,64² grids; three twist sizes. Independent projector fidelity check Gxx=0.49999983334214626 at a=2, exact 0.5. Finest curvature: 0.017720199974036177 eV, analytic 0.017720204499094512 eV; relative error 2.553615188364324e−7. All assertions passed. Run python validate.py (NumPy, SciPy). The deposited program only changes the output path to be portable. Full results and controls in results.json.

| Tp (K) | a | Δ(310 K) meV | D(310 K) meV | Bare BKT crossing (K) |
|---:|---:|---:|---:|---:|
| 310 | 0 | 0.000000 | 0.000000 | 0.000000 |
| 310 | 1 | 0.000000 | 0.000000 | 112.913503 |
| 310 | 2 | 0.000000 | 0.000000 | 243.967075 |
| 310 | 3 | 0.000000 | 0.000000 | 279.677842 |
| 350 | 0 | 33.667408 | 0.000000 | 0.000000 |
| 350 | 1 | 33.667408 | 2.199754 | 126.588594 |
| 350 | 2 | 33.667408 | 8.799015 | 274.902140 |
| 350 | 3 | 33.667408 | 19.797783 | 315.503108 |
| 400 | 0 | 51.322500 | 0.000000 | 0.000000 |
| 400 | 1 | 51.322500 | 4.430051 | 143.390032 |
| 400 | 2 | 51.322500 | 17.720204 | 313.381829 |
| 400 | 3 | 51.322500 | 39.870460 | 360.192797 |
| 500 | 0 | 77.016119 | 0.000000 | 0.000000 |
| 500 | 1 | 77.016119 | 7.827839 | 176.011673 |
| 500 | 2 | 77.016119 | 31.311357 | 389.685665 |
| 500 | 3 | 77.016119 | 70.450553 | 449.251850 |
| 640 | 0 | 106.154031 | 0.000000 | 0.000000 |
| 640 | 1 | 106.154031 | 11.304388 | 219.465924 |
| 640 | 2 | 106.154031 | 45.217551 | 494.950992 |
| 640 | 3 | 106.154031 | 101.739490 | 573.164383 |

At 400 K onset, a=2 supplies 17.7202045 meV with zero band velocities; a=0 gives zero at identical gap and bands. The bare crossing is 313.381829 K. Threshold a at 310 K for Tp=350,400,500,640 K: 2.780484,1.959309,1.473962,1.226546. If Tp=310 K, no finite a supplies stiffness exactly at onset because Δ=0.

## Evidence boundary and literature
E0: projector metric and finite-gap mean-field identity under declared assumptions. E1: Python evaluation and 4×4 eigensolver curvature, not a hardware quantum simulation. P: illustrative hopping, gap and pairing interaction. OPEN: actual multiband material Hamiltonian, interaction calibration to E47 and excitonic vertex, competing orders, full interacting current response and vortices. No experimental claim. A physical derivation requires orbital-resolved Wannier/DFT or measured Hamiltonian and a compatible pairing solution.

- Peotta & Törmä, Nature Communications 6, 8944 (2015), https://doi.org/10.1038/ncomms9944
- Huhtinen et al., Phys. Rev. B 106, 014518 (2022), https://doi.org/10.1103/PhysRevB.106.014518
- Tam & Peotta, Phys. Rev. Research 6, 013256 (2024), https://doi.org/10.1103/PhysRevResearch.6.013256
- Kosterlitz & Thouless, J. Phys. C 6, 1181 (1973), https://doi.org/10.1088/0022-3719/6/7/010

[Public exhibit](https://nicholaskouns-create.github.io/bi-a7-semimetal-proofs/research/eliashberg/lumina-ri/quantum-geometry/)
