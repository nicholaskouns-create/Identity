"""Prevent the known publication transcription defects from recurring."""
from pathlib import Path
import html
p=Path(__file__).parent
for file in ('FORMALISM.md','index.html'):
    text=html.unescape((p/file).read_text())
    for exact in ('V(x) = ½(x−j)² + ½(x−l)²','∂ₓV = 2x−j−l','V(x)−V(m) = (x−m)²','− i√(r(1−r))[τ,ρ]','[ρ,τ] = 0 ⇒','0 < r < 1','r = 0 or r = 1'):
        assert exact in text,(file,exact)
    assert 'V(x) = ½(x−j)² + (x−l)²' not in text,file
print('PASS: both coefficients; stationary derivative; completed square; full commutator; commuting restriction (2 surfaces).')
