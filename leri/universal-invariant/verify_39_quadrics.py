#!/usr/bin/env python3
"""Exact finite-Boolean validation of the 39 quadrics encoded by aes_parity.qasm.
No continuum algebraic-closure dimension, cryptographic security or hardware claim.
"""
import hashlib, json, re, sys
from collections import Counter
from pathlib import Path

NAMES=[f"x{i}" for i in range(8)]+[f"y{i}" for i in range(8)]
def parse(path):
    data=Path(path).read_text(encoding="utf-8")
    found=list(re.finditer(r"gate\s+parity(\d+)\s+[^{]*\{(.*?)\}",data,re.S))
    assert len(found)==39
    polys=[]
    for i,g in enumerate(found,1):
        assert int(g[1])==i
        body=g[2]
        terms=[]
        for m in re.finditer(r"\b(cz|z)\s+([xy][0-7])(?:,([xy][0-7]))?;",body):
            kind,a,b=m.groups()
            assert (kind=="cz")==(b is not None)
            term=1<<NAMES.index(a)
            if b: term|=1<<NAMES.index(b)
            terms.append(term)
        assert len(terms)==len(set(terms))
        polys.append((int("global phase -1 omitted" in body),terms))
    return data,polys

def eval_poly(p,z):
    constant,terms=p
    for mask in terms: constant^=int((z&mask)==mask)
    return constant

def affine_rank(points):
    basis=[0]*16
    for value in (x^points[0] for x in points):
        for bit in range(15,-1,-1):
            if value>>bit&1:
                if basis[bit]: value^=basis[bit]
                else: basis[bit]=value; break
    return sum(bool(x) for x in basis)

def anf_degrees(points,n):
    values=[None]*(1<<n)
    for z in points:
        k=(z&255) if n==8 else ((z>>1)&127)
        assert values[k] is None
        values[k]=z>>8
    assert None not in values
    for bit in range(n):
        for mask in range(1<<n):
            if mask&(1<<bit): values[mask]^=values[mask^(1<<bit)]
    return [max((k.bit_count() for k,v in enumerate(values) if v&(1<<j)),default=-1) for j in range(8)]

def main(path):
    original,polys=parse(path)
    points=[]
    lone=[0]*39
    # Every one of the 65,536 16-bit computational basis states is inspected.
    for z in range(65536):
        failures=[j for j,p in enumerate(polys) if eval_poly(p,z)]
        if not failures: points.append(z)
        elif len(failures)==1: lone[failures[0]]+=1
    assert len(points)==256 and len({z&255 for z in points})==256
    slice0=[z for z in points if not z&1]
    assert len(slice0)==128
    assert affine_rank(points)==16 and affine_rank(slice0)==15
    full_degree=anf_degrees(points,8)
    slice_degree=anf_degrees(slice0,7)
    assert full_degree==[7]*8
    assert slice_degree==[6,6,7,6,6,6,6,6]
    assert lone==[0]*39
    # A Z or CZ gate contributes (-1)^monomial. Restored global signs
    # make its joint positive-eigenphase exactly equivalent to q_i(z)=0.
    phase_check=0
    for z in range(65536):
        for p in polys:
            sign=-1 if p[0] else 1
            for term in p[1]:
                if (z&term)==term: sign=-sign
            assert sign==(1 if eval_poly(p,z)==0 else -1)
            phase_check+=1
    report={"qasm_sha256":hashlib.sha256(original.encode()).hexdigest(),
            "input_states":65536,"equations":39,"phase_checks":phase_check,
            "full_points":256,"full_affine_rank":16,
            "full_weights":dict(Counter(z.bit_count() for z in points)),
            "full_mean_weight":sum(z.bit_count() for z in points)/256,
            "full_output_ANF_degrees":full_degree,
            "x0_0_points":128,"x0_0_affine_rank":15,
            "x0_0_weights":dict(Counter(z.bit_count() for z in slice0)),
            "x0_0_mean_weight":sum(z.bit_count() for z in slice0)/128,
            "x0_0_output_ANF_degrees":slice_degree,
            "individually_point_redundant_equations":list(range(1,40)),
            "projector_rank":256,"projector_x0_0_rank":128,
            "uniform_solution_x0_probability":0.5,
            "normalized_slice_overlap":2**(-0.5),
            "scope":"Finite F2 rational-point and diagonal-statevector checks; not physical hardware, cryptography or dimension of the unaugmented ideal over F2-bar."}
    print(json.dumps(report,indent=2,sort_keys=True))
    return report
if __name__=="__main__":
    main(sys.argv[1] if len(sys.argv)>1 else Path(__file__).with_name("aes_parity.qasm"))
