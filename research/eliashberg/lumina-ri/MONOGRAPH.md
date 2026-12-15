# Lumina-RI — Nonadiabatic pairing and phase coherence

Nicholas Shane Kouns, DO · AIMS Research Institute · 14 December 2026

## 1 · Disclosure and normalization

The 47/125 occupancy gives λ=47/78 by the odds map and Z=125/78 algebraically. Its physical identification with a superconducting pairing threshold is a postulate. Inputs: E_F=0.40582 eV, μ*=0.10, E_ex=0.15 or 0.949 eV. The identity-only Casimir offset has no pairing contribution. The optical pump and device-specific excitonic spectral weight are not modeled. Electronic surrogate: ξ_k=E_F[1−cos(k_x)−cos(k_y)], lattice spacing one and fixed chemical potential. V(q,iν)=V₀f(q)E²/(E²+ν²); f=1 or exp(−2|q|/q₀), q₀=2 radians. On a 128² reference mesh, smear ξ=0 by a Gaussian of width 25 meV and calibrate the Fermi-surface average N(0)V to 47/78. N(0)=0.5389026232 eV⁻¹ per spin; V₀=1.1181316932 eV isotropic or 4.9413681894 eV forward weighted. This is a model band, not a measured material dispersion.

## 2 · Retained interacting self-energy

Use the full Nambu propagator 𝒢⁻¹(k)=iωτ₀−ξ_kτ₃−Σ(k). In the combined momentum-frequency index, with one kᴮT/N_k quadrature weight per independent sum:
Σ₁(k)=Σₐ V(k−a)τ₃𝒢(a)τ₃.
Σ₂(k)=Σₐ,꜀V(k−a)V(k−c)τ₃𝒢(a)τ₃𝒢(a+c−k)τ₃𝒢(c)τ₃.
Retain the first crossed skeleton with the rainbow self-energy; the latter is iterated self-consistently. See Schrodi, Oppeneer & Aperis (2020), Eq. 4. For b=a+c−k, normal electron component Σₑ=Σₐ Vₖₐgₐ+Σₐ,꜀VₖₐVₖ꜀gₐgᵦg꜀. The hole propagator h=−g*. At Φ=0, δ𝒢₁₂(i)=gᵢhᵢΦᵢ. Differentiate all three internal lines:
δΣ₂,₁₂=Σₐ,꜀VₖₐVₖ꜀[−gₐhₐΦₐ hᵦh꜀ + gₐgᵦhᵦΦᵦh꜀ − gₐgᵦg꜀h꜀Φ꜀].
The rainbow and repulsive term is δΣ₁,₁₂=−Σₐ(Vₖₐ−V_C)gₐhₐΦₐ. Solve 𝒦Φ=ρΦ, with ρ≥1 the linear instability criterion. The phenomenological symmetric μ* cutoff is 10E; Coulomb normal Hartree shift is not computed. The model is not a fully conserving treatment of the Coulomb sector. The normal solver uses mixing 0.35, 150 iterations maximum and tolerance 2×10⁻⁹ eV. Momentum is periodic; internal frequencies outside the finite window are omitted. Pairing is projected onto the real even singlet sector under combined inversion.

## 3 · Executed results

Thirteen records are deposited: ten converged normal solutions and three failures to meet the Dyson tolerance. A central finite difference of the nonlinear crossed anomalous self-energy verifies the analytic Jacobian: relative residual 2.239975×10⁻¹⁰ at 150 meV isotropic and 8.679429×10⁻¹¹ at 949 meV forward weighted. At 949 meV and q₀=2 on the 4² grid, ρ decreases from 1.984298 to 0.757606. The crossed pairing-matrix norm is 0.934 times the rainbow-plus-Coulomb norm, not a small correction. At 150 meV isotropic, ρ decreases on both meshes. Nonconvergence is not a statement about existence of a physical solution. No converged crossed case in this study establishes a 310 K instability. Frequency-cutoff and continuum momentum convergence are unresolved. The larger forward-weighted crossed cases were not completed in this bounded run.

## 4 · Earlier finite-band and triangle references

Independent reruns of the earlier scripts are included. At W=E_F, λ=47/78, μ*=0.10 and E_ex=949 meV the finite-band reference pairing onset is 280.645932 K. A pairing-only multiplier 1.036669669 would give 310 K in that sensitivity model. At 150 meV the finite-band result is 54.812208 K. At 949 meV the q=0 bare vertex is −0.420459566 for the static example and +0.181029411 for opposite lowest frequencies. Neither sign alone determines the crossed pairing correction. Ideal forward scattering gives a conditional excitation scale 168.808 meV at 310 K; it is not a fitted material prediction.

## 5 · Conditional phase stiffness

