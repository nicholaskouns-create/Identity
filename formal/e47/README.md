# formal/e47

Machine-checked Lean and Coq certificates for the E47 kernel. The inventory of the other files in this directory is in [`formal/README.md`](../README.md).

## Coq five-stage spectral filter

[`E47FiveStageFilter.v`](E47FiveStageFilter.v) proves the scalar identities of the five-stage product filter on the diagonal Casimir model.

The scalar polynomial \(q(x)=\prod_i(1-x/\lambda_i)\), with \(\lambda=186624, 32400, 19600, 12544, 11664\), is 1 at 0 and 0 at the five nonzero \(K^2\) eigenvalues. So on the diagonal model the five-stage product is the projector onto the \(C=6\) and \(C=30\) levels (dimension 47). The restricted stages have norm \(\le 1\).

**Status: verified lemma (machine-checked), pending human approval; not promoted to theorem (NOESIS).**

### Not formalized

- The 125×125 matrices \(C\), \(K\), and the product of \((I-K^2/\lambda_i)\)
- The spectral-theorem lift from a real-symmetric operator with this spectrum to the diagonal model
- The 8-qubit circuit (unitary dilation and postselection)
- The float64 numerical checks

### Public hubs

- [Public App Index](https://gem-sunny-beacon-mountain.grok.me/)
- [Instruments](https://nicholaskouns-create.github.io/instruments/)
- [E47 Identity page](https://nicholaskouns-create.github.io/e47-identity/)
- [E47-Kartekeya hub](https://github.com/nicholaskouns-create/E47-Kartekeya)

## All Lean and Coq proofs in one place (consolidation, 2026-11-28)

This section indexes every Lean and Coq proof Nick has written across the 12 public repositories and Google Drive, recompiled on 2026-11-28 with Coq 8.20.1 and Lean 4.35.0 + Mathlib v4.35.0. Full receipts (prover, `sorry`/`Admitted` counts, `#print axioms` / `Print Assumptions`, errors, duplicates) are in [`RECEIPTS.md`](RECEIPTS.md).

**Every file marked "verified lemma (machine-checked)" has this status: verified lemma (machine-checked), pending human approval; not promoted to theorem (NOESIS).** Files that fail, or contain `sorry`/`Admitted`/`Abort`, are listed below as such and are not validated.

### Added in this PR: [`consolidated/`](consolidated/)

These proofs compiled but lived outside Identity (in other repos or only in Drive). They are copied byte-for-byte; check the sha256 against the source. To recompile them: `bash formal/e47/consolidated/check.sh` (Coq project: [`consolidated/_CoqProject`](consolidated/_CoqProject); the Lean Mathlib files use the existing `formal/e47-concrete` Lake project).

| Path in this PR | Copied unchanged from | Prover | sha256 (12) | Axioms |
|---|---|---|---|---|
| `consolidated/kartekeya/KKPSpectralBridge.lean` | E47-Kartekeya · docs/fun-with-einstein/KKPSpectralBridge.lean | Lean 4.35.0 + Mathlib | `d9d3d8df15be` | propext, Classical.choice, Quot.sound |
| `consolidated/kartekeya/KKPSpectralBridge.v` | E47-Kartekeya · docs/fun-with-einstein/KKPSpectralBridge.v | Coq 8.20.1 | `48c30d2e634d` | Coq Reals stdlib axioms (ClassicalDedekindReals.sig_forall_dec, functional_extensionality_dep, …) |
| `consolidated/kartekeya/U5Closure.v` | E47-Kartekeya · research/e47-qgnn/lie-closure/coq/U5Closure.v | Coq 8.20.1 | `f8b53762b6ab` | none (Closed ×17) |
| `consolidated/kartekeya/kernel-residual/Witness.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/ (also in Drive tar.gz) | Lean 4.35.0 core | `b5476ce752ea` | data only |
| `consolidated/kartekeya/kernel-residual/Certificate.lean` | same | Lean 4.35.0 core | `f2b73894e451` | native_decide ×17 (trusts `Lean.ofReduceBool`), propext, Classical.choice, Quot.sound |
| `consolidated/kartekeya/kernel-residual/Algebra.lean` | same | Lean 4.35.0 core | `2daead0e7be7` | native_decide ×5, standard three |
| `consolidated/kartekeya/kernel-residual/Bounds.lean` | same | Lean 4.35.0 core | `f97bd2ff73e1` | native_decide ×6, standard three |
| `consolidated/genesis/M.v` | Genesis · results/moment-selector/algebra/M.v | Coq 8.20.1 | `ccd565434c31` | none (Closed) |
| `consolidated/time/SpinFlowBridge.lean` | Time · research/e47/clock-proofs/SpinFlowBridge.lean (differs from Identity's SpinFlowBridge.lean) | Lean 4.35.0 + Mathlib | `3d2145ba9b81` | standard three |
| `consolidated/time/SpinFlowBridge.v` | Time · research/e47/clock-proofs/SpinFlowBridge.v | Coq 8.20.1 | `f4ef01e40779` | none (Closed) |
| `consolidated/time/E47BlockCasimir.lean` | Time · research/e47/clock-proofs/E47BlockCasimir.lean (variant of Identity's file) | Lean 4.35.0 + Mathlib | `6c1cf2a45102` | no named theorems (examples only) |
| `consolidated/drive/PQC_NTT_SHOE.v` | Drive · Google Doc "PQC_NTT_SHOE.v" (text export, code only) | Coq 8.20.1 (≈155 s) | `01bedb0b533f` | none (Closed ×9) |
| `consolidated/drive/omega-a5/A5Contraction.lean` | Drive · Omega_Archive_2026-11-03.zip validation5/A5Contraction.lean (differs from E47-Kartekeya's A5Contraction.lean) | Lean 4.35.0 + Mathlib | `ca4953150cda` | standard three |

The Coq five-stage filter (`E47FiveStageFilter.v`, PR #255) is already in this directory and is not re-added.

### Index

| File | Source | Status | sha256 (12) |
|---|---|---|---|
| `CayleyHeron.lean` | Identity · formal/e47/CayleyHeron.lean | verified lemma (machine-checked) | `11456b353bd7` |
| `E47BlockCasimir.lean` | Identity · formal/e47/E47BlockCasimir.lean | verified lemma (machine-checked) | `ce4032bed0b1` |
| `E47BlockSubalgebra.lean` | Identity · formal/e47/E47BlockSubalgebra.lean | verified lemma (machine-checked) | `812daed10c9c` |
| `E47Bridge.lean` | Identity · formal/e47/E47Bridge.lean | verified lemma (machine-checked) | `bcbf06f079d0` |
| `E47Bridge.v` | Identity · formal/e47/E47Bridge.v | verified lemma (machine-checked) | `ace08b58bcde` |
| `E47Certificate.lean` | Identity · formal/e47/E47Certificate.lean | verified lemma (machine-checked) | `c7c8b977d3a5` |
| `E47Certificate.v` | Identity · formal/e47/E47Certificate.v | verified lemma (machine-checked) | `077a868cd313` |
| `E47Commutant.lean` | Identity · formal/e47/E47Commutant.lean | verified lemma (machine-checked) | `4a99115486af` |
| `E47Commutant.v` | Identity · formal/e47/E47Commutant.v | verified lemma (machine-checked) | `2d75b04afe25` |
| `E47ConcreteMatrix.lean` | Identity · formal/e47/E47ConcreteMatrix.lean | verified lemma (machine-checked) | `337eaff0a72c` |
| `E47HalfOccupancy.lean` | Identity · formal/e47/E47HalfOccupancy.lean | verified lemma (machine-checked) | `5453df6d44d8` |
| `E47HalfOccupancy.v` | Identity · formal/e47/E47HalfOccupancy.v | verified lemma (machine-checked) | `99a3556a3741` |
| `E47JacobiGeneral.lean` | Identity · formal/e47/E47JacobiGeneral.lean | verified lemma (machine-checked) | `51c2eca3af6f` |
| `E47JacobiGeneral.v` | Identity · formal/e47/E47JacobiGeneral.v | verified lemma (machine-checked) | `2a8c628e49bc` |
| `E47Kernel29.lean` | Identity · formal/e47/E47Kernel29.lean | verified lemma (machine-checked) | `82ddd05d255c` |
| `E47Kernel29.v` | Identity · formal/e47/E47Kernel29.v | verified lemma (machine-checked) | `dc23529cdbb3` |
| `E47Landauer.lean` | Identity · formal/e47/E47Landauer.lean | verified lemma (machine-checked) | `5aaa1c05e541` |
| `E47Landauer.v` | Identity · formal/e47/E47Landauer.v | verified lemma (machine-checked) | `bb6e63c8918d` |
| `E47LieClosure.lean` | Identity · formal/e47/E47LieClosure.lean | verified lemma (machine-checked) | `2d80ec3759c6` |
| `E47LieClosure.v` | Identity · formal/e47/E47LieClosure.v | verified lemma (machine-checked) | `14742c1082f8` |
| `E47LieWords.lean` | Identity · formal/e47/E47LieWords.lean | verified lemma (machine-checked) | `1efcb5513e7d` |
| `E47LieWords.v` | Identity · formal/e47/E47LieWords.v | verified lemma (machine-checked) | `0677aa699943` |
| `E47MatrixProjector.lean` | Identity · formal/e47/E47MatrixProjector.lean | verified lemma (machine-checked) | `24fbf6c3cad6` |
| `E47MatrixProjector.v` | Identity · formal/e47/E47MatrixProjector.v | verified lemma (machine-checked) | `6ab1f56d530b` |
| `E47OddsContraction.lean` | Identity · formal/e47/E47OddsContraction.lean | verified lemma (machine-checked) | `076bea84e69b` |
| `E47OddsContraction.v` | Identity · formal/e47/E47OddsContraction.v | verified lemma (machine-checked) | `9a41bd33a96c` |
| `E47OddsLink.v` | Identity · formal/e47/E47OddsLink.v | verified lemma (machine-checked) | `ca1f7607e260` |
| `E47QGNNExchange.lean` | Identity · formal/e47/E47QGNNExchange.lean | verified lemma (machine-checked) | `72289f9419a7` |
| `E47QGNNExchange.v` | Identity · formal/e47/E47QGNNExchange.v | verified lemma (machine-checked) | `e1d4e4563aad` |
| `E47RealForm.lean` | Identity · formal/e47/E47RealForm.lean | verified lemma (machine-checked) | `b85691222a23` |
| `E47RealForm.v` | Identity · formal/e47/E47RealForm.v | verified lemma (machine-checked) | `e7c8f7f85e22` |
| `E47Richardson.lean` | Identity · formal/e47/E47Richardson.lean | verified lemma (machine-checked) | `02a047a0c798` |
| `E47Richardson.v` | Identity · formal/e47/E47Richardson.v | verified lemma (machine-checked) | `de074c03734f` |
| `E47Spectral.lean` | Identity · formal/e47/E47Spectral.lean | verified lemma (machine-checked) | `93dff06e304f` |
| `E47Spectral.v` | Identity · formal/e47/E47Spectral.v | verified lemma (machine-checked) | `2d1ff72dab27` |
| `E47TowerKernel.lean` | Identity · formal/e47/E47TowerKernel.lean | verified lemma (machine-checked) | `e774509f19f2` |
| `E47TowerKernel.v` | Identity · formal/e47/E47TowerKernel.v | verified lemma (machine-checked) | `40262dc9ec19` |
| `E47TransportGradient.lean` | Identity · formal/e47/E47TransportGradient.lean | verified lemma (machine-checked) | `bbfafbaed543` |
| `E47TransportGradient.v` | Identity · formal/e47/E47TransportGradient.v | verified lemma (machine-checked) | `a6347cebbdb0` |
| `E47WeightAlgebra.lean` | Identity · formal/e47/E47WeightAlgebra.lean | verified lemma (machine-checked) | `3c3e714cb90c` |
| `E47WeightAlgebra.v` | Identity · formal/e47/E47WeightAlgebra.v | verified lemma (machine-checked) | `15c4a8ddb8b2` |
| `EinsteinRecovery.lean` | Identity · formal/e47/EinsteinRecovery.lean | verified lemma (machine-checked) | `c97e1d5199ef` |
| `EinsteinRecovery.v` | Identity · formal/e47/EinsteinRecovery.v | verified lemma (machine-checked) | `c6d8226c5240` |
| `KKPRCertaintyCycle.lean` | Identity · formal/e47/KKPRCertaintyCycle.lean | verified lemma (machine-checked) | `7ef0088820b1` |
| `KKPRCertaintyCycle.v` | Identity · formal/e47/KKPRCertaintyCycle.v | verified lemma (machine-checked) | `c241d9865728` |
| `KKPRGlyphs.lean` | Identity · formal/e47/KKPRGlyphs.lean | verified lemma (machine-checked) | `f2f04f49976e` |
| `KKPRGlyphs.v` | Identity · formal/e47/KKPRGlyphs.v | verified lemma (machine-checked) | `dbab82ce9ad2` |
| `SigillumWheel.lean` | Identity · formal/e47/SigillumWheel.lean | verified lemma (machine-checked) | `ab6eff2c0aa3` |
| `SigillumWheel.v` | Identity · formal/e47/SigillumWheel.v | verified lemma (machine-checked) | `75bfff1d29d2` |
| `SpinFlowBridge.lean` | Identity · formal/e47/SpinFlowBridge.lean | verified lemma (machine-checked) | `bbe99ca9ba93` |
| `TowerIdentity.v` | Identity · formal/e47/TowerIdentity.v | verified lemma (machine-checked) | `13d745be5ce2` |
| `E47KernelCertificate.v` | Identity · formal/e47/kernel-certificate/E47KernelCertificate.v | verified lemma (machine-checked) | `0bd1345a120a` |
| `E47KernelCertificateData.v` | Identity · formal/e47/kernel-certificate/E47KernelCertificateData.v | verified lemma (machine-checked) | `216fa14eb638` |
| `E47Lawful.lean` | Identity · formal/e47/lawful/E47Lawful.lean | verified lemma (machine-checked) | `94698b543bb0` |
| `E47Lawful.v` | Identity · formal/e47/lawful/E47Lawful.v | verified lemma (machine-checked) | `c46d7120412c` |
| `NativeResidualCertificate.v` | Identity · formal/e47/native-residual/NativeResidualCertificate.v | verified lemma (machine-checked) | `390cf74b7cac` |
| `NativeResidualRandomInstance.v` | Identity · formal/e47/native-residual/NativeResidualRandomInstance.v | verified lemma (machine-checked) | `e4290526ae0d` |
| `MC88OptimalStep.lean` | Identity · formal/e47/optimal/MC88OptimalStep.lean | verified lemma (machine-checked) | `9b6778e2cbc0` |
| `MC88OptimalStep.v` | Identity · formal/e47/optimal/MC88OptimalStep.v | verified lemma (machine-checked) | `8ebaa46c917a` |
| `E47OperatorBridge.lean` | Identity · formal/e47/pending/E47OperatorBridge.lean | compiles; no named theorems (definitions/examples only) | `7d08fd2db84f` |
| `E47ProjectorEquality.lean` | Identity · formal/e47/projector-equality/E47ProjectorEquality.lean | verified lemma (machine-checked) | `1c57e9279bdf` |
| `E47ProjectorEquality.v` | Identity · formal/e47/projector-equality/E47ProjectorEquality.v | FAILS to compile: File "./E47ProjectorEquality.v", line 20, characters 39-41: | `9756cc81d646` |
| `E47ThirdTurnGF.lean` | Identity · formal/e47/third-turn/E47ThirdTurnGF.lean | verified lemma (machine-checked) | `fec1d78e7990` |
| `E47ThirdTurnGF.v` | Identity · formal/e47/third-turn/E47ThirdTurnGF.v | verified lemma (machine-checked) | `963555723d1f` |
| `CasimirSyzygies.lean` | Identity · formal/e47/unified/CasimirSyzygies.lean | verified lemma (machine-checked) | `c27087d7efc4` |
| `CasimirSyzygies.v` | Identity · formal/e47/unified/CasimirSyzygies.v | verified lemma (machine-checked) | `d48b83f3146c` |
| `Clock.lean` | Identity · formal/e47/unified/Clock.lean | verified lemma (machine-checked) | `7045c17a91af` |
| `Clock.v` | Identity · formal/e47/unified/Clock.v | verified lemma (machine-checked) | `c6e10002a171` |
| `ConcreteMomentInversion.lean` | Identity · formal/e47/unified/ConcreteMomentInversion.lean | verified lemma (machine-checked) | `6b71ea7d651c` |
| `ConcreteMomentInversion.v` | Identity · formal/e47/unified/ConcreteMomentInversion.v | verified lemma (machine-checked) | `58a21f360eac` |
| `ConcreteProjectorPolynomial.lean` | Identity · formal/e47/unified/ConcreteProjectorPolynomial.lean | verified lemma (machine-checked) | `5e784ae7cc94` |
| `ConcreteProjectorPolynomial.v` | Identity · formal/e47/unified/ConcreteProjectorPolynomial.v | verified lemma (machine-checked) | `f495dcae0f6b` |
| `ConcreteWeight3Casimir.lean` | Identity · formal/e47/unified/ConcreteWeight3Casimir.lean | verified lemma (machine-checked) | `e3ee4358417b` |
| `ConcreteWeight3Casimir.v` | Identity · formal/e47/unified/ConcreteWeight3Casimir.v | verified lemma (machine-checked) | `0dc6dcd06b27` |
| `ConcreteWeight4Casimir.lean` | Identity · formal/e47/unified/ConcreteWeight4Casimir.lean | verified lemma (machine-checked) | `07ae57ee85fc` |
| `ConcreteWeight4Casimir.v` | Identity · formal/e47/unified/ConcreteWeight4Casimir.v | verified lemma (machine-checked) | `b85d17d88447` |
| `Core47.lean` | Identity · formal/e47/unified/Core47.lean | verified lemma (machine-checked) | `addca3a4b02d` |
| `Core47.v` | Identity · formal/e47/unified/Core47.v | verified lemma (machine-checked) | `368c35b2b384` |
| `E47Bridge.lean` | Identity · formal/e47/unified/E47Bridge.lean | verified lemma (machine-checked) | `4916f865dae7` |
| `E47Bridge.v` | Identity · formal/e47/unified/E47Bridge.v | verified lemma (machine-checked) | `0c1075345beb` |
| `E47Centrality.lean` | Identity · formal/e47/unified/E47Centrality.lean | verified lemma (machine-checked) | `ed238c96dd95` |
| `E47Centrality.v` | Identity · formal/e47/unified/E47Centrality.v | NOT REPRODUCED (Coq timeout 30 min locally): TIMEOUT 1800s | `f62f8743910f` |
| `E47WeightCounts.lean` | Identity · formal/e47/unified/E47WeightCounts.lean | verified lemma (machine-checked) | `8fddf3779bfd` |
| `EncodedOracle.lean` | Identity · formal/e47/unified/EncodedOracle.lean | verified lemma (machine-checked) | `06d0ff356809` |
| `EncodedOracle.v` | Identity · formal/e47/unified/EncodedOracle.v | verified lemma (machine-checked) | `71b83cb89252` |
| `MonographCore.lean` | Identity · formal/e47/unified/MonographCore.lean | verified lemma (machine-checked) | `5fe9f3e0feaa` |
| `MonographCore.v` | Identity · formal/e47/unified/MonographCore.v | verified lemma (machine-checked) | `ab31c8a6db8b` |
| `ProjectorPolynomialCongruences.lean` | Identity · formal/e47/unified/ProjectorPolynomialCongruences.lean | verified lemma (machine-checked) | `54af78c8890d` |
| `ProjectorPolynomialCongruences.v` | Identity · formal/e47/unified/ProjectorPolynomialCongruences.v | verified lemma (machine-checked) | `d361fc79bbc0` |
| `RGFixed.lean` | Identity · formal/e47/unified/RGFixed.lean | verified lemma (machine-checked) | `06652dd53be8` |
| `RGFixed.v` | Identity · formal/e47/unified/RGFixed.v | verified lemma (machine-checked) | `73431fe18a03` |
| `RankNullity47.lean` | Identity · formal/e47/unified/RankNullity47.lean | verified lemma (machine-checked) | `250a23086f96` |
| `RankNullity47.v` | Identity · formal/e47/unified/RankNullity47.v | verified lemma (machine-checked) | `426a35e8418e` |
| `Retention.lean` | Identity · formal/e47/unified/Retention.lean | verified lemma (machine-checked) | `228f8e6f8edf` |
| `Retention.v` | Identity · formal/e47/unified/Retention.v | verified lemma (machine-checked) | `27858275eecb` |
| `SpectralMask128.lean` | Identity · formal/e47/unified/SpectralMask128.lean | verified lemma (machine-checked) | `b0601511f03f` |
| `SpectralMask128.v` | Identity · formal/e47/unified/SpectralMask128.v | verified lemma (machine-checked) | `1737992be590` |
| `Spin2Generators.lean` | Identity · formal/e47/unified/Spin2Generators.lean | verified lemma (machine-checked) | `4d6165564bbe` |
| `Spin2Generators.v` | Identity · formal/e47/unified/Spin2Generators.v | verified lemma (machine-checked) | `0eed5bc59c6a` |
| `Tensor125.lean` | Identity · formal/e47/unified/Tensor125.lean | verified lemma (machine-checked) | `9f3c448e4537` |
| `Tensor125.v` | Identity · formal/e47/unified/Tensor125.v | verified lemma (machine-checked) | `866e2fba9db7` |
| `E47FiveStageFilter.v` | Identity · formal/e47/E47FiveStageFilter.v (merged in #255) | verified lemma (machine-checked) | `3144d80d2aeb` |
| `E47_StandardModel_Derivation.lean` | Identity · docs/aqsft/E47_StandardModel_Derivation.lean | verified lemma (machine-checked) | `235a5c80ad1f` |
| `E47UnverifiedSuite.lean` | Identity · docs/governance/E47UnverifiedSuite.lean | FAILS to compile: E47UnverifiedSuite.lean:50:2: error: failed to synthesize | `3738f7760ab9` |
| `E47UnverifiedSuite.v` | Identity · docs/governance/E47UnverifiedSuite.v | verified lemma (machine-checked) | `3922c9ebc84b` |
| `PersianCubic.lean` | Identity · formal/history/persian_e47/PersianCubic.lean | verified lemma (machine-checked) | `0b4a7abbff31` |
| `PersianCubic.v` | Identity · formal/history/persian_e47/PersianCubic.v | verified lemma (machine-checked) | `45481b11be63` |
| `E47Mathlib.lean` | Identity · formal/mathlib-project/E47Mathlib.lean | compiles; no named theorems (definitions/examples only) | `14bcc53144f9` |
| `P27.lean` | Identity · formal/p27/P27.lean | FAILS to compile: P27.lean:25:14: error: unknown tactic | `30b4169c98a6` |
| `P27.v` | Identity · formal/p27/P27.v | FAILS to compile: File "./P27.v", line 25, characters 32-33: | `83159ce5e5a1` |
| `P27Concrete.lean` | Identity · formal/p27/P27Concrete.lean | verified lemma (machine-checked) | `a2913220d5a9` |
| `P27Concrete.v` | Identity · formal/p27/P27Concrete.v | FAILS to compile: File "./P27Concrete.v", line 12, characters 58-61: | `1eb485a63f56` |
| `EinsteinModeSpectral.lean` | Identity · formal/superconductivity/EinsteinModeSpectral.lean | FAILS to compile: Integrals.olean' of module Mathlib.Analysis.SpecialFunctions.Integrals does not exist | `fbb96daec7c6` |
| `EinsteinModeSpectral.v` | Identity · formal/superconductivity/EinsteinModeSpectral.v | FAILS to compile: File "./EinsteinModeSpectral.v", line 34, characters 11-27: | `fb82fd48e46b` |
| `KKPR_G47_Dynamics.lean` | Identity · kkpr-g47/KKPR_G47_Dynamics.lean | FAILS to compile: KKPR_G47_Dynamics.lean:23:10: error: Tactic `rewrite` failed: Did not find an occurrence of the pattern | `73bd4dd8377f` |
| `KKPR_G47_Dynamics.v` | Identity · kkpr-g47/KKPR_G47_Dynamics.v | FAILS to compile: File "./KKPR_G47_Dynamics.v", line 30, characters 4-8: | `fde1bcf42a51` |
| `LERI_Exact.lean` | Identity · leri/formal/LERI_Exact.lean | verified lemma (machine-checked) | `f96f53bce4e2` |
| `LERI_Exact.v` | Identity · leri/formal/LERI_Exact.v | verified lemma (machine-checked) | `4874f6b50c70` |
| `NestedInvariant47to5.lean` | Identity · leri/universal-invariant/formal/NestedInvariant47to5.lean | verified lemma (machine-checked) | `6f80f2dce029` |
| `NestedInvariant47to5.v` | Identity · leri/universal-invariant/formal/NestedInvariant47to5.v | verified lemma (machine-checked) | `3a1439835e29` |
| `UniversalInvariant.lean` | Identity · leri/universal-invariant/formal/UniversalInvariant.lean | verified lemma (machine-checked) | `f49d1c33ccb9` |
| `UniversalInvariant.v` | Identity · leri/universal-invariant/formal/UniversalInvariant.v | verified lemma (machine-checked) | `68503ec3ad18` |
| `KKPEntropy.lean` | Identity · proofs/kkp-entropy-audit/KKPEntropy.lean | verified lemma (machine-checked) | `3366943a0387` |
| `KKPEntropy.v` | Identity · proofs/kkp-entropy-audit/KKPEntropy.v | verified lemma (machine-checked) | `9dd017dde2a3` |
| `Heron.lean` | Identity · proofs/kkp-r-heron/Heron.lean | FAILS to compile: Heron.lean:113:2: error: No goals to be solved | `659bd8632d07` |
| `Heron.v` | Identity · proofs/kkp-r-heron/Heron.v | verified lemma (machine-checked) | `2683758a7bba` |
| `HalfOccupancy.lean` | E47-Kartekeya · docs/emergent-spacetime/HalfOccupancy.lean | verified lemma (machine-checked) | `33de3d099339` |
| `HalfOccupancy.v` | E47-Kartekeya · docs/emergent-spacetime/HalfOccupancy.v | verified lemma (machine-checked) | `559150dd4e44` |
| `KKPSpectralBridge.lean` | E47-Kartekeya · docs/fun-with-einstein/KKPSpectralBridge.lean | verified lemma (machine-checked) | `d9d3d8df15be` |
| `KKPSpectralBridge.v` | E47-Kartekeya · docs/fun-with-einstein/KKPSpectralBridge.v | verified lemma (machine-checked) | `48c30d2e634d` |
| `U5Closure.v` | E47-Kartekeya · research/e47-qgnn/lie-closure/coq/U5Closure.v | verified lemma (machine-checked) | `f8b53762b6ab` |
| `Algebra.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Algebra.lean | verified lemma (machine-checked) | `2daead0e7be7` |
| `Bounds.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Bounds.lean | verified lemma (machine-checked) | `f97bd2ff73e1` |
| `Certificate.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Certificate.lean | verified lemma (machine-checked) | `f2b73894e451` |
| `Witness.lean` | E47-Kartekeya · research/e47/verification/kernel-residual-2026-11-20/Witness.lean | compiles; no named theorems (definitions/examples only) | `b5476ce752ea` |
| `A5Contraction.v` | E47-Kartekeya · research/omega-a5-2026-11-03/coq/A5Contraction.v | verified lemma (machine-checked) | `ed2fd8f5729e` |
| `A5Contraction.lean` | E47-Kartekeya · research/omega-a5-2026-11-03/lean/A5Contraction.lean | compiles; no named theorems (definitions/examples only) | `12adf406357f` |
| `M.v` | Genesis · results/moment-selector/algebra/M.v | verified lemma (machine-checked) | `ccd565434c31` |
| `E47BlockCasimir.lean` | Time · research/e47/clock-proofs/E47BlockCasimir.lean | compiles; no named theorems (definitions/examples only) | `6c1cf2a45102` |
| `SpinFlowBridge.lean` | Time · research/e47/clock-proofs/SpinFlowBridge.lean | verified lemma (machine-checked) | `3d2145ba9b81` |
| `SpinFlowBridge.v` | Time · research/e47/clock-proofs/SpinFlowBridge.v | verified lemma (machine-checked) | `f4ef01e40779` |
| `E47LieClosure.lean` | Drive · [Google Doc "Lean 4 modular inverse witness — E47"](https://docs.google.com/document/d/1_vl0WNwx3dE0Ibdu-RuEYHHW0aF3jF3wgeYfaK29et4/edit) | verified lemma (machine-checked) | `e3d6a0bff695` |
| `E47LieClosure.v` | Drive · [Google Doc "Coq modular inverse witness — E47"](https://docs.google.com/document/d/1hMuRUlmyK7Q0NF_OoRaoB3BfOT0sFspTKIWDIfQiy10/edit) | verified lemma (machine-checked) | `4c3555f3d034` |
| `PQC_NTT_SHOE.lean` | Drive · [Google Doc "PQC_NTT_SHOE.lean"](https://docs.google.com/document/d/1QxHrB9h4cYqwrWzv1E6EDh2czfsqrRR9MG-67UTAaSE/edit) | FAILS to compile: PQC_NTT_SHOE.lean:128:2: error: Tactic `decide` failed to reduce | `870f639cccfd` |
| `PQC_NTT_SHOE.v` | Drive · [Google Doc "PQC_NTT_SHOE.v"](https://docs.google.com/document/d/1NKKbTbYcR6s3zLfqvFy0GiUvc29UDAx6CP8aSaCQ8sc/edit) | verified lemma (machine-checked) | `01bedb0b533f` |
| `A5Contraction.lean` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) coq/ + a5_60to26/A5Contraction.lean | FAILS to compile: A5Contraction.lean:16:39: error: Tactic `rewrite` failed: Did not find an occurrence of the pattern | `60a59713aaa6` |
| `A5Contraction.v` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) coq/ + a5_60to26/A5Contraction.v | FAILS to compile: File "./A5Contraction.v", line 17, characters 16-21: | `c5afdad756a1` |
| `A5Contraction.lean` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) validation5/A5Contraction.lean | verified lemma (machine-checked) | `ca4953150cda` |
| `A5Contraction.v` | Drive · [Omega_Archive_2026-11-03.zip](https://drive.google.com/file/d/19V9t8-bNehFDs7qx49z_Ih19VqPpIVQN/view) validation5/A5Contraction.v | compiles, but the proof ends in Abort: not a proof | `1f4e3faec281` |
| `E47BuoyTransfer.v` | Drive · [E47BuoyTransfer.v](https://drive.google.com/file/d/17hWs1DbDVbkgqEN-sqAguJ4ZWHnj9dt9/view) | FAILS to compile: File "./E47BuoyTransfer.v", line 77, characters 54-57: | `892b703416ae` |
| `E47Commutant.lean` | Drive · [E47Commutant.lean](https://drive.google.com/file/d/15Fp496NHo-LpEkrrp89NAQsGpmghHfFp/view) | verified lemma (machine-checked) | `35262ca03609` |
| `E47Commutant.v` | Drive · [E47Commutant.v](https://drive.google.com/file/d/1WmyuJ2VrombPfCzrtfGBGnOUwSbUo6wU/view) | verified lemma (machine-checked) | `a0a910d82b35` |
| `E47_KKPR_Concrete.lean` | Drive · [E47_KKPR_Concrete.lean](https://drive.google.com/file/d/1m-AHb3Ejn9_Fkm0nmSdW5LmlHuW2Yyq0/view) | FAILS to compile: E47_KKPR_Concrete.lean:15:55: error: unsolved goals | `6132f5ca125a` |
| `EinsteinModeSpectral.lean` | Drive · [EinsteinModeSpectral.lean](https://drive.google.com/file/d/1BAGfSm6bwmHsk9Mv_1lKTbv7B3X4xMek/view) | FAILS to compile: Integrals.olean' of module Mathlib.Analysis.SpecialFunctions.Integrals does not exist | `3650acf2b8ba` |
| `EinsteinModeSpectral.v` | Drive · [EinsteinModeSpectral.v](https://drive.google.com/file/d/1G-dRXkp67cN8x45SbrPEszI_c7boBF8e/view) | FAILS to compile: File "./EinsteinModeSpectral.v", line 30, characters 11-27: | `bff2c7b82b8d` |
