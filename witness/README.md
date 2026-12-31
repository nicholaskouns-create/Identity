# Power and land witness
Live: https://nicholaskouns-create.github.io/Identity/witness/ · Untested prototype, 31 December 2026. Not a medical device.

    node test/core.mjs && node test/apps.mjs && node test/quantum.mjs
    python3 test/attack_white_hats.py /path/to/auth-kernel
    coqc proof/AgentGuard.v

Unmodified from Identity: core/receipt-signer.js, core/merkle.js, core/disturbance.js, texas-pair.json.
Third party: core/mldsa-vendor.js (@noble/post-quantum 0.8.0, MIT).
Tested only on simulated sound, simulated phones, one real Sentinel-2 pair and a desktop browser set to phone size. Not a medical device.
