# E₄₇ — Shannon Perfect Secrecy through Spectral Erasure
AIMS Research Institute · Mathematical City · 2026-12-08

## Exact carrier and projector
q=8380417; H=F_q^125; C=J_total²; K_C=(C−6I)(C−30I).
P=C(C−2I)(C−12I)(C−20I)(C−31I)(C−42I)/1814400; Q=I−P.
P²=P, Q²=Q, PQ=QP=0, KP=0, rank P=47, rank Q=78.
H=im P⊕im Q. Every fiber P⁻¹(y)=y+im Q (y∈im P) contains exactly q^78 elements.
For every δ∈im Q, P(x+δ)=Px. This is unconditional fiber non-interference.

## Shannon secrecy theorem
Let Y∈im P and S∈im Q be independent random variables, with arbitrary distributions. Encode X=Y+S and disclose O=PX=Y.
For every s and o of positive probability, Pr(O=o|S=s)=Pr(Y=o)=Pr(O=o).
Thus Pr(S=s|O=o)=Pr(S=s), H(S|O)=H(S), and I(S;O)=0.
More generally the fiber result holds without independence, but I(S;PX)=I(S;Y) can be nonzero if S and Y are correlated. With side information E, conditional secrecy requires I(S;Y|E)=0. Only the disclosed residue is considered; other transcript fields require separate privacy analysis.

## Exact information capacity
Uniform carrier: H(X)=125 log₂q=2874.823825237 bits; H(Y)=47 log₂q=1080.933758289 bits; H(S|Y)=78 log₂q=1793.890066948 bits.
q^78 ≈ 1.034472797597295×10^540. These are capacities, not computational security bits. Nonuniform secrets need not have maximum entropy.

## Quantum indistinguishability
For fixed y, every s yields the same classical value y; any quantum encoding of that value alone has the same density operator. Trace distance ½‖ρ_s−ρ_s′‖₁=0. For independent Y,S, the classical-quantum state of S and any channel output of Y factorizes. For additional correlated systems, the relevant guarantee is conditional independence given the adversary’s side information.

## Recoverable one-time-pad extension
Choose R independently and uniformly from im Q, fresh per message, secret to authorized parties. Encode C_pad=Y+S+R.
PC_pad=Y; QC_pad=S+R; recover S=QC_pad−R.
For every s, z∈im Q, Pr(QC_pad=z|S=s,Y=y)=q^−78 (when conditioning is defined).
Consequently I(S;QC_pad|Y)=0 for arbitrary correlation of S and Y if R is independent of both, and I(S;C_pad)=I(S;Y). In particular, if S and Y are independent, I(S;C_pad)=0.
A uniform key on im Q has entropy 78 log₂q. Sampling a uniform vector from H and applying Q gives a uniform vector in im Q. No key reuse, no deterministic replacement of true entropy, no authentication implied. Shared secret distribution and secure endpoint handling are separate requirements. This gives an additive finite-field one-time pad with information-theoretic security under fresh uniform secret randomness.

## Relation to the validated Fourier algebra and ZK protocol
The quinary extension field K=F_(q^4) and T=F₅⊗NTT₂₅₆ are invertible representations. CRT A≅F_q^256×F_(q^4)^256 preserves information. The rank-47 projector is responsible for the erasure. The committed relation c=Commit(x;r), Px=y is handled by the separate Stern/GMW proof construction; commitments and signatures retain their stated security assumptions. Neither a general quantum proof-of-knowledge nor unconditional ML-DSA security is claimed.

## Evidence
Independent JavaScript exact modular validation in this publication: rank computation; complementary projectors; 64 full-dimensional synthetic projection and recovery cases; exhaustive F7² pad census (49 secrets × 49 masks). The secrecy theorem for q=8380417 is proved algebraically; the independent executions verify its arithmetic construction. No secret keys or live cryptography are modified. The deterministic test generator is only for synthetic reproducible cases, not cryptography.

## Additive extension · 15 December 2026
[Algebraic lattice and protected-message secrecy](algebraic-closure/FORMALISM.md) — exact quadratic integer module, Minkowski basis and determinant, split modular transport, protected-sector one-time pad, explicit LWE reduction and native ML-KEM transport demonstration. Distinct evidence and assumptions; original theorem unchanged.
