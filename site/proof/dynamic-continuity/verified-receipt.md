# Dynamic continuity verification receipt

Source commit: 7ceef8f21034eb34c4eafe3e1f21de7ea60c1503  
Native workflow: https://github.com/nicholaskouns-create/Identity/actions/runs/47003634289  
Job: 143902734396 · conclusion: success  
Artifact: https://github.com/nicholaskouns-create/Identity/actions/runs/47003634289/artifacts/15670298129  
Artifact SHA-256 (reported by Actions): 44bd2ffcbe2764cbfb0ad9f7789a655ff9cfd61acf362c5506d2ebb7cc27edca

Lean 4.35.0 (commit eb6cafb7290e8bd5f2937522d8d804f58f02bafc), Coq 8.18.0 / OCaml 4.14.1. Native compilation and Python simulation succeeded. The following is a transcription of the observed axiom audit:

- E47Dynamic.transport, moving_idempotent, moving_intertwining, protected_transport, protected_observable: propext.
- Coq transport, moving_intertwining, protected_observable: Closed under the global context.
- Coq leakage_bound and geometric_envelope: ClassicalDedekindReals.sig_forall_dec and FunctionalExtensionality.functional_extensionality_dep.

The independently rerun Python output agrees with results.json. Source blob hash of validate.py: 9b841fccc483a8496c7a68dfb98cbfb15d7ebf92. The native proof scope is abstract function composition and scalar recurrence; not the full analytic Riesz projection theorem.

Browser archive build: https://github.com/nicholaskouns-create/Identity/actions/runs/47003634184 · success.
Permanent release: https://github.com/nicholaskouns-create/Identity/releases/tag/dynamic-proof-runtimes-7ceef8f21034
Asset size: 181300028 bytes; reported SHA-256 c1aa054879d7fbb0029867d619fa122627469f06595edd5f4b051b738e77ab33.
Archive assembly is not a successful browser compiler test. No hardware quantum execution is claimed.
