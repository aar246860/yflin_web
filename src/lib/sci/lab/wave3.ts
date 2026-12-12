import {type Study,near,pi,solveODE} from "./core.ts";
// Positive root of aQ + bQ² = H, including the linear limit.
const rate=(a:number,b:number,h:number)=>2*h/(a+Math.sqrt(a*a+4*b*h));
export const third:Study[]=[
  {
    id:"2024-09-16",wave:3,diagram:"skin",family:"Well hydraulics",
    heading:"Where does the pumped water come from?",labels:["Well section","Flow partition"],
    controls:[["Skin storage","m²",0,5,0.1,2.8],["Withdrawal","L/s",1,5,0.1,3]],
    acts:["Storage","Inflow","Balance"],story:[
      "At startup, the well and thin annulus supply water from storage.",
      "Head remains continuous. The extra storage releases water, so radial discharge differs on opposite sides of the skin.",
      "As head change slows, the formation supplies almost the entire withdrawal. Remove skin storage to recover the reference."
    ],
    math:"(Cw + Cs) ds/dt = Q − Gs",
    scope:"A uniform, highly conductive thin skin shares one head with the well. A lumped formation conductance replaces radial diffusion. The two traces show formation inflow with and without annular storage.",
    scale:"Cw = 1 m² · G = 0.2 m²/s · Pumping step at t = 0",
    legend:["With skin","No skin"],metric:"Inflow",unit:"L/s",axis:"Time (s)",end:90,
    solve(C,Q){return {pair:t=>[Q*(1-Math.exp(-18*t/(1+C))),Q*(1-Math.exp(-18*t))]};},
    verify:f=>near(...f(0,2).pair(.15))&&f(3,3).pair(.12)[0]<f(0,3).pair(.12)[0]
  },
  {
    id:"2024-09-17",wave:3,diagram:"skin",family:"Well hydraulics",
    heading:"Flow along a conductive screen",labels:["Partial screen","Flux contrast"],
    controls:[["Axial transfer","",0,4,0.1,1.3],["Storage","",0.5,4,0.1,2]],
    acts:["Screen","Exchange","Bypass"],story:[
      "One screen interval is pumped while the adjacent interval is blank.",
      "Rapid flow along the thin skin transfers water from the blank interval to the screen.",
      "Compare the two radial inflows. Their sum approaches the withdrawal as the storage terms decay."
    ],
    math:"C dsᵢ/dt = Qᵢ − sᵢ + g(sⱼ − sᵢ)",
    scope:"Two equal vertical cells represent a thin conductive skin with continuous local head. One cell is pumped at unit rate. Unit radial conductance and symmetric axial exchange reduce the interface balance to two modes.",
    scale:"Dimensionless time and flows · Total extraction = 1",
    legend:["Screened","Blank"],metric:"Screen inflow",unit:"",axis:"Time (scaled)",end:12,
    solve(g,C){return {pair:t=>{
      const sum=1-Math.exp(-12*t/C),diff=(1-Math.exp(-(1+2*g)*12*t/C))/(1+2*g);
      return [(sum+diff)/2,(sum-diff)/2];
    }};},
    verify:f=>near(f(0,1).pair(1)[1],0)&&near(f(2,1).pair(.5).reduce((a,b)=>a+b),1-Math.exp(-6))
  },
  {
    id:"2022-03-32",wave:3,diagram:"skin",family:"Well hydraulics",
    heading:"A slug test with screen losses",labels:["Test well","Residual head"],
    controls:[["Skin loss","",0,3,0.1,0.6],["Quadratic loss","",0,8,0.2,4]],
    acts:["Displace","Dissipate","Recover"],story:[
      "An initial displacement raises water in the well. The aquifer receives outflow as the column falls.",
      "A quadratic screen loss opposes high flow most strongly near the start.",
      "As flow declines the linear resistance dominates. Remove the quadratic loss to match the dashed trace."
    ],
    math:"−dH/dt = Q,   H = (1 + S)Q + βQ²",
    scope:"Normalized well storage coupled to a quasi-steady formation resistance. A positive initial displacement keeps flow outward. The model isolates screen losses and omits aquifer memory.",
    scale:"Initial head = 1 · Unit well storage · S = linear skin loss",
    legend:["Forchheimer","Linear"],metric:"Residual head",unit:"",axis:"Time (scaled)",end:10,
    solve(S,b){const a=1+S,u=solveODE([1],10,([h])=>[-rate(a,b,h)]);
      return {pair:t=>[u(0,t),Math.exp(-10*t/a)]};},
    verify:f=>near(...f(.5,0).pair(.65))&&f(0,8).pair(.1)[0]>Math.exp(-1)
  },
  {
    id:"2020-02-36",wave:3,diagram:"skin",family:"Well hydraulics",
    heading:"Holding a well at constant head",labels:["Fixed drawdown","Pumping rate"],
    controls:[["Skin factor","",0,6,0.2,3],["Rate loss","",0,5,0.1,2]],
    acts:["Head","Front","Rate"],story:[
      "The well holds a prescribed drawdown. Rate adjusts as the zone of influence expands.",
      "Flow crosses a growing radial resistance plus linear and rate-dependent screen losses.",
      "Compare with a clean well at the same drawdown. The added resistance reduces the required pumping rate."
    ],
    math:"1 = [ln(R/rw) + S]Q + BQ²",
    scope:"Moving-boundary illustration using a prescribed diffusion length R/rw = √(4 + 396t) with t from 0 to 1. Steady radial resistance within the front replaces the full transient problem.",
    scale:"Scaled discharge · Unit head difference · Positive extraction",
    legend:["Losses","Clean well"],metric:"Rate ratio",unit:"",axis:"Front time (%)",end:100,
    solve(S,B){return {pair:t=>{const z=.5*Math.log(4+396*t);return [rate(z+S,B,1),1/z]}};},
    verify:f=>near(...f(0,0).pair(.7))&&near(f(2,3).pair(0)[0]*(2+Math.log(2)+3*f(2,3).pair(0)[0]),1)
  },
  {
    id:"2016-07-41",wave:3,diagram:"skin",family:"Well hydraulics",
    heading:"Two zones around a pumping well",labels:["Radial section","Steady profile"],
    controls:[["Inner T","m²/d",20,200,5,45],["Zone radius","m",1,8,0.5,4]],
    acts:["Bore","Interface","Outer edge"],story:[
      "Read the steady profile outwards from a finite bore. The same rate crosses each concentric shell.",
      "A change in transmissivity changes the logarithmic slope. Head stays continuous at the junction.",
      "At the fixed outer boundary both profiles reach zero. Match the two transmissivities to remove the kink."
    ],
    math:"s = Q Σ ln(r₂/r₁) / (2πTᵢ)",
    scope:"Constant-rate steady limit with a fixed head at 100 m. The cursor sweeps log radius, not time. A uniform aquifer is the reference.",
    scale:"Q = 100 m³/d · rw = 0.1 m · Outer T = 100 m²/d",
    legend:["Two zones","Uniform"],metric:"Drawdown",unit:"m",axis:"log₁₀(r / rw)",end:3,
    solve(T,R){return {pair:t=>{const r=.1*10**(3*t);
      return [(Math.log(Math.max(R/r,1))*100/T+Math.log(100/Math.max(r,R)))/(2*pi),Math.log(100/r)/(2*pi)]},aspect:R};},
    verify:f=>near(...f(100,4).pair(.3))&&near(f(25,4).pair(1)[0],0)
  }
];
