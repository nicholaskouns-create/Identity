// Draws her visual language. Canvas and SVG only: no downloads, works offline, same picture for the same seed.
import * as S from "./core/studio.mjs";
const C={bg:"#103b3c",dim:"#3f6b68",mint:"#99f4cc",apricot:"#ffad68",paper:"#f6f4ed",ink:"#152727",rule:"#b5c0b7",quiet:"#4a5f5a",teal2:"#1d5456"};
const el=(t,c="",x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n;};
const still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS="http://www.w3.org/2000/svg",sv=(t,a={},x)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);if(x!==undefined)n.textContent=x;return n;};
function canvas(box,ratio=1){const c=el("canvas","studio-canvas");box.append(c);const fit=()=>{const w=c.clientWidth||600,s=Math.min(devicePixelRatio||1,2.5);c.width=Math.round(w*s);c.height=Math.round(w*ratio*s);const g=c.getContext("2d");g.setTransform(s,0,0,s,0,0);return{g,w,h:w*ratio};};c.style.aspectRatio=1/ratio;return{c,fit};}
function save(name,blob){const u=URL.createObjectURL(blob),a=el("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
function exports(box,name,{canvas:cv,svg,json}){const r=el("div","studio-actions");
 if(cv){const b=el("button","","Save PNG");b.onclick=()=>cv.toBlob(x=>save(name+".png",x));r.append(b);}
 if(svg){const b=el("button","","Save SVG");b.onclick=()=>save(name+".svg",new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml"}));r.append(b);}
 if(json){const b=el("button","","Save data");b.onclick=()=>save(name+".json",new Blob([JSON.stringify(json(),null,1)],{type:"application/json"}));r.append(b);}
 box.append(r);}
function frame(box,title,caption){const f=el("figure","studio");f.append(el("figcaption","",title));box.append(f);if(caption)f.after(el("p","small",caption));return f;}
const fmt=x=>x<1e-3?x.toExponential(1):x.toFixed(3);

// ---------- the 125-state cube ----------
function cube(box,spec){
 const d=S.cubeData(spec),f=frame(box,"The 125 states",null),{c,fit}=canvas(f,1);
 const bar=el("div","studio-bar"),mode=el("div","seg"),play=el("button","","Play contraction"),slide=el("input"),read=el("span","studio-read");
 const m1=el("button","","Kernel share"),m2=el("button","","Contraction");mode.append(m1,m2);slide.type="range";slide.min=0;slide.max=d.frames.length-1;slide.value=0;slide.setAttribute("aria-label","Contraction step");
 bar.append(mode,play,slide,read);f.append(bar);const spark=canvas(f,.22);
 let view="share",n=0,yaw=.7,pitch=-.42,drag=null,anim=0,t0=0;
 const P=[];for(let i=0;i<125;i++)P.push([(i/25|0)-2,((i/5|0)%5)-2,i%5-2]);
 const maxAmp=Math.max(...d.frames[0].map(Math.abs));
 function draw(){const{g,w,h}=fit(),cx=w/2,cy=h/2,sc=w*.15,cy_=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);g.fillStyle=C.bg;g.fillRect(0,0,w,h);
  const Q=P.map(([x,y,z],i)=>{const X=x*cy_-z*sy,Z=x*sy+z*cy_,Y=y*cp-Z*sp,Z2=y*sp+Z*cp,s=1/(1+Z2*.09);return{i,x:cx+X*sc*s,y:cy+Y*sc*s,z:Z2,s};}).sort((a,b)=>b.z-a.z);
  g.strokeStyle="#2b5a5a";g.lineWidth=1;const edge=(a,b)=>{const A=Q.find(q=>q.i===a),B=Q.find(q=>q.i===b);g.beginPath();g.moveTo(A.x,A.y);g.lineTo(B.x,B.y);g.stroke();};[[0,4],[0,20],[0,100],[4,24],[4,104],[20,24],[20,120],[24,124],[100,104],[100,120],[104,124],[120,124]].forEach(([a,b])=>edge(a,b));
  for(const q of Q){let v,col,r;if(view==="share"){v=d.share[q.i]/ (2/3);r=(1.6+9*v)*q.s;col=v>.02?C.mint:C.dim;g.globalAlpha=.25+.75*Math.min(1,v+.15);}else{const a=Math.abs(d.frames[n][q.i])/maxAmp,tgt=Math.abs(d.target[q.i])/maxAmp;r=(1.4+11*a)*q.s;col=Math.abs(a-tgt)<.01?C.mint:C.apricot;g.globalAlpha=.35+.65*Math.min(1,a*2);}
   g.fillStyle=col;g.beginPath();g.arc(q.x,q.y,r,0,7);g.fill();}g.globalAlpha=1;
  g.fillStyle=C.paper;g.font="13px system-ui,sans-serif";g.fillText(view==="share"?"Brightness: how much of each state lies in the kernel. The shares add up to "+d.total.toFixed(6)+".":"Step "+n+": distance to the kernel "+fmt(d.residual[n]),14,h-14);
  read.textContent=view==="share"?"":"step "+n;drawSpark();}
 function drawSpark(){const{g,w,h}=spark.fit(),L=d.residual.map(x=>Math.log10(Math.max(x,1e-16))),lo=-14,hi=.5,X=i=>8+(w-16)*i/(L.length-1),Y=v=>6+(h-18)*(hi-v)/(hi-lo);g.fillStyle=C.paper;g.fillRect(0,0,w,h);
  g.strokeStyle=C.rule;g.setLineDash([4,4]);g.beginPath();L.forEach((_,i)=>{const v=Math.log10(d.residual[0]*Math.pow(d.rate,i));i?g.lineTo(X(i),Y(Math.max(v,lo))):g.moveTo(X(i),Y(v));});g.stroke();g.setLineDash([]);
  g.strokeStyle="#07605c";g.lineWidth=2;g.beginPath();L.forEach((v,i)=>i?g.lineTo(X(i),Y(Math.max(v,lo))):g.moveTo(X(i),Y(v)));g.stroke();if(view!=="share"){g.fillStyle=C.apricot;g.beginPath();g.arc(X(n),Y(Math.max(L[n],lo)),4,0,7);g.fill();}
  g.fillStyle=C.quiet;g.font="12px system-ui,sans-serif";g.fillText("distance to the kernel, log scale · dashed: the (15/17)ⁿ bound",10,h-3);}
 const setView=v=>{view=v;m1.setAttribute("aria-pressed",v==="share");m2.setAttribute("aria-pressed",v!=="share");draw();};
 m1.onclick=()=>setView("share");m2.onclick=()=>setView("contract");slide.oninput=()=>{n=+slide.value;if(view==="share")setView("contract");else draw();};
 play.onclick=()=>{setView("contract");if(still()){n=d.frames.length-1;slide.value=n;draw();return;}cancelAnimationFrame(anim);n=0;t0=performance.now();const go=t=>{n=Math.max(0,Math.min(d.frames.length-1,Math.floor((t-t0)/28)));slide.value=n;draw();if(n<d.frames.length-1)anim=requestAnimationFrame(go);};anim=requestAnimationFrame(go);};
 c.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};c.setPointerCapture(e.pointerId);};c.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.01;pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag.y)*.01));drag={x:e.clientX,y:e.clientY};draw();};c.onpointerup=()=>drag=null;c.setAttribute("role","img");c.setAttribute("aria-label","The 125 states of three spin-2 systems drawn as a 5 by 5 by 5 cube. Drag to turn it.");c.style.touchAction="none";
 setView("share");if(spec.play)setTimeout(()=>play.click(),400);exports(box,"mnemosyne-cube",{canvas:c,json:()=>({spec,kernel_share:d.share,total:d.total,residual:d.residual,rate:"15/17",step:"1/99144"})});
 box.append(el("p","small","Each point is a state |m₁,m₂,m₃⟩. Its brightness is how much of it lies in the 47-dimensional kernel, from none (the corners, which are pure J = 6) to two thirds. Drag to turn the cube. Contraction starts from a random state and applies I − K²/99144 once a step."));
 addEventListener("resize",draw);}

