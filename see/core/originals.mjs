// The Targem bridge. Kiliani's Targem tables turn Aramaic and Sumerian into English, phrase by phrase, scored both ways.
// Read in reverse, they suggest which original words an English theme word stands for. Each suggestion is a guess:
// its score is the geometric mean of the two directions' shares, and it comes with the passages that contain the word.
// Little words carry no theme; and an original word seen in fewer than five passages is too thin a guess to search by.
const SKIP=new Set("what when where which under over after before about into upon with without same stays stay there their them then than also only very much more most such this that these those have been being were will would shall should could".split(" ")),MIN=5;
const forms=w=>[w,w.replace(/ies$/,"y"),w.replace(/(es|s)$/,""),w.replace(/ing$/,""),w.replace(/ing$/,"e"),w.replace(/ed$/,""),w.replace(/d$/,"")];
export class Originals{
 constructor(d){this.note=d.note;this.t={};for(const[k,x]of Object.entries(d.tables)){const post=new Map();for(const[o,g]of Object.entries(x.post)){let s=0;post.set(o,g.map(v=>s+=v));}this.t[k]={lang:x.lang,rev:x.rev,post};}}
 static async open(get){return new Originals(await get("originals.json","json"));}
 // English words → the original words they most likely translate, with the passages that hold each one.
 lookup(table,english){const T=this.t[table];if(!T)return[];const out=[],seen=new Set();
  for(const w of english){if(w.length<3||SKIP.has(w.toLowerCase()))continue;const f=forms(w.toLowerCase()).find(x=>T.rev[x]);if(!f)continue;
   for(const[o,score]of T.rev[f]){if(seen.has(o))continue;seen.add(o);const ids=T.post.get(o)||[];if(ids.length<MIN)continue;out.push({english:w,original:o,score,passages:ids});}}
  return out;}
}
