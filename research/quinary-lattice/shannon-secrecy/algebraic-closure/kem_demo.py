"""Native ML-KEM-768 + AES-256-GCM, synthetic messages only.
Requires OpenSSL 3.5+ and cryptography. No keys or ciphertexts deposited.
Not a FIPS conformance or implementation side-channel audit.
"""
import subprocess, tempfile, secrets, struct, json
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
q=8380417; d=47

def pack(x):
    if len(x)!=d or any(not 0<=a<q for a in x): raise ValueError('noncanonical coordinates')
    return struct.pack('>'+str(d)+'I',*x)
def unpack(b):
    if len(b)!=4*d: raise ValueError('length')
    x=struct.unpack('>'+str(d)+'I',b)
    if pack(x)!=b: raise ValueError('noncanonical')
    return x

def run(*args): return subprocess.check_output(['openssl',*args],stderr=subprocess.PIPE)
with tempfile.TemporaryDirectory() as p:
    p=Path(p); sk=p/'sk.pem'; pk=p/'pk.pem'; ct=p/'kem.ct'; ss=p/'ss'; rr=p/'rr'
    run('genpkey','-algorithm','ML-KEM-768','-out',str(sk)); run('pkey','-in',str(sk),'-pubout','-out',str(pk))
    cases=0; rejects=0
    for _ in range(16):
        run('pkeyutl','-encap','-pubin','-inkey',str(pk),'-out',str(ct),'-secret',str(ss)); run('pkeyutl','-decap','-inkey',str(sk),'-in',str(ct),'-secret',str(rr))
        k=ss.read_bytes(); kr=rr.read_bytes(); c=ct.read_bytes(); assert len(k)==32 and k==kr and len(c)==1088
        aad=b'E47-MLKEM768-AES256GCM-v1\x00'+c; nonce=secrets.token_bytes(12)
        m=tuple(secrets.randbelow(q) for _ in range(d)); enc=AESGCM(k).encrypt(nonce,pack(m),aad)
        assert unpack(AESGCM(kr).decrypt(nonce,enc,aad))==m; cases+=1
        for bad,ad in [(enc[:-1]+bytes([enc[-1]^1]),aad),(enc,aad[:-1]+bytes([aad[-1]^1]))]:
            try:AESGCM(kr).decrypt(nonce,bad,ad)
            except InvalidTag:rejects+=1
            else:raise AssertionError('accepted alteration')
    bad=b'\xff'*4+bytes(4*(d-1))
    try:unpack(bad)
    except ValueError: canonical_rejected=True
    else: raise AssertionError('accepted out of range coordinate')
    result={'openssl':run('version').decode().strip(),'kem':'ML-KEM-768','aead':'AES-256-GCM','round_trips':cases,'tamper_rejections':rejects,'noncanonical_rejected':canonical_rejected,'kem_ciphertext_bytes':len(c),'aead_ciphertext_and_tag_bytes':len(enc),'nonce_bytes':len(nonce),'shared_secret_bytes':len(k),'scope':'native API smoke tests, no KAT/conformance or side-channel audit; no secret values deposited'}
    print(json.dumps(result,indent=2))
    Path(__file__).with_name('kem-results.json').write_text(json.dumps(result,indent=2)+'\n')
