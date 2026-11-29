# Manton–Ruback identity Skyrmion on S³ — executable evidence

**Research page:** https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/skyrmion-s3/

Reference: N. S. Manton and P. J. Ruback, *Skyrmions in Flat Space and Curved Space*, Physics Letters B 181 (1986) 137–140, DOI 10.1016/0370-2693(86)91271-2.

## First-principles result

For U:S³_L→SU(2)≅S³_1 and B=+1, the dimensionless Skyrme energy is E_id=6π²(L+1/L). The Bogomolny sum-of-squares decomposition yields E−12π²B=∫Σ_i(λ_i−λ_jλ_k)²dV. At L=1 the identity map is isometric and attains 12π² exactly. Within the stereographic conformal family f_a(μ)=2arctan(e^a tan(μ/2)), the normalized energy is E/(12π²)=L/(1+cosh a)+cosh a/(2L). Its conformal second derivative at a=0 equals (2−L²)/(4L), giving the conformal threshold √2. For L>√2 the optimized conformal energy is √2−1/(2L), a variational upper bound, not the unrestricted minimum.

The logarithmic geometric scale u=ln L has normalized excess cosh(u)−1. A *constructed gradient relaxation* du/dτ=−sinh(u) solves tanh(u(τ)/2)=exp(−τ)tanh(u₀/2). It changes the source radius and is **not** the Skyrme field equations of motion.

## Reproduce

```sh
python -m pip install numpy scipy sympy
python validate_manton_ruback.py
```

The original execution verified 11 symbolic identities, 24 independent numerical quadratures (max error 8.88e−16), and 8 conformal minimizations. The corresponding four-qubit quantum simulation used a 16-state periodic logarithmic-radius lattice, κ=0.015, t=2, 160 Strang steps; statevector discrepancy 5.244e−7, probability L¹ discrepancy 7.899e−8, norm drift 3.708e−14. The independent 4-qubit QFT gate matrix residual was 2.22e−15, and the Strang-step matrix residual was 8.90e−16.

The OpenQASM 3 circuit implements the same unitary Trotter step from |0000⟩. The Python wavepacket benchmark uses a separately prepared displaced Gaussian state, so **the QASM is not a gate-for-gate reproduction of that initial state**. No quantum hardware execution or full Skyrme quantum-field simulation is claimed.

The computed SVG geometry files are generated from the analytic energies and the measured Python statevector probabilities. They are scientific plots, not conceptual artwork.

## Files

- `validate_manton_ruback.py` — independent, executable symbolic and numerical validation.
- `manton_ruback_validation.json` — full precision and scope evidence.
- `manton_ruback_4qubit.qasm` — four-qubit OpenQASM 3 quantum dynamics circuit.
- `quantum_circuit_checks.json` — gate-matrix residuals.
- `validate_quantum_circuit.py` — independently parses the published OpenQASM gate sequence and checks its matrices and 160-step statevector evolution.
- `manton_ruback_energy.svg` — computed identity and conformal energy.
- `quantum_statevector.svg` — computed initial and exact-final quantum probabilities.