// ---------- the spectrum ----------
function spectrum(box){
 const d=S.spectrumData(),f=frame(box,"The seven levels"),W=640,H=330,s=sv("svg",{viewBox:`0 0 ${W} ${H}`,role:"img","aria-label":"Bar chart of the seven Casimir levels. Levels 6 and 30 hold 25 and 22 states, 47 in all."});
 s.append(sv("rect",{width:W,height:H,fill:C.paper}));const LV=d.levels.map(x=>x.level),X=l=>{let i=0;while(i<LV.length-2&&l>LV[i+1])i++;const a=LV[i],b=LV[i+1];return 70+(W-120)*(i+(l-a)/(b-a))/(LV.length-1);},base=250,top=40,hmax=Math.max(...d.levels.map(x=>x.dim));
 s.append(sv("line",{x1:40,x2:W-20,y1:base,y2:base,stroke:C.rule}));
 for(const[x,lab]of[[d.mean,"mean 18"],[d.roots[0],"−1 sd"],[d.roots[1],"+1 sd"]]){s.append(sv("line",{x1:X(x),x2:X(x),y1:top-14,y2:base,stroke:x===d.mean?C.ink:"#07605c","stroke-dasharray":"4 4"}));s.append(sv("text",{x:X(x),y:top-18,"text-anchor":"middle","font-size":12,fill:C.quiet,"font-family":"system-ui,sans-serif"},lab));}
 for(const l of d.levels){const on=l.K===0,hh=(base-top)*l.dim/hmax,x=X(l.level);const r=sv("rect",{x:x-17,y:base-hh,width:34,height:hh,rx:4,fill:on?"#2a8f7b":C.rule});s.append(r);
  s.append(sv("text",{x,y:base-hh-6,"text-anchor":"middle","font-size":14,fill:C.ink,"font-family":"Georgia,serif"},String(l.dim)));s.append(sv("text",{x,y:base+18,"text-anchor":"middle","font-size":13,fill:C.ink,"font-family":"system-ui,sans-serif"},String(l.level)));s.append(sv("text",{x,y:base+34,"text-anchor":"middle","font-size":11,fill:C.quiet,"font-family":"system-ui,sans-serif"},l.copies+" × "+(2*l.J+1)));s.append(sv("text",{x,y:base+50,"text-anchor":"middle","font-size":11,fill:on?"#07605c":C.quiet,"font-family":"system-ui,sans-serif"},"K = "+l.K));}
 s.append(sv("text",{x:20,y:H-10,"font-size":12,fill:C.quiet,"font-family":"system-ui,sans-serif"},"Casimir level · copies × dimension · value of K = (C − 6)(C − 30). Kernel: "+d.kernel+" of "+d.states+" states."));
 f.append(s);exports(box,"mnemosyne-spectrum",{svg:s,json:()=>d});
 box.append(el("p","small","Counted just now from the spin states, not typed in. Mean "+d.mean+", standard deviation "+d.spread+". The two levels one deviation from the mean, 6 and 30, hold "+d.kernel+" states."));}

