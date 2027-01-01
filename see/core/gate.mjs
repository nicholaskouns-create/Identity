// The Ωₑ gate: every rescue of the runtime state carries a certificate that anyone can recheck.
// Γ = I − K²/99144 keeps the 47-dimensional kernel fixed and shrinks every other level by at most 15/17 a step,
// because |1 − K(l)²/99144| ≤ 15/17 on the five other levels (equality at K = −108 and K = 432).
// So after n steps ‖Γⁿx − Px‖ ≤ (15/17)ⁿ ‖x − Px‖. The certificate states both sides and whether the first is within the second.
// (Grok's version of this bound left out the factor ‖x − Px‖; with it the bound is exact.)
import {STATES as N,project,applyK,norm,STEP,RATE,DIM,residual} from "./kernel.mjs";
export function certify(x,n){const P=project(x),y=Float64Array.from(x);for(let k=0;k<n;k++){const z=applyK(applyK(y));for(let i=0;i<N;i++)y[i]-=STEP*z[i];}
 const d=new Float64Array(N),off=new Float64Array(N);for(let i=0;i<N;i++){d[i]=y[i]-P[i];off[i]=x[i]-P[i];}
 const gap=norm(d),bound=RATE**n*norm(off);return{steps:n,residual:gap,bound,holds:gap<=bound*(1+1e-9)+1e-12,rank:DIM,rankHolds:DIM===47,vector:y};}
// One pass of the cycle Σ → Γ → Λ → Ψ → Ωₑ → α. Σ is the state; Γ contracts it; Λ projects onto the kernel; Ψ scores it by its
// kernel residual; Ωₑ accepts it only if the score is within θ and the certificate holds, and otherwise returns to the last
// certified state; α records what was decided.
export function gate(x,{theta=1e-6,baseline,steps}={}){const finite=x.every(Number.isFinite),off=finite?norm(x.map((v,i)=>v-project(x)[i])):Infinity;
 const n=steps??(finite&&off>0?Math.min(600,Math.max(1,Math.ceil(Math.log(theta*1e-3/off)/Math.log(RATE)))):0);
 const c=finite?certify(x,n):null,score=c?residual(c.vector):Infinity,pass=!!c&&c.holds&&c.rankHolds&&score<=theta&&norm(c.vector)>0;
 return{pass,score,theta,certificate:c&&{steps:c.steps,residual:c.residual,bound:c.bound,holds:c.holds,rank:c.rank},vector:pass?c.vector:baseline||null,reset:!pass};}
