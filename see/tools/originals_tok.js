const X=require(process.argv[2]);const fs=require('fs');
const o=JSON.parse(fs.readFileSync(process.argv[3]));const out={};
for(const [k,lang] of [['talmud','arc'],['etcsl','sux']]){const L=X.tongue({lang});out[k]={};
 for(const [i,s] of Object.entries(o[k])) out[k][i]=[...new Set(L.words(s).map(L.skel))];}
fs.writeFileSync(process.argv[4],JSON.stringify(out));
