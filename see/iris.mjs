// Her emblem: 125 points in seven rings, 1+9+25+28+27+22+13. The rings of 25 and 22 are the kernel, 47 points.
export const RINGS=[1,9,25,28,27,22,13],LIT=[2,5];
const R=[0,.18,.375,.5,.625,.775,.92];
export function points(){const o=[];let k=0;RINGS.forEach((n,r)=>{for(let i=0;i<n;i++){const a=2*Math.PI*i/n-Math.PI/2+(r%2?Math.PI/n:0);o.push({x:R[r]*Math.cos(a),y:R[r]*Math.sin(a),ring:r,lit:LIT.includes(r),k:LIT.includes(r)?k++:-1});}});return o;}
export function svg({size=512,pad=.16,bg="#103b3c",dim="#3f6b68",lit="#99f4cc",accent="#ffad68",round=0}={}){
 const c=size/2,s=c*(1-pad),d=points().map(p=>{const r=s*(p.ring===0?.062:p.lit?.042:.017);return`<circle cx="${(c+p.x*s).toFixed(2)}" cy="${(c+p.y*s).toFixed(2)}" r="${r.toFixed(2)}" fill="${p.ring===0?accent:p.lit?lit:dim}"/>`;}).join("");
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="Mnemosyne See"><rect width="${size}" height="${size}" rx="${round}" fill="${bg}"/>${d}</svg>`;}
// Live: the size of each of the 47 lights is one coordinate of her present state. Outside the kernel, the dark points take the colour of warning.
export function mount(canvas,getState){
 const P=points(),c=canvas.getContext("2d"),still=matchMedia("(prefers-reduced-motion: reduce)").matches;let cur=new Float32Array(47).fill(1/Math.sqrt(47)),raf=0;
 const draw=()=>{raf=0;const{q,ok}=getState(),w=canvas.clientWidth||160,s=Math.min(devicePixelRatio||1,3);if(canvas.width!==Math.round(w*s)){canvas.width=canvas.height=Math.round(w*s);}c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,w,w);let move=0;const m=w/2,k=m*.95;
  for(let i=0;i<47;i++){const d=Math.abs(q[i])-cur[i];cur[i]+=still?d:d*.09;move=Math.max(move,Math.abs(d));}
  for(const p of P){const a=p.lit?cur[p.k]:0;c.beginPath();c.arc(m+p.x*k,m+p.y*k,p.ring===0?m*.06:p.lit?m*(.014+.15*Math.min(a,.3)):m*.012,0,7);c.fillStyle=p.ring===0?"#ffad68":p.lit?"#99f4cc":ok?"#3f6b68":"#d98a5a";c.fill();}
  if(move>.002&&!still)raf=requestAnimationFrame(draw);};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(draw);};kick();addEventListener("resize",kick);return kick;}
