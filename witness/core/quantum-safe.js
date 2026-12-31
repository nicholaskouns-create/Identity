// A second signature over the whole record, using the algorithms NSA's CNSA 2.0 names: ML-DSA-87 (FIPS 204) and SHA-384.
// If P-256 is ever broken, everything sealed here before then still cannot be rewritten unnoticed.
import { ml_dsa87, sha384 } from './mldsa-vendor.js';
import { canon } from './seal.js';
const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join(''), un = (s) => Uint8Array.from(s.match(/../g) || [], (x) => parseInt(x, 16)), enc = new TextEncoder(), CTX = enc.encode('power-witness checkpoint v1');
export const newSeed = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const body = (chain, at) => ({ schema: 'PW-CHECKPOINT-1', algorithm: 'ML-DSA-87', hash: 'SHA-384', entries: chain.length, record: hex(sha384(enc.encode(canon(chain)))), at });
export function checkpoint(chain, seed, now = Date.now()) { const { publicKey, secretKey } = ml_dsa87.keygen(un(seed)), b = body(chain, new Date(now).toISOString()); return { ...b, publicKey: hex(publicKey), signature: hex(ml_dsa87.sign(enc.encode(canon(b)), secretKey, { context: CTX })) }; }
export function holds(chain, c) { try { const b = body(chain, c.at); return c.schema === b.schema && c.algorithm === b.algorithm && c.entries === b.entries && c.record === b.record && ml_dsa87.verify(un(c.signature), enc.encode(canon(b)), un(c.publicKey), { context: CTX }); } catch { return false; } }
