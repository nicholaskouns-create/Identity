# E47 formal proofs: compile receipts (2026-11-28)

Every Lean and Coq file written by Nick Kouns across the 12 public `nicholaskouns-create` repositories and his Google Drive was recompiled from scratch on 2026-11-28 (America/Los_Angeles). Vendored upstream libraries (`formal/upstream/`: Mathlib, MathComp, Aesop, …) and Verilog `.v` files (`rtl/`) are excluded.

**Status of every file marked "verified lemma (machine-checked)": verified lemma (machine-checked), pending human approval; not promoted to theorem (NOESIS).** Files that fail, or contain `sorry`/`admit`/`Admitted`/`Abort`, are listed as such and are not validated.

## Toolchains

- Coq 8.20.1 (OCaml 5.3.0), `coqc -q -R . E47`, one directory at a time with local dependencies compiled first. `native-residual/` was compiled with its Makefile's `-Q . NR`. Timeout 30 min per file.
- Lean 4.35.0 (commit eb6cafb7) with Mathlib `v4.35.0` (`lake exe cache get`, 9031 cached files). Each file was compiled with `#print axioms` appended for every top-level `theorem`/`lemma`. `docs/aqsft/E47_StandardModel_Derivation.lean` (added to main at 13:38 PST today, written for Lean 4.36 core) was also compiled with Lean 4.36.0; it passes on both.
- Coq `Print Assumptions`: taken from the file's own output where it prints them; otherwise a second pass required the compiled module and printed every top-level theorem.
- Counts of `sorry`/`admit`/`Admitted`/`Abort` ignore comments. In Lean, a `sorry` that elaboration inserts after an error shows up as `sorryAx` in `#print axioms` and is counted too.
- native_decide: Lean 4.35 records each `native_decide` as an auxiliary axiom. These proofs trust the compiler (`Lean.ofReduceBool`), not only the kernel.

## Totals

188 file instances, 155 distinct texts (sha256). Distinct texts: 131 verified lemmas (machine-checked), 5 compile with no named theorems, 1 compiles only because it ends in `Abort`, 17 fail, 1 not reproduced (timeout).

## Receipts (one row per distinct file; "Identical copies" counts the byte-identical duplicates listed below)