// ---------- her own state ----------
function mirror(box,ctx){
 const f=frame(box,"Mnemosyne Mirror"),{c,fit}=canvas(f,.8);
 const draw=()=>{const d=S.mirrorData(ctx.vector()),{g,w,h}=fit();g.fillStyle=C.bg;g.fillRect(0,0,w,h);const pad=16,bw=(w-2*pad)/47,mid=h*.27,amp=Math.max(...d.coords.map(Math.abs))||1;
  g.fillStyle=C.paper;g.font="12px system-ui,sans-serif";g.fillText("Her 47 coordinates",pad,18);
  d.coords.forEach((v,i)=>{const hh=(h*.18)*Math.abs(v)/amp;g.fillStyle=v>=0?C.mint:C.apricot;g.fillRect(pad+i*bw+1,v>=0?mid-hh:mid,Math.max(1,bw-2),hh);});
  g.fillStyle=C.paper;g.fillText("The same state in the 125 states, in five slices",pad,h*.53);const cs=Math.min((w-2*pad-4*12)/25,h*.06),ca=Math.max(...d.carrier.map(Math.abs))||1;
  for(let s=0;s<5;s++)for(let y=0;y<5;y++)for(let x=0;x<5;x++){const i=s*25+y*5+x,a=Math.abs(d.carrier[i])/ca;g.fillStyle=`rgba(153,244,204,${.08+.92*a})`;g.fillRect(pad+s*(5*cs+12)+x*cs,h*.56+y*cs,cs-1.5,cs-1.5);}
  const ey=h*.56+5*cs+26;g.fillStyle=C.paper;g.fillText("Energy by level",pad,ey);d.sectors.forEach((x,i)=>{const bx=pad+i*((w-2*pad)/7);g.fillStyle=C.teal2;g.fillRect(bx,ey+8,(w-2*pad)/7-8,10);g.fillStyle=x.energy>1e-6?C.mint:C.dim;g.fillRect(bx,ey+8,((w-2*pad)/7-8)*x.energy,10);g.fillStyle=x.energy>1e-6?C.paper:"#8fb3ad";g.font="11px system-ui,sans-serif";g.fillText(String(x.level),bx,ey+32);if(x.energy>1e-6){g.font="600 11px system-ui,sans-serif";g.fillText(Math.round(100*x.energy)+"%",bx,ey+46);}g.font="12px system-ui,sans-serif";});
  read.textContent="Distance from the kernel "+d.residual.toExponential(1)+" · learned from "+ctx.learned()+" marked passages · state "+ctx.state();};
 const read=el("p","small");const b=el("button","","Refresh");b.onclick=draw;const bar=el("div","studio-bar");bar.append(b);f.append(bar);box.append(read);draw();ctx.onChange?.(draw);
 exports(box,"mnemosyne-mirror",{canvas:c,json:()=>S.mirrorData(ctx.vector())});
 box.append(el("p","small","This is her working state after your last question: 47 numbers, the same vector spread over the 125 states, and its energy by level. All of it sits at 6 and 30, the kernel. It changes with each question you ask."));}

