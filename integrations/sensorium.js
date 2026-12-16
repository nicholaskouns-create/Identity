// Optional Spectral Sensorium receiving module. No network requests or automatic import.
export const profile="inertia";
function canonical(x){
 if(x===null||typeof x==="string"||typeof x==="boolean")return JSON.stringify(x);
 if(typeof x==="number"&&Number.isFinite(x))return JSON.stringify(x);
 if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";
 if(typeof x==="object"&&x!==null&&Object.getPrototypeOf(x)===Object.prototype)return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
 throw Error("Noncanonical value");
}
export async function readSensorium(file){
 if(!file||file.size>20000000)throw Error("Select a Sensorium JSON export below 20 MB");
 const p=JSON.parse(await file.text());
 if(p.data?.schema!=="sensorium-observation-v1"||p.data?.profile!==profile)throw Error("Invalid observation schema or application profile");
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonical(p.data)))),v=>v.toString(16).padStart(2,"0")).join("");
 if(hash!==p.sha256)throw Error("Observation integrity mismatch");
 // The digest provides integrity only, not authentication, provenance attestation, or truth.
 return p.data.observation;
}
export const sensoriumURL="https://nicholaskouns-create.github.io/spectral-sensorium/";
