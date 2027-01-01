// Anamnesis (from Mnemosyne): visual concept prototypes. For a concept c with example images I₁…I_N,
//   μ_c = (1/N_c) Σᵢ f(Iᵢ)
// where f is one of her eyes (pixel features, or the vision model's class probabilities in Hellinger form).
// An image is recognised as the concept whose prototype is closest (cosine). Each test leaves the image out of
// the prototype it is tested against, so an image is never recognised by a prototype it helped to make.
export const unit=v=>{let n=0;for(const x of v)n+=x*x;n=Math.sqrt(n)||1;return Array.from(v,x=>x/n);};
export const cosine=(a,b)=>{let s=0,x=0,y=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i];}return s/(Math.sqrt(x*y)||1);};
export const hellinger=p=>unit(Array.from(p,Math.sqrt));
// f(I) joined from two eyes, each normalised so neither outweighs the other.
export const joined=(pixel,probs)=>[...unit(pixel).map(x=>x/Math.SQRT2),...hellinger(probs).map(x=>x/Math.SQRT2)];

// μ_c for every concept. feats: Map id→vector; labels: Map id→concept; skip: an id left out.
export function prototypes(feats,labels,skip=null){const sum=new Map(),n=new Map();
 for(const[id,c]of labels){if(id===skip||!feats.has(id))continue;const v=feats.get(id);if(!sum.has(c)){sum.set(c,new Float64Array(v.length));n.set(c,0);}const s=sum.get(c);for(let i=0;i<v.length;i++)s[i]+=v[i];n.set(c,n.get(c)+1);}
 const P=new Map();for(const[c,s]of sum)P.set(c,{mu:Array.from(s,x=>x/n.get(c)),n:n.get(c)});return P;}
export function recognise(v,P){return[...P].map(([c,p])=>({concept:c,closeness:cosine(v,p.mu),examples:p.n})).sort((a,b)=>b.closeness-a.closeness);}

// Leave-one-out test. Returns accuracy, the two chance levels, per-concept recall and the confusions.
export function heldOut(feats,labels){const ids=[...labels.keys()].filter(i=>feats.has(i)),count=new Map();for(const i of ids)count.set(labels.get(i),(count.get(labels.get(i))||0)+1);
 let hit=0;const per=new Map(),conf=new Map(),rows=[];
 for(const id of ids){const P=prototypes(feats,labels,id),truth=labels.get(id);if(!P.has(truth)||P.get(truth).n===0)continue;const r=recognise(feats.get(id),P),got=r[0].concept;
  hit+=got===truth;const q=per.get(truth)||{n:0,right:0};q.n++;q.right+=got===truth;per.set(truth,q);if(got!==truth){const k=truth+" → "+got;conf.set(k,(conf.get(k)||0)+1);}rows.push({id,truth,got,margin:r[0].closeness-(r.find(x=>x.concept===truth)?.closeness??0)});}
 const N=rows.length,k=count.size,majority=Math.max(...count.values())/ids.length;
 return{images:N,concepts:k,accuracy:hit/N,chance_uniform:1/k,chance_majority:majority,per_concept:Object.fromEntries([...per].map(([c,q])=>[c,{images:q.n,recognised:q.right}])),confusions:[...conf].sort((a,b)=>b[1]-a[1]),rows};}

// The images least like any prototype: where her concepts do not yet reach.
export function strangest(feats,labels,k=5){return[...feats.keys()].filter(id=>labels.has(id)).map(id=>{const P=prototypes(feats,labels,id),r=recognise(feats.get(id),P);return{id,nearest:r[0].concept,closeness:r[0].closeness};}).sort((a,b)=>a.closeness-b.closeness).slice(0,k);}
