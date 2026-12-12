import {type Study,near,pi,solveODE,lagWave} from "./core.ts";

// Scaled erfc for positive arguments. Horner form avoids exp(x²) overflow
// at large depth / short time in the semi-infinite Robin solution.
function erfcx(x:number){
  const t=1/(1+.5*x);
  const terms=[.17087277,-.82215223,1.48851587,-1.13520398,.27886807,-.18628806,.09678418,.37409196,1.00002368,-1.26551223];
  return t*Math.exp(terms.reduce((a,b)=>a*t+b));
}
function diffusion(z:number,t:number,L:number,R:number){
  if(t===0)return 0;
  const d=Math.sqrt(100*t/R),x=z/(2*d);
  return Math.exp(-x*x)*(erfcx(x)-erfcx(x+d/L));
}
export const sixth:Study[]=[
  {
    id:"2023-04-27",wave:6,diagram:"solute",family:"Solute transport",
    heading:"Memory in a diffusing solute",labels:["Column mode","Concentration"],
    controls:[["Flux lag","d",0.2,4,0.2,2],["Gradient lag","d",0,4,0.2,0.6]],
    acts:["Profile","Relaxation","Limit"],story:[
      "Start with a smooth concentration gradient in a closed column. No solute crosses either end.",
      "Relaxing flux and gradient at different rates changes the decay of the first spatial mode.",
      "Equal delays restore the Fickian trace. Both models conserve the column mean."
    ],
    math:"τJ a″ + (1 + λτC) a′ + λa = 0",
    scope:"First cosine mode of the relaxed equation in the zero-advection limit. Initial flux matches ordinary diffusion. The probe sits at the upper end. This isolates memory independently of the paper’s injection protocol.",
    scale:"λ = 0.3 /d · Mean = 0.5 · Initial amplitude = 0.35",
    legend:["Relaxed","Fickian"],metric:"Top fraction",unit:"",axis:"Time (d)",end:16,
    solve(q,c){
      const u=solveODE([1,-.3],16,([a,d])=>[d,(-.3*a-(1+.3*c)*d)/q]);
      return {profile:(x,t)=>.5+.35*u(0,t)*Math.cos(pi*x),pair:t=>[.5+.35*u(0,t),.5+.35*Math.exp(-4.8*t)]};
    },
    verify:f=>near(...f(1,1).pair(.22))&&near(f(3,1).profile!(.5,.2),.5)
  },
  {
    id:"2020-07-34",wave:6,diagram:"solute",family:"Solute transport",
    heading:"Diffusion through a liner",labels:["Soil liner","At 20 cm"],
    controls:[["Retardation","",1,6,0.25,3],["Barrier length","cm",2,40,1,12]],
    acts:["Source","Barrier","Sorption"],story:[
      "A constant source supplies solute across a membrane into clean soil.",
      "A longer transfer length increases boundary resistance. Sorption slows penetration into the soil.",
      "Compare the same membrane with and without retardation at 20 cm depth."
    ],
    math:"R Cₜ = D Czz,   −ℓ Cz = 1 − C",
    scope:"Constant water-content limit of the semi-infinite liner. A Robin condition represents membrane resistance. Sorption gives constant retardation R. The simplified solution is evaluated independently of the expression discussed in the reply.",
    scale:"D = 100 cm²/d · C scaled by source concentration",
    legend:["Sorbing","R = 1"],metric:"Fraction",unit:"",axis:"Time (d)",end:80,
    solve(R,L){return {aspect:20,profile:(x,t)=>diffusion(200*x,80*t,L,R),pair:t=>[diffusion(20,80*t,L,R),diffusion(20,80*t,L,1)]};},
    verify:f=>near(...f(1,20).pair(.7))&&f(5,20).pair(.6)[0]<f(1,20).pair(.6)[0]
  },
  {
    id:"2025-02-14",wave:6,diagram:"solute",family:"Solute transport",
    heading:"Checking the long-time limit",labels:["Liner limit","Limit check"],
    controls:[["Probe depth","cm",5,100,5,50],["Retardation","",1,6,0.25,3]],
    acts:["Early time","Long time","Limit"],story:[
      "Start at one day and follow a fixed depth in a semi-infinite liner with constant source concentration.",
      "Each unit of horizontal distance on the graph multiplies time by ten. Retardation postpones convergence.",
      "At finite depth, the solution approaches the source value. The reply reports an error in the earlier expression and a separate notation correction."
    ],
    math:"lim C(z,t) / C₀ = 1 as t → ∞",
    scope:"Independent limit check in a constant-moisture Robin half-space. The dashed line is the required equilibrium. This demonstration does not reconstruct the disputed printed series or assign an unverified correction to its variables.",
    scale:"Companion to 2020-07-34 · D = 100 cm²/d · ℓ = 12 cm",
    legend:["Solution","Limit"],metric:"Fraction",unit:"",axis:"log₁₀(t / day)",end:7,
    solve(z,R){return {aspect:z,profile:(x,t)=>diffusion(200*x,10**(7*t),12,R),pair:t=>[diffusion(z,10**(7*t),12,R),1]};},
    verify:f=>f(100,6).pair(1)[0]>.99&&f(100,6).pair(0)[0]<.01
  },
  {
    id:"2023-07-25",wave:6,diagram:"inverse",family:"Pumping inference",
    heading:"What does one observation well see?",labels:["Pumping disk","Impulse response"],
    controls:[["Radius","m",40,200,5,110],["Diffusivity","m²/h",100,1500,50,500]],
    acts:["Pulse","Average","Tail"],story:[
      "Spread one withdrawal impulse uniformly over a disk. Observe the response at its centre.",
      "Area averaging the Theis kernel gives the solid trace. The dashed trace puts the same volume at the root-mean-square radius.",
      "At late time the diffusion length exceeds the disk radius. The two normalized responses approach each other."
    ],
    math:"s* = 1 − exp[−a²/(4Dt)]",
    scope:"Infinite confined aquifer with a uniform impulse in a disk. The reference is a ring at a/√2. Both responses are scaled by the instantaneous disk response. The disk shows the support of a density, not individual well coordinates.",
    scale:"Unit total volume · D = T/S · Central probe",
    legend:["Disk","Ring"],metric:"Impulse",unit:"",axis:"Time (h)",end:24,
    solve(a,D){return {aspect:a,pair:t=>{
      if(!t)return [1,0];
      const z=a*a/(96*D*t);
      return [-Math.expm1(-z),z*Math.exp(-z/2)];
    }};},
    verify:f=>near(f(60,200).pair(0)[0],1)&&near(f(60,300).pair(.5)[0],f(60,600).pair(.25)[0])
  },
  {
    id:"2024-06-19",wave:6,diagram:"inverse",family:"Pumping inference",
    heading:"A pumping pulse with incomplete records",labels:["Input pulse","Response mode"],
    controls:[["Pulse width","h",2,8,0.5,4],["Flux lag","h",0,5,0.25,2]],
    acts:["Pump","Shutoff","Memory"],story:[
      "The pulse duration is known in this synthetic example. A single radial mode tracks head change.",
      "After shutoff, the response retains a memory of earlier gradients. The input strip shows when pumping stops.",
      "Compare with zero lag. The forward response alone cannot identify unknown well locations or separate all sources of noise."
    ],
    math:"s′ = Q − u,   τu′ = 0.3s − u",
    scope:"One radial mode of the linearized lagging Boussinesq equation with zero head lag. Subtract two step responses for a finite pumping pulse. The display isolates the response kernel before noise fitting or bootstrapping.",
    scale:"λ = 0.3 /h · Unit rectangular input",
    legend:["Memory","No lag"],metric:"Mode drop",unit:"",axis:"Time (h)",end:24,
    solve(width,q){
      const h=q?solveODE([0,0],24,([s,u])=>[1-u,(.3*s-u)/q]):null;
      const r=(t:number)=>(1-Math.exp(-7.2*t))/.3;
      const lag=(t:number)=>h?h(0,t):r(t);
      return {aspect:width/24,pair:t=>{const u=Math.max(0,t-width/24);return [lag(t)-lag(u),r(t)-r(u)]}};
    },
    verify:f=>near(...f(5,0).pair(.35))&&near(f(5,2).pair(.1)[0],f(8,2).pair(.1)[0])
  },
  {
    id:"2025-10-6",wave:6,diagram:"inverse",family:"Pumping inference",
    heading:"Can a classical model match both lags?",labels:["Signal fit","Probe at 60 m"],
    controls:[["Flux lag","h",0,4,0.1,2.4],["Head lag","h",0,4,0.1,0.6]],
    acts:["Force","Match","Residual"],story:[
      "Drive a synthetic uniform aquifer with a periodic boundary. Sample head at a fixed observation point.",
      "Fit a classical diffusion coefficient to the lagged amplitude alone. Compare the resulting phase at the same point.",
      "Equal clocks cancel. Unequal clocks can leave a phase residual even when amplitudes agree."
    ],
    math:"Dfit = ω / (2 Re(k)²)",
    scope:"Synthetic identifiability experiment for the two-clock Darcy relation. A single harmonic on a half-line replaces the paper’s transient wells and multi-site fitting. No fitted field parameters or model rankings are implied.",
    scale:"Period 18 h · D = 700 m²/h · Distance 60 m",
    legend:["Lag model","Fitted Darcy"],metric:"Relative head",unit:"",axis:"Cycles",end:2,
    solve(q,s){
      const w=2*pi/18,k=w/700/(1+(w*s)**2),re=k*w*(s-q),im=k*(1+w*w*q*s);
      const fit=w/(Math.hypot(re,im)+re);
      const a=lagWave(w,700,q,s),b=lagWave(w,fit,0,0);
      return {pair:t=>[a(60,t),b(60,t)],aspect:fit};
    },
    verify:f=>near(...f(2,2).pair(.73))&&near(f(1,1).aspect!,700)
  }
];
