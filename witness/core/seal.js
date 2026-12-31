// Say what would count as success before looking. From Grid's sealed forecasts and the Genesis benchmark.
const enc = new TextEncoder(), hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
export const canon = (v) => (v === null || typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}');
export async function seal(claim, now = Date.now()) { const salt = hex(crypto.getRandomValues(new Uint8Array(16))); return { claim, salt, sealedAt: new Date(now).toISOString(), commitment: hex(await crypto.subtle.digest('SHA-256', enc.encode(canon({ claim, salt })))) }; }
export async function opens(s) { return s.commitment === hex(await crypto.subtle.digest('SHA-256', enc.encode(canon({ claim: s.claim, salt: s.salt })))); }
