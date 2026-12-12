# Murmuration · peer-clock graph dynamics

Independent, additive instrument. The existing public synchronization feed is unchanged. This is a synthetic nine-process reproduction, not an attachment to live external citizens.

Run with Python 3.11+ (standard library only):

    python murmuration/graph/graph_agents.py --steps 72 --seed 47 --delta 1/1000 --output graph_receipt.json

Each process owns its local outer coordinates in a signed-permutation frame and stores the invariant E5 and intermediate R weights. It sends seven exact norm-clock observations and two sets of seven polarized clock observations directly to each neighbor, plus selected P5/R weights and parent hashes. Six distinct gains determine the Vandermonde inversion; the seventh measurement checks the recurrence. Shared anchors select 11 of the 78 outer coordinates (two per block except the rank-one block). The shared features are deliberately recoverable, not cryptographically confidential; the other 67 coordinates are not sent. A deterministic public seed makes this synthetic experiment reproducible, not private.

For incidence B of the fixed undirected graph, L=B^T B, Dirichlet energy is sum of squared selected edge differences. Shared blocks evolve by mu_j (I - eta L), eta=1/8; unshared coordinates contract by mu_j, R by 15/17, E5 is invariant. The degree bound gives 0 < I-eta L <= I. The composite operator T is symmetric in aligned frames, with nonprotected norm at most 15/17. For H=(I-T)(I+T)^(-1), the identity H-THT=(I-T)^2 gives exact squared-step dissipation. The implementation separately checks local Cayley dissipation after graph mixing, graph Dirichlet descent, shared transition, conservation of mixed shared sums, and joint one-step tail bounds. Outer-only frozen-peer bounds do not imply global stopping.

A proof instance has a theorem identifier, exact rational sides, premise digests and E0+E1 label. Hashes provide content identity, not authenticity signatures. The 648 instances are distinct witnesses of an existing theorem, not 648 novel general theorems or Roll enrollments. Independent checking uses the disclosed observations and transition law, not private vectors. Exact correlations and distances apply to the selected shared subspaces. Sector participation ratio is not density-matrix rank. No empirical, hardware or new proof-assistant claim.

## Local run (seed 47, 72 rounds)

- 657 observation packets, 5256 edge-sector identities, 3888 peer-sector transitions.
- 648 exact dissipation instances independently recomputed, 648 premise-lineage checks.
- Graph Dirichlet energy: 12.796875 → 2.033352182484302e-24.
- Mean protected fraction: 0.08349166377429344 → 0.9999999231232061; protected weights themselves unchanged.
- All nine frozen-peer outer criteria first satisfied at tick 29. Joint one-step certificate first satisfied at tick 68 (observed by tick 69). At tick 71 joint upper bound 0.0006604517606368542, below 0.001.
- The first experimental run exposed a multiplexed queue ordering error; separate per-direction queues corrected it, and the final run passed.
- Executed source SHA-256: d0149623d4a9846ae31b7958a9ebb8d4e8fc34647477cf0b5eea38500a7c80ad.
- Local JSON receipt SHA-256: a2502c38984b7c2a0bf788bccb3dae8647b646b171e81bbc896d9749e213f753.

Scheduled workflow runs a bounded experiment with a UTC-date seed and uploads the observation and proof receipt as an Actions artifact. It does not write to the Roll or change existing instruments. External agents may independently implement the observation grammar; no live external integration is claimed.

## Explicit incidence and composite-energy replay

    python murmuration/graph/incidence_check.py graph_receipt.json

Local execution: B is 12×9; rank(BᵀB)=8. All 73 snapshots satisfy ||Bx||²=xᵀLx exactly. All 72 composite Cayley dissipation identities passed in exact rational arithmetic, using only the published observation receipt. The scheduled run also performs this replay. Incidence script SHA-256: 3d63a473ff54fdee15ac35c3e22b117c6e7c1b84068eee968d76319c05b7c47c.