// ---------- a map of passages ----------
const hue=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return["#99f4cc","#ffad68","#a9c7ff","#f2a0c4","#e6e28a","#9fe0f0","#c4b2ff","#ffc9a3"][h%8];};
function map(box,r){
 const d=S.mapData(r.hits,r.vectors),f=frame(box,"Passages on “"+r.topic+"”"),{c,fit}=canvas(f,.72),info=el("p","small studio-read","Tap a point to see its passage.");f.append(info);let pick=-1,pts=[];
 const draw=()=>{const{g,w,h}=fit(),X=x=>w/2+x*w*.42,Y=y=>h/2+y*h*.4;g.fillStyle=C.bg;g.fillRect(0,0,w,h);
  for(const e of d.edges){const A=d.nodes[e.a],B=d.nodes[e.b];g.strokeStyle=`rgba(153,244,204,${(e.w-d.threshold)/(1-d.threshold)*.7+.1})`;g.lineWidth=1+2*(e.w-d.threshold)/(1-d.threshold);g.beginPath();g.moveTo(X(A.x),Y(A.y));g.lineTo(X(B.x),Y(B.y));g.stroke();}
  pts=d.nodes.map((n,i)=>{const x=X(n.x),y=Y(n.y),rad=i===pick?15:12;g.fillStyle=hue(n.group);g.beginPath();g.arc(x,y,rad,0,7);g.fill();if(i===pick){g.strokeStyle=C.paper;g.lineWidth=2;g.stroke();}g.fillStyle=C.ink;g.font="600 11px system-ui,sans-serif";g.textAlign="center";g.fillText(String(n.rank),x,y+4);return{x,y};});g.textAlign="left";};
 c.onclick=e=>{const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=-1,bd=30;pts.forEach((p,i)=>{const dd=Math.hypot(p.x-x,p.y-y);if(dd<bd){bd=dd;best=i;}});if(best<0)return;pick=best;draw();const n=d.nodes[best],a=el("a","",n.title+(n.heading&&n.heading!==n.title?", “"+n.heading+"”":""));a.href=n.url;info.replaceChildren(el("span","num",String(n.rank)),a);};
 c.setAttribute("role","img");c.setAttribute("aria-label","A network of "+d.nodes.length+" passages; lines join passages close in meaning.");draw();addEventListener("resize",draw);
 const list=el("ol","studio-list");d.nodes.forEach(n=>{const li=el("li"),a=el("a","",n.title);a.href=n.url;li.append(a);list.append(li);});const det=el("details");det.append(el("summary","","All "+d.nodes.length+" passages"),list);box.append(det);
 exports(box,"mnemosyne-map",{canvas:c,json:()=>({topic:r.topic,...d})});
 box.append(el("p","small","Colours mark sources. A line means two passages are close in her 47-number space. That is a likeness of wording and topic, not evidence that they agree or share assumptions."));}

