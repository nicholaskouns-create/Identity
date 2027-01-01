const S=require('./mnemosyne-semantic-run.cjs');
const s=[['sux','lugal'],['akk','lugal'],['syc','ܡܠܟܐ'],['heb','מלך'],['arc','אמר רב']],R=s.map(([l,t])=>S.interpret(t,l));
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const c=S.compare(R[i],R[j]);console.log(s[i].join(':'),s[j].join(':'),c.similarity?.toFixed(2),c.shared.slice(0,3).map(x=>x.meaning).join(', '))}
// The Laplacian step, checked: weight kept, nothing negative, energy never rises; and where it ends.
const st=new Map([['king',.6],['ruler',.3],['lord',.1]]),e=[{a:'king',b:'ruler',weight:.8},{a:'ruler',b:'lord',weight:.5}];
for(const n of [1,32,2000]){const c=S.contract(st,e,n),v=[...c.state.values()];console.log(n,'steps',[...c.state].map(([k,x])=>k+' '+x.toFixed(3)).join(' '),'sum',v.reduce((a,b)=>a+b).toFixed(6),'min',Math.min(...v).toFixed(3),'energy never rises',c.energy.every((x,i)=>!i||x<=c.energy[i-1]+1e-15),'eps',c.epsilon.toFixed(3));}
for(const n of [32,2000]){const c=S.contract(st,e,n,.2),v=[...c.state.values()];console.log('anchored',n,[...c.state].map(([k,x])=>k+' '+x.toFixed(3)).join(' '),'sum',v.reduce((a,b)=>a+b).toFixed(6),'min',Math.min(...v).toFixed(3));}
const c0=S.contract(st,e,2000,0);console.log('keep=0 is the original:',[...c0.state.values()].map(x=>x.toFixed(3)).join(' '));
