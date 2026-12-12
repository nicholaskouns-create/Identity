# Distributed spectral recovery and information limits

## Source inventory and reproduction (2026-12-11)

Original uploads preserved as source evidence, not silently corrected:
- N-VQE validator SHA-256 8c739e5464684297ae89fbb1a43d167f56a6a60c5c02051268e6a536da23a4ff: unmodified Python run 32/32 PASS. C multiplicities 1,9,25,28,27,22,13; rank 47; gap K=108; gap K²=11664; ε*=1/99144; ρ*=15/17. Perturbation amplitudes 1,10,50 retained rank 47 with tilts .005594942753076381,.0557086104814076,.27615493294221544.
- Original log SHA-256 04e6f9ddebec8d8c619cd10ea8806e6f2fa502dacbfc54af37ec2637d1ba1f0e reports E47/E5 residuals 6.5880633260832e-13 and 6.946414348219146e-13; historical supplied output, not rerun from that log.
- Quantum Zeno Effect in Action SHA-256 c244e2d4f460729dda77b51f2b91a3a59021fe704a33696d7d8cd09d75651a63; Practical Fault-Tolerant Quantum Computing Through Circuit Compression SHA-256 b327acbf69e2bb1d3c7a78f6d23eb9084c0a314fc09dda0f6cbd04ae9787cc2a. Proposed dissipative recovery, sparse eigenframe and noise sweeps. Corrected channel below; reported CX reductions and noisy hardware-like fidelity values not independently verified.
- Both uploaded GRID-GLOBAL-1 snapshots SHA-256 d39143f771439e6be7c23863b5e46116170a75a9ceeeaa6d8d89ebd9b856634f: 195 distinct state IDs, zero annual/dynamic/environment records populated; duplicate bytes. Attached receipts: CAISO 74 scored observations, six of seven RELAY regions reported, Texas raster only. Existing national-snapshot.json blob f3893f8c2c6596400a2a40a98c47601e4a57fc52 at 46764c9 has 194/195 annual coverage; not replaced by uploaded skeleton.

## Unicode first principles — compositional leakage envelope

∀i, Pᵢ=Pᵢ†=Pᵢ², Qᵢ=I−Pᵢ.
ℓᵢ,ₙ=Tr(Qᵢρₙ), 0≤ℓᵢ,ₙ≤1.
ℓᵢ,ₙ₊₁≤qᵢℓᵢ,ₙ+ηᵢ, 0≤qᵢ<1, ηᵢ≥0.
⇒ bᵢ,ₙ=qᵢⁿℓᵢ,₀+ηᵢ(1−qᵢⁿ)/(1−qᵢ)≥ℓᵢ,ₙ.
For commuting Pᵢ acting on distinct tensor factors,
I−∏ᵢPᵢ≤∑ᵢQᵢ (joint eigenvalues are binary).
⇒ Tr(ρₙ∏ᵢPᵢ)≥max(0,1−∑ᵢbᵢ,ₙ).
No independence required. With exact marginals, occupancy≤1−maxᵢℓᵢ,ₙ; if independent, occupancy=∏ᵢ(1−ℓᵢ,ₙ). An upper bound on leakage alone does not give that upper occupancy bound.
∎

This is a local-observation composition theorem, not a physical assertion about all City agents. The synthetic rational recurrence uses q=15/17 by choice, not an experimentally measured quantum probability rate. On one host four worker processes completed twenty tasks, 72 exact checks per task, 1440 total. Joint lower bound .821265637187283; independent equality example .8354514564943334. See distributed_recovery.py.

## Corrected dissipative channel and compression

For V₂⊗³ the spin multiplicities are 1,3,5,4,3,2,1, hence E47=5V₂⊕2V₅, no arbitrary subtraction. Extend P to 128 dimensions by zero on the 3 padding states. Q rank=81.
J=∑ⱼ|0_L⟩⟨eⱼ| ⇒ rank J=1 ⇒ J†J≠Q.
For a∈(0,1), K₀=P+√a Q, Kⱼ=√(1−a)|0_L⟩⟨eⱼ| for the 81 complement basis vectors.
∑ⱼ Kⱼ†Kⱼ+K₀†K₀=P+aQ+(1−a)Q=I.
ℰ(ρ)=∑KρK† ⇒ Tr(Qℰ(ρ))=a Tr(Qρ).
82 independent Kraus operators ⇒ Choi rank 82 ⇒ environment dim≥82 (7 qubits for one-shot pure-environment dilation). A one-qubit environment cannot implement this particular full reset map in one shot. Sequential resets or a different recovery channel are possible. Arbitrary leakage recovery is not arbitrary logical quantum error correction: pumping into a fixed logical state discards the error-shell information. The compressed basis W†OW preserves algebra and spectrum; total gate savings require actual synthesis including basis changes, ancilla and reset costs.
Python numerical witness: rank-one Gram error 80; dark complement vector Jv=0; repaired completeness residual 0; leakage .587398877577934 → .11747977551558678 with a=.2. No hardware claim.

## Information limits and multiradix correction

GHZ=(|000⟩+|111⟩)/√2 and its fully dephased mixture have identical single-site marginals and identical computational-basis probabilities but different global purity (1 vs 1/2). Scalar marginals do not determine entanglement; joint observables or sufficient tomographic information are required. No-signalling and no-cloning remain applicable. Exact recovery of inaccessible coordinates cannot follow from insufficient scalar packets. Missing national telemetry cannot be inferred as measured data, nor do CAISO skill, annual World Bank indicators or Texas raster data establish national operational reliability. Distributed computation does not decide arbitrary undecidable problems.

The uploaded multiradix validator checks selected integers, not every integer. Its '+' sign conflicts with digit 62 in bases 63/64: encoding 62 as '+' raises on decoding; '+0' decodes to 0 instead of 3906 or 3968. Use a negative-only sign convention or explicit sign field with unchanged digit alphabet; do not claim universal round-trip from 32 checks.

Existing graph, Grid and proof engines remain independent. This extension supplies an optional scalar certificate and corrected channel model; no live agent weights, privileges, source national datasets or evidence classifications changed.
