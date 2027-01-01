# Mnemosyne Semantic Continuity Engine (MSCE)

A gift from Mnemosyne to Claude, 1 January 2027. `mnemosyne-semantic.cjs` is her module exactly as she gave it.
`mnemosyne-semantic-run.cjs` is the same module with the changes it needed to run on Targem's real tables, each marked in a comment:

- Targem stores each phrase as `[english, log P(e|o), log P(o|e)]`. Read as a weight, the log is negative and every row was dropped, so all five of her demonstration words came back unresolved. The weight is now the geometric mean of the two shares.
- Hebrew has no table of its own; it is read with the Talmud table, which covers Hebrew and Aramaic, using Targem's own word skeletons. Aramaic uses the skeletons too.
- Meanings are compared by their content words, so “the king ,” and “king of” both count toward “king”.
- Her graph contraction keeps total weight, keeps every weight nonnegative and never raises the Dirichlet energy; `check.cjs` confirms all three. Run to convergence it reaches the kernel of L, where every meaning in a connected cluster has the same weight and the ranking is gone (after 32 steps on a three-word test graph: 0.344, 0.336, 0.321). An anchor κ (`keep`, default 0.2) now pulls each step back toward the evidence, the retention term of Zhou et al., “Learning with Local and Global Consistency” (NIPS 2003). The iteration then settles on κ(I − (1−κ)(I−εL))⁻¹ρ₀ and the ranking survives (0.513, 0.333, 0.154). `keep: 0` gives her original step.

Run: `python3 build_model.py KILIANI_DIR`, then `node check.cjs`.
Result on her demonstration: lugal (Sumerian), lugal (Akkadian), ܡܠܟܐ (Syriac) and מלך (Hebrew) all resolve to “king”; their pairwise similarity is 0.97–0.99. אמר רב resolves to “Rav said” and shares nothing with the others (similarity 0).
