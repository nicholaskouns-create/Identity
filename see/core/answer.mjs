// A short answer made only of sentences quoted from the passages found, each cited by number.
import {words} from "./encoder.mjs";
const junk=s=>/^[-–•*]\s|^\d+\.\s/.test(s)||/(-{3}|\|.*\||={3}|[{}<>])/.test(s)||(s.match(/\d/g)||[]).length>s.length*.3||(s.match(/[·→↗|]/g)||[]).length>1||s.split(/\s+/).length<6||!/\b(is|was|are|were|has|have|had|gives?|makes?|does|did|can|means?|holds?|grants?|sits?|runs?|shows?|keeps?|takes?|chooses?|[a-z]+(ed|es))\b/.test(s);
const AB=/\b(St|Sts|Dr|Mr|Mrs|Ms|Fr|Rev|est|ca|c|vol|no|pp|p|cf|vs|etc|i\.e|e\.g|Jr|Sr|Mt|ff)\.(?=\s)/g;
const split=t=>(t.replace(AB,"$1\u2024").match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)||[t]).map(s=>s.trim().replace(/\u2024/g,".")).filter(s=>s.length>25&&s.length<420&&!junk(s));
export function answer(q,hits){
 const Q=[...new Set(words(q).filter(w=>w.length>2||/\d/.test(w)))],df={};if(!Q.length||!hits.length)return null;
 const def=/^\s*(who|what)\b/i.test(q),P=hits.map((h,n)=>split(h.text).map((s,i)=>({s,n,i,w:new Set(words(s))}))),S=P.flat();
 for(const x of S)for(const w of x.w)df[w]=(df[w]||0)+1;
 const score=x=>{let v=0,m=0;for(const w of Q)if(x.w.has(w)){m++;v+=1+Math.log(1+S.length/df[w]);}return m?v/Math.sqrt(1+x.w.size/20)*(m/Q.length+.5)*(def&&/\b(is|was|are|were)\b/.test(x.s)?1.25:1)-x.n*.08:0;};
 const top=Math.max(...hits.map(h=>h.similarity??1),1e-6);
 // a sentence counts for more when its passage is close in meaning to the question, not only in wording
 for(const x of S)x.v=score(x)*Math.pow(Math.max(0,hits[x.n].similarity??1)/top,2);
 const best=S.filter(x=>x.v>0).sort((a,b)=>b.v-a.v)[0];if(!best||best.v<1.0)return null;
 const out=[best],next=P[best.n][best.i+1],prev=P[best.n][best.i-1];
 if(next&&(next.v>=best.v*.35||/\?["”’]?$/.test(best.s)))out.push(next);else if(prev&&prev.v>=best.v*.5)out.unshift(prev);
 else{const other=S.filter(x=>x.n!==best.n&&x.v>=best.v*.7).sort((a,b)=>b.v-a.v)[0];if(other)out.push(other);}
 return out.map(x=>({text:x.s,cite:x.n+1}));
}