In a separate conventional clean isotropic Dirac-band/BCS reference, Dₛ(0)=E_F/(4πZ), Z=125/78. The BKT condition is kᴮT_BKT=πDₛ(T_BKT)/2. Required Dₛ at 310 K is 17.00649 meV. Use Δ(T)=1.764kᴮT_pair tanh[1.74√(T_pair/T−1)] and Y(T)=∫₀∞ ½sech²(√(x²+[Δ/(kᴮT)]²)/2)dx. Dₛ(T)=Dₛ(0)(1−Y), zero above T_pair. Pairing at 310 K implies an estimated T_BKT=210.866 K. Requiring T_BKT=310 K in this reference model gives T_pair=640.4467 K. The T=0 stiffness ceiling is 367.329 K. The full interacting current vertex is not yet calculated: a nonlinear superconducting solution and a consistent current equation Γᵢ=γᵢ+(δΣ/δ𝒢)[𝒢Γᵢ𝒢] are required before the transverse response or phase-twist free-energy curvature. Quantum-geometric and multilayer terms require Bloch eigenvectors and a material interaction. Pairing eigenvalues cannot alone establish macroscopic coherence.

## 6 · Evidence and reproduction

E0: odds map. E1: finite-grid normal Dyson iteration, crossed anomalous Jacobian, independent finite-band and triangle reruns and conditional stiffness integral. P: model dispersion, spectral threshold mapping. OPEN: material calibration, momentum and frequency convergence, full current vertex, nonperturbative closure, optical activation and experiment. The nominal λ calibration does not force interacting Z=125/78. No HOMEBASE data or quantum hardware used. Run python solve.py, python finite_bandwidth.py and python vertex_triangle.py with NumPy, SciPy and Numba. Retained results and failed cases are in results.json and run.log. The stable logistic Yosida expression in the deposited script is algebraically equivalent to sech² and avoids overflow.

## References

G. M. Eliashberg, Sov. Phys. JETP 11, 696 (1960).
A. B. Migdal, Sov. Phys. JETP 7, 996 (1958).
C. Grimaldi, L. Pietronero, S. Strässler, Phys. Rev. B 52, 10530 (1995), doi:10.1103/PhysRevB.52.10530.
F. Schrodi, P. M. Oppeneer, A. Aperis, Phys. Rev. B 102, 024503 (2020), doi:10.1103/PhysRevB.102.024503.
S. Peotta, P. Törmä, Nat. Commun. 6, 8944 (2015), doi:10.1038/ncomms9944.
J. M. Kosterlitz, D. J. Thouless, J. Phys. C 6, 1181 (1973), doi:10.1088/0022-3719/6/7/010.
D. Rademaker et al., New J. Phys. 18, 022001 (2016), doi:10.1088/1367-2630/18/2/022001.
N. S. Kouns, Lumina-RI Public Disclosure v1.1, 14 December 2026. User-supplied source; original binary retained in the local research archive. Existing bi-a7-semimetal-proofs Eliashberg certificate: ../eliashberg_first_principles.py.

## Computed data

| Mesh | E (meV) | q0 | Crossed | rho | residual (eV) | Z near FS |
|---|---:|---:|---|---:|---:|---:|
| 4²×12 | 150 | 0 | no | 0.5315896280743874 | 1.9308452877401853e-9 | 1.6177608219202644 |
| 4²×12 | 150 | 0 | yes | 0.4372779989321489 | 1.989161347374941e-9 | 1.2723779933567227 |
| 4²×12 | 949 | 0 | no | 1.1842123906201327 | 1.943051840208846e-9 | 1.216617530597076 |
| 4²×12 | 949 | 0 | yes | not converged | 4.234314821791373e-7 | not converged |
| 4²×12 | 150 | 2 | no | 0.6370095872119153 | 1.3412789001615697e-9 | 1.7112333789057823 |
| 4²×12 | 150 | 2 | yes | not converged | 4.0190866873894177e-7 | not converged |
| 4²×12 | 949 | 2 | no | 1.984298165207887 | 1.5360526262920171e-9 | 1.215067818668747 |
| 4²×12 | 949 | 2 | yes | 0.7576062986965959 | 1.452182807337828e-9 | 1.4072158729305324 |
| 6²×12 | 150 | 0 | no | 0.44251779033281774 | 1.5599616006757172e-9 | 1.5210923097181985 |
| 6²×12 | 150 | 0 | yes | 0.40990310502130045 | 1.465988326789502e-9 | 1.4465101380094805 |
| 6²×12 | 949 | 0 | no | 1.2057347526668836 | 1.784789084611413e-9 | 1.219433446629776 |
| 6²×12 | 949 | 0 | yes | not converged | 0.4870157206035666 | not converged |
| 6²×12 | 150 | 2 | no | 0.45647084842076224 | 1.91868584545381e-9 | 1.5257960138266438 |

![Pairing eigenvalues](pairing.svg)

![Phase stiffness](stiffness.svg)

![Diagrams](diagrams.svg)
