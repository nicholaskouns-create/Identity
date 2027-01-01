// What she keeps on this device: a signing key that cannot be copied out, a hash-chained ledger, and what she has learned.
const DB="mnemosyne-see";
const open=()=>new Promise((y,n)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error);});
const mem=new Map();
async function tx(mode,f){const d=await open();return new Promise((y,n)=>{const t=d.transaction("kv",mode),q=f(t.objectStore("kv"));t.oncomplete=()=>{d.close();y(q?.result);};t.onerror=t.onabort=()=>{d.close();n(t.error);};});}
export const get=async k=>{try{return(await tx("readonly",s=>s.get(k)))??mem.get(k);}catch{return mem.get(k);}};
export const put=async(k,v)=>{mem.set(k,v);try{await tx("readwrite",s=>s.put(v,k));return true;}catch{return false;}};
export const wipe=async()=>{mem.clear();try{await tx("readwrite",s=>s.clear());}catch{}};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
export const sha=async t=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)));
export async function key(){let k=await get("key");if(k?.privateKey)return k;const p=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},false,["sign","verify"]),j=await crypto.subtle.exportKey("jwk",p.publicKey),pub={crv:j.crv,kty:j.kty,x:j.x,y:j.y};k={privateKey:p.privateKey,publicKey:p.publicKey,pub,fingerprint:await sha(JSON.stringify(pub))};await put("key",k);return k;}
export async function sign(text){const k=await key(),s=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},k.privateKey,new TextEncoder().encode(text));return{signature:btoa(String.fromCharCode(...new Uint8Array(s))),public_key:k.pub,fingerprint:k.fingerprint};}
let chain=Promise.resolve();
export const record=e=>chain=chain.then(async()=>{const L=(await get("ledger"))||[],prev=L.at(-1)?.hash||"0".repeat(64),body={n:(L.at(-1)?.n||0)+1,at:new Date().toISOString(),...e,prev};L.push({...body,hash:await sha(JSON.stringify(body))});await put("ledger",L.slice(-500));return L;}).catch(()=>{});
export async function check(L){for(let i=0;i<L.length;i++){const{hash,...b}=L[i];if(await sha(JSON.stringify(b))!==hash||(i&&b.prev!==L[i-1].hash))return false;}return true;}
