"""Does the ML-KEM behind this transport refuse a malformed public key? (FIPS 203, section 7.2)

Length and modulus are tested separately. Every coefficient position is set to the
boundary values; 3328 must be accepted, 3329, 3330 and 4095 refused.

  python3 kem_key_check.py [path/to/libcrypto.so.3]     needs OpenSSL 3.5+
"""
import ctypes as C, ctypes.util, json, sys
from pathlib import Path

L = C.CDLL(sys.argv[1] if sys.argv[1:] else ctypes.util.find_library("crypto"))
P = C.c_void_p
for name, res, args in (
    ("OpenSSL_version", C.c_char_p, [C.c_int]),
    ("EVP_PKEY_Q_keygen", P, [P, C.c_char_p, C.c_char_p]),
    ("EVP_PKEY_get_raw_public_key", C.c_int, [P, C.c_char_p, C.POINTER(C.c_size_t)]),
    ("EVP_PKEY_new_raw_public_key_ex", P, [P, C.c_char_p, C.c_char_p, C.c_char_p, C.c_size_t]),
    ("EVP_PKEY_CTX_new_from_pkey", P, [P, P, C.c_char_p]),
    ("EVP_PKEY_encapsulate_init", C.c_int, [P, P]),
    ("EVP_PKEY_encapsulate", C.c_int, [P, C.c_char_p, C.POINTER(C.c_size_t), C.c_char_p, C.POINTER(C.c_size_t)]),
    ("EVP_PKEY_free", None, [P]), ("EVP_PKEY_CTX_free", None, [P]), ("ERR_clear_error", None, []),
):
    f = getattr(L, name); f.restype = res; f.argtypes = args


def new_key(name):
    k = L.EVP_PKEY_Q_keygen(None, None, name); n = C.c_size_t(4096); b = C.create_string_buffer(4096)
    assert k and L.EVP_PKEY_get_raw_public_key(k, b, C.byref(n)) == 1
    L.EVP_PKEY_free(k)
    return b.raw[:n.value]


def accepted(name, ek):
    """True only when the key is loaded and an encapsulation completes."""
    k = L.EVP_PKEY_new_raw_public_key_ex(None, name, None, ek, len(ek))
    if not k:
        L.ERR_clear_error(); return False
    x = L.EVP_PKEY_CTX_new_from_pkey(None, k, None)
    ct, ss = C.create_string_buffer(4096), C.create_string_buffer(64); a, b = C.c_size_t(4096), C.c_size_t(64)
    ok = L.EVP_PKEY_encapsulate_init(x, None) == 1 and L.EVP_PKEY_encapsulate(x, ct, C.byref(a), ss, C.byref(b)) == 1
    L.EVP_PKEY_CTX_free(x); L.EVP_PKEY_free(k); L.ERR_clear_error()
    return ok


def put(ek, i, v):
    """Set 12-bit coefficient i, little-endian packing, two coefficients in three bytes."""
    b = bytearray(ek); o = i // 2 * 3; w = int.from_bytes(b[o:o + 3], "little")
    w = (w & ~(0xFFF << 12 * (i % 2))) | v << 12 * (i % 2); b[o:o + 3] = w.to_bytes(3, "little")
    return bytes(b)


out = {"openssl": L.OpenSSL_version(0).decode(), "sets": {}}
for name, k, size in ((b"ML-KEM-512", 2, 800), (b"ML-KEM-768", 3, 1184), (b"ML-KEM-1024", 4, 1568)):
    ek = new_key(name); assert len(ek) == size and accepted(name, ek)
    row = {"key_bytes": size, "positions": 256 * k}
    for v in (0, 3328, 3329, 3330, 4095):
        row[f"accepted_at_{v}"] = sum(accepted(name, put(ek, i, v)) for i in range(256 * k))
    row["accepted_wrong_length"] = [d for d in (-416, -32, -1, 1, 32, 416) if accepted(name, (ek + bytes(416))[:size + d])]
    row["pass"] = (row["accepted_at_0"] == row["accepted_at_3328"] == 256 * k
                   and row["accepted_at_3329"] == row["accepted_at_3330"] == row["accepted_at_4095"] == 0
                   and not row["accepted_wrong_length"])
    out["sets"][name.decode()] = row
out["scope"] = "public-key input check only; not a full conformance or side-channel audit"
print(json.dumps(out, indent=2))
if all(r["pass"] for r in out["sets"].values()):
    Path(__file__).with_name("kem-key-check-results.json").write_text(json.dumps(out, indent=2) + "\n")
else:
    raise SystemExit("a malformed key was accepted, or a valid one refused")
