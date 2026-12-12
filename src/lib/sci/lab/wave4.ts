import {type Study,near,solveODE} from "./core.ts";
export const fourth:Study[]=[
  {
    id:"2017-09-39",wave:4,diagram:"dual",family:"Well hydraulics",
    heading:"Lagged inflow through a leaky bed",labels:["Leaky layer","Drawdown mode"],
    controls:[["Flux lag","",0,4,0.1,2],["Leakance","",0,2,0.1,0.5]],
    acts:["Withdraw","Leakage","Balance"],story:[
      "A unit withdrawal lowers head in the pumped layer. Leakage follows the head difference.",
      "Radial inflow responds with a delay. At the same instant, vertical leakage can already support the well.",
      "Set the flux lag to zero. The mode follows the instantaneous reference under the same leakance."
    ],
    math:"s′ = 1 − u − Ls,   τu′ = s − u",
    scope:"One radial mode of a leaky confined aquifer with unit lateral conductance, fixed source head and zero gradient lag. The comparison removes flux memory only.",
    scale:"Scaled storage = 1 · u is inward radial flow",
    legend:["Lagged","Darcy"],metric:"Scaled drop",unit:"",axis:"Time (scaled)",end:14,
    solve(q,L){
      const exact=(t:number)=>(1-Math.exp(-14*t*(1+L)))/(1+L);
      const u=q?solveODE([0,0],14,([s,v])=>[1-v-L*s,(s-v)/q]):null;
      return {pair:t=>[u?u(0,t):exact(t),exact(t)]};
    },
    verify:f=>near(...f(0,1).pair(.4))&&near(f(0,0).pair(1)[0],1-Math.exp(-14))
  },
  {
    id:"2017-06-40",wave:4,diagram:"dual",family:"Well hydraulics",
    heading:"Drainage above a fixed-head well",labels:["Vadose layer","Well discharge"],
    controls:[["Gardner α","/m",0,3,0.1,1.5],["Leakance","",0,1,0.05,0.25]],
    acts:["Head step","Drainage","Leakage"],story:[
      "The well fixes the head drop at one. The upper store drains into the pumped layer.",
      "Increasing suction reduces conductance through the vadose zone. Compare discharge with the disconnected limit.",
      "The finite upper store empties. Leakage from below continues to support the well."
    ],
    math:"K / Ks = exp(−αd),   Q = 1 − s",
    scope:"One finite-volume cell per store, fixed 1 m representative suction, unit well conductance and linearized upper storage. The lower aquifer maintains its initial head. This isolates the Gardner dependence without solving the full Richards equation.",
    scale:"Upper capacity = 3 · Lower layer supplies Ls",
    legend:["Coupled","No vadose"],metric:"Well rate",unit:"",axis:"Time (scaled)",end:14,
    solve(alpha,L){
      const g=Math.exp(-alpha);
      const u=solveODE([0,0],14,([s,z])=>[1-s-L*s-g*(s-z),g*(s-z)/3]);
      return {pair:t=>[1-u(0,t),1-(1-Math.exp(-14*t*(1+L)))/(1+L)]};
    },
    verify:f=>near(...f(1,.2).pair(0))&&f(0,0).pair(.2)[0]>f(3,0).pair(.2)[0]
  },
  {
    id:"2021-07-33",wave:4,diagram:"dual",family:"Well hydraulics",
    heading:"Transfer between fractures and blocks",labels:["Pore systems","Fracture drop"],
    controls:[["Nonlinear share","",0,1,0.05,0.7],["Transfer rate","",0.1,2,0.1,0.4]],
    acts:["Fracture","Transfer","Compare"],story:[
      "A withdrawal step acts on the fractures. Matrix blocks exchange water with them locally.",
      "Blend the linear head difference with the quadratic endpoint. The matrix response feeds back on fracture head.",
      "Compare equal inputs. Set the nonlinear share to zero to recover linear exchange."
    ],
    math:"J = g [(1 − w)(f − m) + w(f² − m²)/m]",
    scope:"Two-store illustration of the linear and nonlinear endpoints with an interpolated flux. Both drops start at one to keep the denominator positive. A fixed source feeds the fracture through a linear leakage term. No site fit is performed.",
    scale:"Fracture capacity 1 · Matrix capacity 4 · Leakage 0.2 f",
    legend:["Weighted","Linear"],metric:"Fracture drop",unit:"",axis:"Time (scaled)",end:10,
    solve(w,g){
      const run=(p:number)=>solveODE([1,1],10,([f,m])=>{
        const J=g*((1-p)*(f-m)+p*(f*f-m*m)/m);
        return [1-.2*f-J,J/4];
      });
      const u=run(w),r=run(0);return {pair:t=>[u(0,t),r(0,t)]};
    },
    verify:f=>near(...f(0,1).pair(.5))&&f(1,.3).pair(.1)[0]<f(0,.3).pair(.1)[0]
  },
  {
    id:"2025-08-7",wave:4,diagram:"river",family:"Stream exchange",
    heading:"A stream that responds late",labels:["Changing stage","Stream capture"],
    controls:[["Channel width","",0.5,6,0.1,2],["Exchange lag","",0,1,0.1,0.6]],
    acts:["Pump","Delay","Stage"],story:[
      "Pumping lowers groundwater head next to a stream. The channel has a finite volume of stored water.",
      "A delayed exchange flux draws down the channel. Increasing width increases the volume available per unit stage change.",
      "Compare capture with instantaneous exchange in the same finite channel."
    ],
    math:"s′ = 1 − q,   W r′ = q,   τq′ = s − r − q",
    scope:"Lumped linearized unconfined aquifer and rectangular reach. Channel width sets its storage under unit length. The first-order response time acts on bed flux. No upstream inflow, downstream routing or spatial well solution.",
    scale:"Unit bed conductance · q is the fraction of pumping met by the stream",
    legend:["Delayed","Instant"],metric:"Capture",unit:"",axis:"Time (scaled)",end:9,
    solve(W,q){
      const k=1+1/W,ref=(t:number)=>(1-Math.exp(-k*9*t))/k;
      const u=q?solveODE([0,0,0],9,([s,r,v])=>[1-v,v/W,(s-r-v)/q]):null;
      return {pair:t=>[u?u(2,t):ref(t),ref(t)]};
    },
    verify:f=>near(...f(3,0).pair(.6))&&near(f(1,.1).pair(1)[0],.5,.001)
  },
  {
    id:"2024-06-20",wave:4,diagram:"river",family:"Stream exchange",
    heading:"Drawing down a finite channel",labels:["River storage","Stage decline"],
    controls:[["Bed conductance","",0.1,2,0.1,0.8],["Storage ratio","",0.5,8,0.5,3]],
    acts:["Head loss","Bed flux","Storage"],story:[
      "Pumping first lowers head in the confined layer. The river responds through the bed.",
      "A finite channel loses water. The difference between the two traces determines the leakage rate.",
      "Increase channel storage. More water must leave the channel for the same fall in stage."
    ],
    math:"q = G(s − r),   Cr r′ = q",
    scope:"Two well-mixed storage cells reproduce the coupled mass balances. A unit step withdraws water from the aquifer. The river has no external inflow. Horizontal propagation and penetration geometry are omitted.",
    scale:"Caq = 1 · Integrated balance s + Cr r = t",
    legend:["Stream","Aquifer"],metric:"Stage drop",unit:"",axis:"Time (scaled)",end:12,
    solve(g,C){return {pair:t=>{
      const d=(1-Math.exp(-12*t*g*(1+1/C)))/(g*(1+1/C)),r=(12*t-d)/(1+C);
      return [r,r+d];
    }};},
    verify:f=>near(f(1,3).pair(.5)[0]*3+f(1,3).pair(.5)[1],6)
  },
  {
    id:"2020-03-35",wave:4,diagram:"river",family:"Stream exchange",
    heading:"How much water leaves the streambed?",labels:["Bed storage","Water budget"],
    controls:[["Leakance","",0.2,2,0.1,0.8],["Bed storage","",0,4,0.1,1.8]],
    acts:["Step","Storage","Leakage"],story:[
      "A fixed-stage stream supplies a pumped aquifer through a bed that also stores water.",
      "Bed storage initially supplies part of the flow. The channel contribution increases as the head difference grows.",
      "The two contributions add to the pumping rate. With no bed storage, only channel leakage remains."
    ],
    math:"1 = Gs + (1 + Cb)s′",
    scope:"Single-mode lagging Robin balance with transfer Gs and storage Cb s′. The second curve combines release from the bed and aquifer. The channel stays at constant stage. The comparison is a budget, not an explicit two-zone simulation.",
    scale:"Aquifer storage = 1 · Total withdrawal = 1",
    legend:["Channel","Storage"],metric:"Depletion",unit:"",axis:"Time (scaled)",end:12,
    solve(g,C){return {pair:t=>{const z=Math.exp(-g*12*t/(1+C));return [1-z,z]}};},
    verify:f=>near(f(.3,2).pair(.23).reduce((x,y)=>x+y),1)&&near(f(2,1).pair(0)[0],0)
  }
];
