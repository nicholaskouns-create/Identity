// Local exploration of an offline, source-level comparison graph.
import {crc,words,dot} from './encoder.mjs';
const base='/E47-Kartekeya/interfaces/';
export const gallery=[
 {name:'Lucas Kilian · First Vision, 1613',path:'ars-sacra/visual-essays/',file:'ars-sacra/visual-essays/assets/kilian-1613.jpg',url:'https://www.artic.edu/artworks/51195',credit:'Art Institute of Chicago · 1944.521'},
 ...[327384,329081].map((id,i)=>({name:i?'Barley distribution · cylinder seal':'Barley and emmer · grain account',path:'baru/data/witnesses/met-'+id+'.json',file:'baru/data/images/met-'+id+'.jpg',url:'https://www.metmuseum.org/art/collection/search/'+id,credit:'The Met · 1988.433.'+(2-i)}))
].map(a=>({...a,image:base+a.file,source:base+a.path}));
export const intent=/^(?:curiositas\b|(?:please )?(?:discover|find|explore|trace|show me) (?:the |some |new |hidden |unexpected |possible |unseen |overlooked |unpublished )*(?:connections?|links?|research trails?|museum|open art|met collection)\b|what connections .*discoveries)/i;
export function checkIndex(L,g){
 if(g.stats.passages!==L.N||g.stats.index!==crc(L.m.u.join('\n')+'|'+L.m.p.map(p=>p[0]).join(',')))
  throw Error('The passage order changed. Rebuild the discovery index for this library.');
}
const source=(L,i)=>L.m.p[i][0];
const group=url=>url.replace(/^https:\/\/(github.com\/nicholaskouns-create|nicholaskouns-create.github.io)\//,'').split('/')[0];
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export function walk(L,g,start,{budget=100,seed=47,method='curiosity',temperature=.22,affinity=[]}={}){
 const rng=random(seed),seen=new Set([start]),families=new Set([group(L.m.u[start])]);
 let frontier=[...g.rows[start]],path=[];
 while(frontier.length&&seen.size<Math.min(100,budget)){
  const options=frontier.map(row=>{
   const [a,b,terms,l,e,f]=row;
   const u=source(L,b);
   const novelty=1-Math.max(0,dot(L.vector(a),L.vector(b)));
   const disagreement=1-Math.min(l,e,f)/Math.max(l,e,f);
   const proximity=(10/(10+l)+10/(10+e)+10/(10+f))/3;
   const relevance=.5*proximity+.5*(affinity[u]??0);
   const diversity=Number(!families.has(group(L.m.u[u])));
   const value=.2*novelty+.2*disagreement+.4*relevance+.2*diversity;
   return {row,u,value,novelty,disagreement,relevance,diversity};
  });
  let next;
  if(method==='lexical'||method==='encoder'){
   const k=method==='lexical'?3:4;
   next=options.reduce((a,b)=>a.row[k]<=b.row[k]?a:b);
  }else{
   const p=options.map(x=>method==='random'?1:Math.exp(x.value/temperature));
   let t=rng()*p.reduce((a,b)=>a+b,0);
   const j=p.findIndex(x=>(t-=x)<=0);
   next=options[j<0?p.length-1:j];
  }
  seen.add(next.u);families.add(group(L.m.u[next.u]));path.push(next);
  frontier=frontier.concat(g.rows[next.u]).filter(r=>!seen.has(source(L,r[1])));
 }
 return {method,count:seen.size,collections:families.size,path};
}
export async function discover(L,text){
 const g=await L.get('discovery.json','json');checkIndex(L,g);
 const topic=text.replace(intent,'').replace(/^\s*(?:about|between|in|on|for|from|:)?\s*/i,'').trim();
 const museum=/\b(museum|the met|met collection|lucas kilian|barley|seal|327384|329081|open art|tablets?|engraving)\b/i.test(text);
 const art=gallery[/seal|329081/i.test(text)?2:/met\b|barley|tablet|327384/i.test(text)?1:0];
 const explicit=text.match(/^curiositas source (\d+)$/i);
 const search=museum?art.name:topic&&!explicit?topic:'moment selection mean spread 47';
 const {s,b,y}=L.scores(search);
 let start=explicit?Number(explicit[1]):museum?L.m.u.findIndex(u=>u.endsWith(art.source)):[...s.keys()].sort((a,b)=>s[b]-s[a]).map(i=>b[i]>0?source(L,i):-1).find(j=>g.rows[j]?.length);
 if(!g.rows[start]?.length)return {kind:'discovery',empty:true,vector:y,museum};
 const id=g.rows[start][0][0];
 const topicWords=new Set(words(search).filter(w=>w.length>2));
 const query=explicit?L.vector(id):y;
 const affinity=new Float32Array(g.rows.length);
 const maxBM=Math.max(1,...b);
 const lexical=i=>explicit?0:b[i]/maxBM;
 const angle=i=>Math.max(0,Math.min(1,dot(query,L.vector(i))));
 for(let i=0;i<L.N;i++){
  const u=source(L,i);
  affinity[u]=Math.max(affinity[u],.6*angle(i)+.4*lexical(i));
 }
 const runs=['curiosity','lexical','encoder','random'].map(method=>walk(L,g,start,{method,affinity}));
 const route=runs[0].path;
 // Prefer the first hop and four more distinct hypotheses, not five near-identical results.
 const chosen=[],used=new Set();
 const paths=new Map([[start,[]]]);
 const ranked=route.map((step,i)=>{
  const [a,b]=step.row,origin=source(L,a);
  const path=paths.get(origin).concat([step]);
  paths.set(step.u,path);
  const overlap=step.row[2].filter(w=>topicWords.has(w)).length;
  const priority=.2*(angle(a)+angle(b))+.4*(lexical(a)+lexical(b))+.1*step.value+.45/path.length+.35*overlap;

  return {step,priority};
 }).sort((a,b)=>b.priority-a.priority);
 for(const {step} of ranked){
  if(step.row[2].some(w=>/^(server|build|serve|apache|licenses?|preprint|install|npm|dependencies|stylesheet|github|workflows?|uploaded|localhost|python|javascript|http|linux|jupyter|documentation|config|copyright|licensee|repositories|directory|branch|boolean)$/.test(w)))continue;
  if(step.row[2].every(w=>used.has(w))||chosen.some(x=>x.row[0]===step.row[0]||x.row[1]===step.row[0]))continue;
  chosen.push(step);step.row[2].forEach(w=>used.add(w));
  if(chosen.length>=5)break;
 }
 const cards=await Promise.all(chosen.map(async({row,u},i)=>{
  const [a,b,terms,l,e,f]=row;
  const hits=await Promise.all([a,b].map(async id=>({...L.info(id),text:await L.passage(id)})));
  const both=terms.filter(w=>hits.every(h=>words(h.text).includes(w)));
  if(both.length<2)return null;
  const [x,z]=both;
  const questions=[
   'Do “'+x+'” and “'+z+'” describe the same operation in both passages?',
   'Which assumption about “'+x+'” would fail if we transferred it to the second source?',
   'What evidence would distinguish shared terminology from a common mechanism involving “'+z+'”?',
   'Can both uses of “'+x+'” be compared with the same measurement or historical witness?',
   'Where does the analogy between these uses of “'+x+'” and “'+z+'” break down?'];
  const via=paths.get(u).slice(0,-1).map(step=>L.info(step.row[1]));
  return {first:source(L,a),via,hits,terms:both,ranks:[l,e,f],u,question:questions[i]};
 }));
 return {kind:'discovery',start,origin:L.info(id),museum,vector:query,
  cards:cards.filter(Boolean),stats:g.stats,controls:runs.map(({path,...r})=>r),
  journal:route.map(({row:[a,b,terms,l,e,f],u,...r})=>({...r,from:L.info(a),to:L.info(b),terms,ranks:[l,e,f]}))};
}