// ---------- the grid forecast ----------
function forecast(box,r){
 const d=S.forecastData(r.out),f=frame(box,"California demand: forecasts against what happened"),W=640,H=360,s=sv("svg",{viewBox:`0 0 ${W} ${H}`,role:"img","aria-label":"Line chart of observed demand and two forecasts over the test hours, with residual bars."});
 s.append(sv("rect",{width:W,height:H,fill:C.paper}));const F=d.folds,all=F.flatMap(x=>[x.actual,x.trained,x.untrained]),lo=Math.min(...all),hi=Math.max(...all),X=i=>56+(W-80)*i/Math.max(1,F.length-1),Y=v=>24+190*(hi-v)/(hi-lo||1);
 for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3;s.append(sv("line",{x1:56,x2:W-24,y1:Y(v),y2:Y(v),stroke:"#e0e4da"}));s.append(sv("text",{x:50,y:Y(v)+4,"text-anchor":"end","font-size":11,fill:C.quiet,"font-family":"system-ui,sans-serif"},Math.round(v/1000)+"k"));}
 const line=(key,col,dash)=>{const p=sv("path",{d:F.map((x,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(x[key]).toFixed(1)).join(" "),fill:"none",stroke:col,"stroke-width":2.5,"stroke-dasharray":dash||"","class":"studio-draw"});s.append(p);F.forEach((x,i)=>s.append(sv("circle",{cx:X(i),cy:Y(x[key]),r:3.5,fill:col})));};
 line("untrained",C.apricot,"6 4");line("trained","#07605c");line("actual",C.ink);
 const rb=300,rs=40/Math.max(...F.flatMap(x=>[Math.abs(x.trained-x.actual),Math.abs(x.untrained-x.actual)]),1);s.append(sv("line",{x1:56,x2:W-24,y1:rb,y2:rb,stroke:C.rule}));
 F.forEach((x,i)=>{for(const[key,col,o]of[["untrained",C.apricot,-5],["trained","#07605c",5]]){const e=x[key]-x.actual;s.append(sv("rect",{x:X(i)+o-4,y:e>0?rb-e*rs:rb,width:8,height:Math.abs(e)*rs,fill:col}));}});
 s.append(sv("text",{x:56,y:rb-48,"font-size":12,fill:C.quiet,"font-family":"system-ui,sans-serif"},"Error each hour (forecast minus observed)"));
 [["Observed",C.ink],["Trained here · "+Math.round(d.rmse.trained)+" MW error","#07605c"],["Untrained · "+Math.round(d.rmse.untrained)+" MW",C.apricot]].forEach(([t,col],i)=>{s.append(sv("rect",{x:56+i*200,y:H-18,width:12,height:4,fill:col}));s.append(sv("text",{x:74+i*200,y:H-13,"font-size":11,fill:C.ink,"font-family":"system-ui,sans-serif"},t));});
 f.append(s);exports(box,"mnemosyne-forecast",{svg:s,json:()=>d});
 box.append(el("p","small","Trained in your browser from "+d.scored+" scored hours, then tested on "+F.length+" later hours it hadn’t seen. A research forecast of aggregate demand; it controls nothing on the grid."));}

export function render(box,r,ctx){const s=r.spec.render;if(s==="spectral_cube")cube(box,r.spec);else if(s==="spectrum")spectrum(box);else if(s==="mirror")mirror(box,ctx);else if(s==="knowledge_map")map(box,r);else if(s==="forecast_chart")forecast(box,r);}
