"""FCC × E47 spatial lift. Run with Python 3, NumPy and SciPy."""
from collections import Counter
from itertools import product
from math import comb, prod, sqrt

import numpy as np
from scipy import sparse
from scipy.sparse.linalg import expm_multiply

sites = list(product(range(5), repeat=3))
index = {site: i for i, site in enumerate(sites)}
directions = np.array([[1,0,0], [0,1,0], [0,0,1], [1,-1,0], [1,0,-1], [0,1,-1]])
n = len(sites)
eye = np.eye(n, dtype=np.int64)
lap = np.zeros_like(eye)
casimir = np.zeros_like(eye)
for col, site in enumerate(sites):
    lap[col, col] = 12
    for direction in directions:
        for sign in (-1, 1):
            dest = tuple((site + sign * direction) % 5)
            lap[index[dest], col] = -1
    # Integer ladder basis k=m+2: J+ has coefficient 4-k, J- has coefficient k.
    # C = Jz(Jz+1) + J- J+, with total generators.
    m = sum(site) - 6
    casimir[col, col] = m * (m + 1)
    for i in range(3):
        if site[i] == 4:
            continue
        raised = list(site)
        raised[i] += 1
        for j in range(3):
            if raised[j]:
                dest = raised.copy()
                dest[j] -= 1
                casimir[index[tuple(dest)], col] += (4-site[i]) * raised[j]

selector = (casimir - 6*eye) @ (casimir - 30*eye)
penalty = selector @ selector
metric = np.array([prod(1/comb(4,k) for k in site) for site in sites])
symmetric_c = casimir * np.sqrt(metric[:,None]/metric[None,:])
np.testing.assert_allclose(symmetric_c, symmetric_c.T, atol=1e-13)
spins, spin_vectors = np.linalg.eigh(symmetric_c)
c = np.rint(spins).astype(int)
np.testing.assert_allclose(spins, c, atol=1e-12)
assert Counter(c) == {0:1, 2:9, 6:25, 12:28, 20:27, 30:22, 42:13}
b = ((c-6)*(c-30))**2
assert np.min(b[b>0]) == 11664

# Each key (p,q) represents the exact number (p+q sqrt(5))/2.
levels = Counter()
for w in sites:
    residues = directions @ w % 5
    a = np.isin(residues, [1,4]).sum()
    d = np.isin(residues, [2,3]).sum()
    levels[int(5*(a+d)), int(d-a)] += 1
spectrum = sorted(((p+q*sqrt(5))/2, p, q, count) for (p,q),count in levels.items())
lam = np.repeat([v[0] for v in spectrum], [v[3] for v in spectrum])
residual = np.max(np.abs(np.linalg.eigvalsh(lap)-lam))
assert residual < 1e-12
assert spectrum[1][1:] == (15,-3,8)
assert spectrum[-1][1:] == (25,3,12)

# scipy.kronsum(B,L) uses I_space ⊗ B + L ⊗ I_internal.
D = sparse.kronsum(sparse.csr_matrix(penalty), sparse.csr_matrix(lap), format="csr")
D.eliminate_zeros()
assert D.count_nonzero() == 401875
joint = lam[:,None] + b
gap = spectrum[1][0]
assert np.sum(joint == 0) == 47
assert np.sum(joint == gap) == 376
assert np.sum(joint < 11664) == 5875

# Quantum statevector check on the invariant band, where D acts exactly as L ⊗ I.
u = np.ones(n)/sqrt(n)
v = np.exp(2j*np.pi*np.array(sites)[:,0]/5)/sqrt(n)
internal = spin_vectors[:, np.flatnonzero(c == 6)[0]]
t = 0.4
evolved = expm_multiply(-1j*t*sparse.csr_matrix(lap), (u+v)/sqrt(2))
expected = (u+np.exp(-1j*t*gap)*v)/sqrt(2)
state_error = np.linalg.norm(np.kron(evolved-expected, internal))
assert state_error < 1e-12
print("Exact FCC levels (p, q, multiplicity):", [row[1:] for row in spectrum])
print("Internal K² spectrum:", sorted(Counter(b.tolist()).items()))
print("FCC eigensolver max error:", residual)
print("D nonzeros:", D.count_nonzero(), "Kernel: 47; gap multiplicity: 376; band: 5875")
print("Quantum superposition phase check, statevector error:", state_error)
