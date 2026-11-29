# AES × KKP-R — Exact S-box constraint Hamiltonian

The source of the [interactive GitHub Pages instrument](https://nicholaskouns-create.github.io/E47-Kartekeya/interfaces/aes-spectral/) is maintained independently in E47-Kartekeya. This folder mirrors the complete mathematical dataset and executable source.

## Verified results

- 39 independent square-free quadratic GF(2) constraints in 16 Boolean variables (8 input bits, 8 output bits).
- Monomial count 137; AES-graph evaluation matrix rank 98; nullity 39.
- Exhaustive evaluation of all 65,536 assignments: 256 satisfying AES input-output pairs, 65,280 rejected assignments.
- Integer diagonal Hamiltonian H(z) = number of violated constraints; spectrum {0} union {7,8,...,34}; multiplicities in aes_spectrum.json.
- dim ker H = 256; gap 7; maximum 34; optimal stationary step 2/41 and ratio 27/41.
- Chebyshev p_n(H) = T_n((41I-2H)/27)/T_n(41/27), residual 1/T_n(41/27). The degree-28 exact polynomial projector product_{k=7}^{34}(I-H/k) has zero mathematical residual.
- 16-qubit OpenQASM **3** parity phase-oracle definitions preserve the 20 constant terms with gphase(pi). This is a circuit specification; no claim of hardware quantum execution or algorithmic AES key recovery.

## Execute

```sh
python3 aes_sbox_compile.py
python3 aes_spectrum.py
```

Note: the positive spectrum depends on the chosen GF(2) equation basis; the common solution set and kernel do not. The GRID signature feature uses browser ECDSA P-256 and is not post-quantum secure.