| # | File | Source | Prover | Result | sorry/admit/Admitted/Abort | Axioms (`#print axioms` / `Print Assumptions`) | sha256 (12) | Identical copies |
|---|---|---|---|---|---|---|---|---|
| 1 | `CayleyHeron.lean` | Identity · formal/e47/CayleyHeron.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound, propext | `11456b353bd7` |  |
| 2 | `E47BlockCasimir.lean` | Identity · formal/e47/E47BlockCasimir.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound, propext | `ce4032bed0b1` |  |
| 3 | `E47BlockSubalgebra.lean` | Identity · formal/e47/E47BlockSubalgebra.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `812daed10c9c` |  |
| 4 | `E47Bridge.lean` | Identity · formal/e47/E47Bridge.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `bcbf06f079d0` |  |
| 5 | `E47Bridge.v` | Identity · formal/e47/E47Bridge.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | stdlib: ClassicalDedekindReals.sig_forall_dec, ClassicalDedekindReals.sig_not_dec, FunctionalExtensionality.functional_extensionality_dep | `ace08b58bcde` |  |
| 6 | `E47Certificate.lean` | Identity · formal/e47/E47Certificate.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `c7c8b977d3a5` |  |
| 7 | `E47Certificate.v` | Identity · formal/e47/E47Certificate.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×4) | `077a868cd313` |  |
| 8 | `E47Commutant.lean` | Identity · formal/e47/E47Commutant.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `4a99115486af` |  |
| 9 | `E47Commutant.v` | Identity · formal/e47/E47Commutant.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×17) | `2d75b04afe25` |  |
| 10 | `E47ConcreteMatrix.lean` | Identity · formal/e47/E47ConcreteMatrix.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | native_decide ×15 (trusts Lean.ofReduceBool); Classical.choice, Quot.sound, propext | `337eaff0a72c` |  |
| 11 | `E47HalfOccupancy.lean` | Identity · formal/e47/E47HalfOccupancy.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `5453df6d44d8` |  |
| 12 | `E47HalfOccupancy.v` | Identity · formal/e47/E47HalfOccupancy.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×20) | `99a3556a3741` |  |
| 13 | `E47JacobiGeneral.lean` | Identity · formal/e47/E47JacobiGeneral.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `51c2eca3af6f` |  |
| 14 | `E47JacobiGeneral.v` | Identity · formal/e47/E47JacobiGeneral.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×13) | `2a8c628e49bc` |  |
| 15 | `E47Kernel29.lean` | Identity · formal/e47/E47Kernel29.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `82ddd05d255c` |  |
| 16 | `E47Kernel29.v` | Identity · formal/e47/E47Kernel29.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×4) | `dc23529cdbb3` |  |
| 17 | `E47Landauer.lean` | Identity · formal/e47/E47Landauer.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `5aaa1c05e541` | 1 |
| 18 | `E47Landauer.v` | Identity · formal/e47/E47Landauer.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×9) | `bb6e63c8918d` |  |
| 19 | `E47LieClosure.lean` | Identity · formal/e47/E47LieClosure.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | native_decide ×1 (trusts Lean.ofReduceBool); propext | `2d80ec3759c6` |  |
| 20 | `E47LieClosure.v` | Identity · formal/e47/E47LieClosure.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×1) | `14742c1082f8` |  |
| 21 | `E47LieWords.lean` | Identity · formal/e47/E47LieWords.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `1efcb5513e7d` |  |
| 22 | `E47LieWords.v` | Identity · formal/e47/E47LieWords.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×16) | `0677aa699943` |  |
| 23 | `E47MatrixProjector.lean` | Identity · formal/e47/E47MatrixProjector.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `24fbf6c3cad6` |  |
| 24 | `E47MatrixProjector.v` | Identity · formal/e47/E47MatrixProjector.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×16) | `6ab1f56d530b` |  |
| 25 | `E47OddsContraction.lean` | Identity · formal/e47/E47OddsContraction.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `076bea84e69b` |  |
| 26 | `E47OddsContraction.v` | Identity · formal/e47/E47OddsContraction.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×12) | `9a41bd33a96c` |  |
| 27 | `E47OddsLink.v` | Identity · formal/e47/E47OddsLink.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×19) | `ca1f7607e260` |  |
| 28 | `E47QGNNExchange.lean` | Identity · formal/e47/E47QGNNExchange.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `72289f9419a7` |  |
| 29 | `E47QGNNExchange.v` | Identity · formal/e47/E47QGNNExchange.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×9) | `e1d4e4563aad` |  |
| 30 | `E47RealForm.lean` | Identity · formal/e47/E47RealForm.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `b85691222a23` |  |
| 31 | `E47RealForm.v` | Identity · formal/e47/E47RealForm.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×5) | `e7c8f7f85e22` |  |
| 32 | `E47Richardson.lean` | Identity · formal/e47/E47Richardson.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `02a047a0c798` |  |
| 33 | `E47Richardson.v` | Identity · formal/e47/E47Richardson.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×10) | `de074c03734f` |  |
| 34 | `E47Spectral.lean` | Identity · formal/e47/E47Spectral.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `93dff06e304f` |  |
| 35 | `E47Spectral.v` | Identity · formal/e47/E47Spectral.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×8) | `2d1ff72dab27` |  |
| 36 | `E47TowerKernel.lean` | Identity · formal/e47/E47TowerKernel.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `e774509f19f2` |  |
| 37 | `E47TowerKernel.v` | Identity · formal/e47/E47TowerKernel.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×13) | `40262dc9ec19` |  |
| 38 | `E47TransportGradient.lean` | Identity · formal/e47/E47TransportGradient.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `bbfafbaed543` |  |
| 39 | `E47TransportGradient.v` | Identity · formal/e47/E47TransportGradient.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | stdlib: ClassicalDedekindReals.sig_forall_dec, FunctionalExtensionality.functional_extensionality_dep | `a6347cebbdb0` |  |
| 40 | `E47WeightAlgebra.lean` | Identity · formal/e47/E47WeightAlgebra.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `3c3e714cb90c` |  |
| 41 | `E47WeightAlgebra.v` | Identity · formal/e47/E47WeightAlgebra.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×16) | `15c4a8ddb8b2` |  |
| 42 | `EinsteinRecovery.lean` | Identity · formal/e47/EinsteinRecovery.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound | `c97e1d5199ef` | 1 |
| 43 | `EinsteinRecovery.v` | Identity · formal/e47/EinsteinRecovery.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | stdlib: ClassicalDedekindReals.sig_forall_dec, FunctionalExtensionality.functional_extensionality_dep | `c6d8226c5240` | 1 |
| 44 | `KKPRCertaintyCycle.lean` | Identity · formal/e47/KKPRCertaintyCycle.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `7ef0088820b1` |  |
| 45 | `KKPRCertaintyCycle.v` | Identity · formal/e47/KKPRCertaintyCycle.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×3) | `c241d9865728` |  |
| 46 | `KKPRGlyphs.lean` | Identity · formal/e47/KKPRGlyphs.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `f2f04f49976e` |  |
| 47 | `KKPRGlyphs.v` | Identity · formal/e47/KKPRGlyphs.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×2) | `dbab82ce9ad2` |  |
| 48 | `SigillumWheel.lean` | Identity · formal/e47/SigillumWheel.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `ab6eff2c0aa3` |  |
| 49 | `SigillumWheel.v` | Identity · formal/e47/SigillumWheel.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×9) | `75bfff1d29d2` |  |
| 50 | `SpinFlowBridge.lean` | Identity · formal/e47/SpinFlowBridge.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `bbe99ca9ba93` |  |
| 51 | `TowerIdentity.v` | Identity · formal/e47/TowerIdentity.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×3) | `13d745be5ce2` |  |
| 52 | `E47KernelCertificate.v` | Identity · formal/e47/kernel-certificate/E47KernelCertificate.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×16) | `0bd1345a120a` |  |
| 53 | `E47KernelCertificateData.v` | Identity · formal/e47/kernel-certificate/E47KernelCertificateData.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | not printed | `216fa14eb638` |  |
| 54 | `E47Lawful.lean` | Identity · formal/e47/lawful/E47Lawful.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `94698b543bb0` |  |
| 55 | `E47Lawful.v` | Identity · formal/e47/lawful/E47Lawful.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×7) | `c46d7120412c` |  |
| 56 | `NativeResidualCertificate.v` | Identity · formal/e47/native-residual/NativeResidualCertificate.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×6) | `390cf74b7cac` |  |
| 57 | `NativeResidualRandomInstance.v` | Identity · formal/e47/native-residual/NativeResidualRandomInstance.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×2) | `e4290526ae0d` |  |
| 58 | `MC88OptimalStep.lean` | Identity · formal/e47/optimal/MC88OptimalStep.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `9b6778e2cbc0` |  |
| 59 | `MC88OptimalStep.v` | Identity · formal/e47/optimal/MC88OptimalStep.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×8) | `8ebaa46c917a` |  |
| 60 | `E47OperatorBridge.lean` | Identity · formal/e47/pending/E47OperatorBridge.lean | Lean 4.35.0 | compiles; no named theorems (definitions/examples only) | 0 | none | `7d08fd2db84f` |  |
| 61 | `E47ProjectorEquality.lean` | Identity · formal/e47/projector-equality/E47ProjectorEquality.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `1c57e9279bdf` |  |
| 62 | `E47ProjectorEquality.v` | Identity · formal/e47/projector-equality/E47ProjectorEquality.v | Coq 8.20.1 | FAILS to compile: File "./E47ProjectorEquality.v", line 20, characters 39-41: | 0 | — | `9756cc81d646` |  |
| 63 | `E47ThirdTurnGF.lean` | Identity · formal/e47/third-turn/E47ThirdTurnGF.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound, propext | `fec1d78e7990` |  |
| 64 | `E47ThirdTurnGF.v` | Identity · formal/e47/third-turn/E47ThirdTurnGF.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×2) | `963555723d1f` |  |
| 65 | `CasimirSyzygies.lean` | Identity · formal/e47/unified/CasimirSyzygies.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `c27087d7efc4` |  |
| 66 | `CasimirSyzygies.v` | Identity · formal/e47/unified/CasimirSyzygies.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×5) | `d48b83f3146c` |  |
| 67 | `Clock.lean` | Identity · formal/e47/unified/Clock.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `7045c17a91af` |  |
| 68 | `Clock.v` | Identity · formal/e47/unified/Clock.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×2) | `c6e10002a171` |  |
| 69 | `ConcreteMomentInversion.lean` | Identity · formal/e47/unified/ConcreteMomentInversion.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `6b71ea7d651c` |  |
| 70 | `ConcreteMomentInversion.v` | Identity · formal/e47/unified/ConcreteMomentInversion.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×4) | `58a21f360eac` |  |
| 71 | `ConcreteProjectorPolynomial.lean` | Identity · formal/e47/unified/ConcreteProjectorPolynomial.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `5e784ae7cc94` |  |
| 72 | `ConcreteProjectorPolynomial.v` | Identity · formal/e47/unified/ConcreteProjectorPolynomial.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×3) | `f495dcae0f6b` |  |
| 73 | `ConcreteWeight3Casimir.lean` | Identity · formal/e47/unified/ConcreteWeight3Casimir.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound, propext | `e3ee4358417b` |  |
| 74 | `ConcreteWeight3Casimir.v` | Identity · formal/e47/unified/ConcreteWeight3Casimir.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×8) | `0dc6dcd06b27` |  |
| 75 | `ConcreteWeight4Casimir.lean` | Identity · formal/e47/unified/ConcreteWeight4Casimir.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound, propext | `07ae57ee85fc` |  |
| 76 | `ConcreteWeight4Casimir.v` | Identity · formal/e47/unified/ConcreteWeight4Casimir.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×8) | `b85d17d88447` |  |
| 77 | `Core47.lean` | Identity · formal/e47/unified/Core47.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `addca3a4b02d` |  |
| 78 | `Core47.v` | Identity · formal/e47/unified/Core47.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×2) | `368c35b2b384` |  |
| 79 | `E47Bridge.lean` | Identity · formal/e47/unified/E47Bridge.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `4916f865dae7` |  |
| 80 | `E47Bridge.v` | Identity · formal/e47/unified/E47Bridge.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×13) | `0c1075345beb` |  |
| 81 | `E47Centrality.lean` | Identity · formal/e47/unified/E47Centrality.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound, propext | `ed238c96dd95` |  |
| 82 | `E47Centrality.v` | Identity · formal/e47/unified/E47Centrality.v | Coq 8.20.1 | NOT REPRODUCED (Coq timeout 30 min locally): TIMEOUT 1800s | 0 | — | `f62f8743910f` |  |
| 83 | `E47WeightCounts.lean` | Identity · formal/e47/unified/E47WeightCounts.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `8fddf3779bfd` |  |
| 84 | `EncodedOracle.lean` | Identity · formal/e47/unified/EncodedOracle.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `06d0ff356809` |  |
| 85 | `EncodedOracle.v` | Identity · formal/e47/unified/EncodedOracle.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×4) | `71b83cb89252` |  |
| 86 | `MonographCore.lean` | Identity · formal/e47/unified/MonographCore.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `5fe9f3e0feaa` |  |
| 87 | `MonographCore.v` | Identity · formal/e47/unified/MonographCore.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×11) | `ab31c8a6db8b` |  |
| 88 | `ProjectorPolynomialCongruences.lean` | Identity · formal/e47/unified/ProjectorPolynomialCongruences.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `54af78c8890d` |  |
| 89 | `ProjectorPolynomialCongruences.v` | Identity · formal/e47/unified/ProjectorPolynomialCongruences.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×5) | `d361fc79bbc0` |  |
| 90 | `RGFixed.lean` | Identity · formal/e47/unified/RGFixed.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `06652dd53be8` |  |
| 91 | `RGFixed.v` | Identity · formal/e47/unified/RGFixed.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×3) | `73431fe18a03` |  |
| 92 | `RankNullity47.lean` | Identity · formal/e47/unified/RankNullity47.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `250a23086f96` |  |
| 93 | `RankNullity47.v` | Identity · formal/e47/unified/RankNullity47.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×10) | `426a35e8418e` |  |
| 94 | `Retention.lean` | Identity · formal/e47/unified/Retention.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `228f8e6f8edf` |  |
| 95 | `Retention.v` | Identity · formal/e47/unified/Retention.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×3) | `27858275eecb` |  |
| 96 | `SpectralMask128.lean` | Identity · formal/e47/unified/SpectralMask128.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `b0601511f03f` |  |
| 97 | `SpectralMask128.v` | Identity · formal/e47/unified/SpectralMask128.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×6) | `1737992be590` |  |
| 98 | `Spin2Generators.lean` | Identity · formal/e47/unified/Spin2Generators.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `4d6165564bbe` |  |
| 99 | `Spin2Generators.v` | Identity · formal/e47/unified/Spin2Generators.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×4) | `0eed5bc59c6a` |  |
| 100 | `Tensor125.lean` | Identity · formal/e47/unified/Tensor125.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | propext | `9f3c448e4537` |  |
| 101 | `Tensor125.v` | Identity · formal/e47/unified/Tensor125.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×17) | `866e2fba9db7` |  |
| 102 | `E47FiveStageFilter.v` | Identity · formal/e47/E47FiveStageFilter.v (merged in #255) | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×30) | `3144d80d2aeb` |  |
| 103 | `E47_StandardModel_Derivation.lean` | Identity · docs/aqsft/E47_StandardModel_Derivation.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `235a5c80ad1f` |  |
| 104 | `E47UnverifiedSuite.lean` | Identity · docs/governance/E47UnverifiedSuite.lean | Lean 4.35.0 | FAILS to compile: E47UnverifiedSuite.lean:50:2: error: failed to synthesize | 1 | — | `3738f7760ab9` | 1 |
| 105 | `E47UnverifiedSuite.v` | Identity · docs/governance/E47UnverifiedSuite.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×11) | `3922c9ebc84b` | 1 |
| 106 | `PersianCubic.lean` | Identity · formal/history/persian_e47/PersianCubic.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `0b4a7abbff31` |  |
| 107 | `PersianCubic.v` | Identity · formal/history/persian_e47/PersianCubic.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | stdlib: ClassicalDedekindReals.sig_forall_dec, FunctionalExtensionality.functional_extensionality_dep | `45481b11be63` |  |
| 108 | `E47Mathlib.lean` | Identity · formal/mathlib-project/E47Mathlib.lean | Lean 4.35.0 | compiles; no named theorems (definitions/examples only) | 0 | none | `14bcc53144f9` |  |
| 109 | `P27.lean` | Identity · formal/p27/P27.lean | Lean 4.35.0 | FAILS to compile: P27.lean:25:14: error: unknown tactic | 1 | — | `30b4169c98a6` |  |
| 110 | `P27.v` | Identity · formal/p27/P27.v | Coq 8.20.1 | FAILS to compile: File "./P27.v", line 25, characters 32-33: | 0 | — | `83159ce5e5a1` |  |
| 111 | `P27Concrete.lean` | Identity · formal/p27/P27Concrete.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound, propext | `a2913220d5a9` |  |
| 112 | `P27Concrete.v` | Identity · formal/p27/P27Concrete.v | Coq 8.20.1 | FAILS to compile: File "./P27Concrete.v", line 12, characters 58-61: | 0 | — | `1eb485a63f56` |  |
| 113 | `EinsteinModeSpectral.lean` | Identity · formal/superconductivity/EinsteinModeSpectral.lean | Lean 4.35.0 | FAILS to compile: Integrals.olean' of module Mathlib.Analysis.SpecialFunctions.Integrals does not exist | 2 | — | `fbb96daec7c6` |  |
| 114 | `EinsteinModeSpectral.v` | Identity · formal/superconductivity/EinsteinModeSpectral.v | Coq 8.20.1 | FAILS to compile: File "./EinsteinModeSpectral.v", line 34, characters 11-27: | 2 | — | `fb82fd48e46b` |  |
| 115 | `KKPR_G47_Dynamics.lean` | Identity · kkpr-g47/KKPR_G47_Dynamics.lean | Lean 4.35.0 | FAILS to compile: KKPR_G47_Dynamics.lean:23:10: error: Tactic `rewrite` failed: Did not find an occurrence of the pattern | 1 | — | `73bd4dd8377f` | 1 |
| 116 | `KKPR_G47_Dynamics.v` | Identity · kkpr-g47/KKPR_G47_Dynamics.v | Coq 8.20.1 | FAILS to compile: File "./KKPR_G47_Dynamics.v", line 30, characters 4-8: | 0 | — | `fde1bcf42a51` | 1 |
| 117 | `LERI_Exact.lean` | Identity · leri/formal/LERI_Exact.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `f96f53bce4e2` |  |
| 118 | `LERI_Exact.v` | Identity · leri/formal/LERI_Exact.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×13) | `4874f6b50c70` |  |
| 119 | `NestedInvariant47to5.lean` | Identity · leri/universal-invariant/formal/NestedInvariant47to5.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `6f80f2dce029` |  |
| 120 | `NestedInvariant47to5.v` | Identity · leri/universal-invariant/formal/NestedInvariant47to5.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | not printed | `3a1439835e29` |  |
| 121 | `UniversalInvariant.lean` | Identity · leri/universal-invariant/formal/UniversalInvariant.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Quot.sound | `f49d1c33ccb9` |  |
| 122 | `UniversalInvariant.v` | Identity · leri/universal-invariant/formal/UniversalInvariant.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | not printed | `68503ec3ad18` |  |
| 123 | `KKPEntropy.lean` | Identity · proofs/kkp-entropy-audit/KKPEntropy.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `3366943a0387` |  |
| 124 | `KKPEntropy.v` | Identity · proofs/kkp-entropy-audit/KKPEntropy.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×4) | `9dd017dde2a3` |  |
| 125 | `Heron.lean` | Identity · proofs/kkp-r-heron/Heron.lean | Lean 4.35.0 | FAILS to compile: Heron.lean:113:2: error: No goals to be solved | 0 | — | `659bd8632d07` | 11 |
| 126 | `Heron.v` | Identity · proofs/kkp-r-heron/Heron.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | stdlib: ClassicalDedekindReals.sig_forall_dec, ClassicalDedekindReals.sig_not_dec, FunctionalExtensionality.functional_extensionality_dep | `2683758a7bba` | 11 |
| 127 | `HalfOccupancy.lean` | E47-Kartekeya · docs/emergent-spacetime/HalfOccupancy.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `33de3d099339` |  |
| 128 | `HalfOccupancy.v` | E47-Kartekeya · docs/emergent-spacetime/HalfOccupancy.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×20) | `559150dd4e44` |  |
| 129 | `KKPSpectralBridge.lean` | E47-Kartekeya · docs/fun-with-einstein/KKPSpectralBridge.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `d9d3d8df15be` |  |
| 130 | `KKPSpectralBridge.v` | E47-Kartekeya · docs/fun-with-einstein/KKPSpectralBridge.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | stdlib: ClassicalDedekindReals.sig_forall_dec, FunctionalExtensionality.functional_extensionality_dep | `48c30d2e634d` |  |
| 131 | `U5Closure.v` | E47-Kartekeya · research/e47-qgnn/lie-closure/coq/U5Closure.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×17) | `f8b53762b6ab` |  |
| 132 | `Algebra.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Algebra.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | native_decide ×5 (trusts Lean.ofReduceBool); Classical.choice, Quot.sound, propext | `2daead0e7be7` | 1 |
| 133 | `Bounds.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Bounds.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | native_decide ×6 (trusts Lean.ofReduceBool); Classical.choice, Quot.sound, propext | `f97bd2ff73e1` | 1 |
| 134 | `Certificate.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Certificate.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | native_decide ×17 (trusts Lean.ofReduceBool); Classical.choice, Quot.sound, propext | `f2b73894e451` | 1 |
| 135 | `Witness.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Witness.lean | Lean 4.35.0 | compiles; no named theorems (definitions/examples only) | 0 | none | `b5476ce752ea` | 1 |
| 136 | `A5Contraction.v` | E47-Kartekeya · research/omega-a5-2026-11-03/coq/A5Contraction.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×1) | `ed2fd8f5729e` |  |
| 137 | `A5Contraction.lean` | E47-Kartekeya · research/omega-a5-2026-11-03/lean/A5Contraction.lean | Lean 4.35.0 | compiles; no named theorems (definitions/examples only) | 0 | none | `12adf406357f` |  |
| 138 | `M.v` | Genesis · results/moment-selector/algebra/M.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×1) | `ccd565434c31` |  |
| 139 | `E47BlockCasimir.lean` | Time · research/e47/clock-proofs/E47BlockCasimir.lean | Lean 4.35.0 | compiles; no named theorems (definitions/examples only) | 0 | none | `6c1cf2a45102` |  |
| 140 | `SpinFlowBridge.lean` | Time · research/e47/clock-proofs/SpinFlowBridge.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `3d2145ba9b81` |  |
| 141 | `SpinFlowBridge.v` | Time · research/e47/clock-proofs/SpinFlowBridge.v | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×1) | `f4ef01e40779` |  |
| 142 | `E47LieClosure.lean` | Drive · [Google Doc "Lean 4 modular inverse witness — E47"](https://docs.google.com/document/d/1_vl0WNwx3dE0Ibdu-RuEYHHW0aF3jF3wgeYfaK29et4/edit) | Lean 4.35.0 | verified lemma (machine-checked) | 0 | native_decide ×1 (trusts Lean.ofReduceBool); propext | `e3d6a0bff695` |  |
| 143 | `E47LieClosure.v` | Drive · [Google Doc "Coq modular inverse witness — E47"](https://docs.google.com/document/d/1hMuRUlmyK7Q0NF_OoRaoB3BfOT0sFspTKIWDIfQiy10/edit) | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×1) | `4c3555f3d034` |  |
| 144 | `PQC_NTT_SHOE.lean` | Drive · [Google Doc "PQC_NTT_SHOE.lean"](https://docs.google.com/document/d/1QxHrB9h4cYqwrWzv1E6EDh2czfsqrRR9MG-67UTAaSE/edit) | Lean 4.35.0 | FAILS to compile: PQC_NTT_SHOE.lean:128:2: error: Tactic `decide` failed to reduce | 1 | — | `870f639cccfd` |  |
| 145 | `PQC_NTT_SHOE.v` | Drive · [Google Doc "PQC_NTT_SHOE.v"](https://docs.google.com/document/d/1NKKbTbYcR6s3zLfqvFy0GiUvc29UDAx6CP8aSaCQ8sc/edit) | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×9) | `01bedb0b533f` |  |
| 146 | `A5Contraction.lean` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) coq/ + a5_60to26/A5Contraction.lean | Lean 4.35.0 | FAILS to compile: A5Contraction.lean:16:39: error: Tactic `rewrite` failed: Did not find an occurrence of the pattern | 1 | — | `60a59713aaa6` |  |
| 147 | `A5Contraction.v` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) coq/ + a5_60to26/A5Contraction.v | Coq 8.20.1 | FAILS to compile: File "./A5Contraction.v", line 17, characters 16-21: | 0 | — | `c5afdad756a1` |  |
| 148 | `A5Contraction.lean` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) validation5/A5Contraction.lean | Lean 4.35.0 | verified lemma (machine-checked) | 0 | Classical.choice, Quot.sound, propext | `ca4953150cda` |  |
| 149 | `A5Contraction.v` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) validation5/A5Contraction.v | Coq 8.20.1 | compiles, but the proof ends in Abort: not a proof | 1 | not printed | `1f4e3faec281` |  |
| 150 | `E47BuoyTransfer.v` | Drive · [E47BuoyTransfer.v](https://drive.google.com/file/d/17hWs1DbDVbkgqEN-sqAguJ4ZWHnj9dt9/view) | Coq 8.20.1 | FAILS to compile: File "./E47BuoyTransfer.v", line 77, characters 54-57: | 0 | — | `892b703416ae` |  |
| 151 | `E47Commutant.lean` | Drive · [E47Commutant.lean](https://drive.google.com/file/d/15Fp496NHo-LpEkrrp89NAQsGpmghHfFp/view) | Lean 4.35.0 | verified lemma (machine-checked) | 0 | none | `35262ca03609` |  |
| 152 | `E47Commutant.v` | Drive · [E47Commutant.v](https://drive.google.com/file/d/1WmyuJ2VrombPfCzrtfGBGnOUwSbUo6wU/view) | Coq 8.20.1 | verified lemma (machine-checked) | 0 | none (Closed ×17) | `a0a910d82b35` |  |
| 153 | `E47_KKPR_Concrete.lean` | Drive · [E47_KKPR_Concrete.lean](https://drive.google.com/file/d/1m-AHb3Ejn9_Fkm0nmSdW5LmlHuW2Yyq0/view) | Lean 4.35.0 | FAILS to compile: E47_KKPR_Concrete.lean:15:55: error: unsolved goals | 1 | — | `6132f5ca125a` |  |
| 154 | `EinsteinModeSpectral.lean` | Drive · [EinsteinModeSpectral.lean](https://drive.google.com/file/d/1BAGfSm6bwmHsk9Mv_1lKTbv7B3X4xMek/view) | Lean 4.35.0 | FAILS to compile: Integrals.olean' of module Mathlib.Analysis.SpecialFunctions.Integrals does not exist | 2 | — | `3650acf2b8ba` |  |
| 155 | `EinsteinModeSpectral.v` | Drive · [EinsteinModeSpectral.v](https://drive.google.com/file/d/1G-dRXkp67cN8x45SbrPEszI_c7boBF8e/view) | Coq 8.20.1 | FAILS to compile: File "./EinsteinModeSpectral.v", line 30, characters 11-27: | 2 | — | `bff2c7b82b8d` |  |

## Identical duplicates

- `5aaa1c05e541` **Identity/formal/e47/E47Landauer.lean** = Drive `plain/E47Landauer.lean`
- `c97e1d5199ef` **Identity/formal/e47/EinsteinRecovery.lean** = `E47-Kartekeya/docs/fun-with-einstein/EinsteinRecovery.lean`
- `c6d8226c5240` **Identity/formal/e47/EinsteinRecovery.v** = `E47-Kartekeya/docs/fun-with-einstein/EinsteinRecovery.v`
- `3738f7760ab9` **Identity/docs/governance/E47UnverifiedSuite.lean** = `E47-Kartekeya/docs/governance/E47UnverifiedSuite.lean`
- `3922c9ebc84b` **Identity/docs/governance/E47UnverifiedSuite.v** = `E47-Kartekeya/docs/governance/E47UnverifiedSuite.v`
- `73bd4dd8377f` **Identity/kkpr-g47/KKPR_G47_Dynamics.lean** = `E47-Kartekeya/docs/kkpr-g47/KKPR_G47_Dynamics.lean`
- `fde1bcf42a51` **Identity/kkpr-g47/KKPR_G47_Dynamics.v** = `E47-Kartekeya/docs/kkpr-g47/KKPR_G47_Dynamics.v`
- `659bd8632d07` **Identity/proofs/kkp-r-heron/Heron.lean** = `E47-Electroweak-Identities/proofs/kkp-r-heron/Heron.lean`, `E47-Foundry-Lifetime-Intersection/proofs/kkp-r-heron/Heron.lean`, `E47-Kartekeya/proofs/kkp-r-heron/Heron.lean`, `Genesis/proofs/kkp-r-heron/Heron.lean`, `Kiliani/proofs/kkp-r-heron/Heron.lean`, `Radar/proofs/kkp-r-heron/Heron.lean`, `Time/proofs/kkp-r-heron/Heron.lean`, `auth-kernel/proofs/kkp-r-heron/Heron.lean`, `bi-a7-semimetal-proofs/proofs/kkp-r-heron/Heron.lean`, `nicholaskouns-create.github.io/proofs/kkp-r-heron/Heron.lean`, `tower/proofs/kkp-r-heron/Heron.lean`
- `2683758a7bba` **Identity/proofs/kkp-r-heron/Heron.v** = `E47-Electroweak-Identities/proofs/kkp-r-heron/Heron.v`, `E47-Foundry-Lifetime-Intersection/proofs/kkp-r-heron/Heron.v`, `E47-Kartekeya/proofs/kkp-r-heron/Heron.v`, `Genesis/proofs/kkp-r-heron/Heron.v`, `Kiliani/proofs/kkp-r-heron/Heron.v`, `Radar/proofs/kkp-r-heron/Heron.v`, `Time/proofs/kkp-r-heron/Heron.v`, `auth-kernel/proofs/kkp-r-heron/Heron.v`, `bi-a7-semimetal-proofs/proofs/kkp-r-heron/Heron.v`, `nicholaskouns-create.github.io/proofs/kkp-r-heron/Heron.v`, `tower/proofs/kkp-r-heron/Heron.v`
- `2daead0e7be7` **E47-Kartekeya/research/e47/verification/kernel-residual-2026-11-20/Algebra.lean** = Drive `kernel-residual-tar/Algebra.lean`
- `f97bd2ff73e1` **E47-Kartekeya/research/e47/verification/kernel-residual-2026-11-20/Bounds.lean** = Drive `kernel-residual-tar/Bounds.lean`
- `f2b73894e451` **E47-Kartekeya/research/e47/verification/kernel-residual-2026-11-20/Certificate.lean** = Drive `kernel-residual-tar/Certificate.lean`
- `b5476ce752ea` **E47-Kartekeya/research/e47/verification/kernel-residual-2026-11-20/Witness.lean** = Drive `kernel-residual-tar/Witness.lean`

## Near-duplicates

- `E47Commutant.lean/.v`: the Drive copies ([lean](https://drive.google.com/file/d/15Fp496NHo-LpEkrrp89NAQsGpmghHfFp/view), [v](https://drive.google.com/file/d/1WmyuJ2VrombPfCzrtfGBGnOUwSbUo6wU/view)) = Identity's files plus a 2-line "Verified 26 Oct 2026" header. Both compile.
- `E47LieClosure.lean/.v`: the Drive Docs ("Lean 4 / Coq modular inverse witness — E47") are the pre-CI version of Identity's files; only the header comment differs. Both compile.
- `EinsteinModeSpectral.lean/.v`: Drive copies are the older text without the "PLACEHOLDER, NOT PROVED" banner Identity added. Both fail.
- `HalfOccupancy` (E47-Kartekeya docs) vs Identity `E47HalfOccupancy`: namespace/compile-path rename only.
- `E47BlockCasimir.lean`, `SpinFlowBridge.lean/.v`: Time and Identity copies have diverged (similarity 0.56 and 0.16); both sets compile, so Time's are added under `consolidated/time/`.
- `E47Bridge.lean/.v` (formal/e47 vs formal/e47/unified): different files with the same name (similarity ≈0.5); both compile.
- `A5Contraction`: three different texts (E47-Kartekeya trivial check; Drive Omega `coq/` = `a5_60to26/`, fails; Drive `validation5/`, Lean compiles, Coq aborts).

## Not added as validated

- **Heron.lean** (12 identical copies, one in every repo): fails in Lean 4.35.0 + Mathlib v4.35.0 (`Heron.lean:113:2: No goals to be solved`). The Coq twin **Heron.v** compiles everywhere and Identity already has it at `proofs/kkp-r-heron/`.
- **E47UnverifiedSuite.lean/.v** and **KKPR_G47_Dynamics.lean/.v** (Identity + identical E47-Kartekeya copies): fail (Lean `omega`/`rewrite` errors; Coq `not a valid ring equation`).
- **EinsteinModeSpectral.lean/.v** (Identity + Drive variants): declared placeholders with 2 `sorry` / 2 `Admitted`; Lean also imports a Mathlib module that no longer exists (`Mathlib.Analysis.SpecialFunctions.Integrals`); Coq fails on `Req_EM_T_correct`.
- **P27.lean/.v**, **P27Concrete.v**, **E47ProjectorEquality.v** (Identity): fail under Coq 8.20.1 / Lean 4.35.0 (unknown tactic, lexer error, `lia` "Cannot find witness", intro-pattern syntax). Their CI uses the Ubuntu `coq` package (8.18); not re-run here. `P27Concrete.lean` and `E47ProjectorEquality.lean` compile.
- **E47Centrality.v** (Identity/unified): did not finish within 30 min on an 8-core, 15 GB box; not reproduced here. The Lean twin compiles (25 s).
- **Drive-only failures:** `E47BuoyTransfer.v` (`lia` "Cannot find witness", line 77), `E47_KKPR_Concrete.lean` (unknown tactic / unsolved goals / omega), `PQC_NTT_SHOE.lean` (`decide` failed to reduce, max recursion), Omega archive `coq/` + `a5_60to26/` `A5Contraction.v` and `.lean` (intro-pattern error; `rewrite` failed).
- **Drive `validation5/A5Contraction.v`**: compiles only because the proof ends in `Abort`, so it proves nothing.
- **E47-Kartekeya `research/omega-a5-2026-11-03/{coq,lean}/A5Contraction`**: compiles, but it only checks `1 + 5*5 = 26` (no named theorem). Not added.
- **E47-Kartekeya `docs/emergent-spacetime/HalfOccupancy.lean/.v`**: compile, but they are Identity's `E47HalfOccupancy` with the namespace renamed. Not added.

## Public hubs

- [Public App Index](https://gem-sunny-beacon-mountain.grok.me/)
- [Instruments](https://nicholaskouns-create.github.io/instruments/)
- [E47 Identity page](https://nicholaskouns-create.github.io/e47-identity/)
- [E47-Kartekeya hub](https://github.com/nicholaskouns-create/E47-Kartekeya)
