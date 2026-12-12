import {type Study,wave,near,pi,solveODE} from "./core.ts";

// Theis logarithmic derivative at a fixed probe, image sign ±1.
function slope(t:number,d:number){return Math.exp(-d*d/(400*10**(4*t-1)));}
export const second:Study[]=[
  {
    id:"2025-05-12",wave:2,diagram:"tide",family:"Periodic signals",
    heading:"Filtering tides at the shore",labels:["Inland profile","Head at 60 m"],
    controls:[["Tidal period","h",6,36,1,12],["Leakage length","m",0,120,2,38]],
    acts:["Tide","Resistance","Inland"],story:[
      "The ocean supplies a sinusoidal head. The shore can transmit only a finite flux.",
      "A longer resistance length reduces the signal and delays its crest at the probe.",
      "Compare the filtered and open shoreline at the same distance. Set resistance length to zero to match them."
    ],
    math:"H(x) = exp(−kx) / (1 + ℓk)",
    scope:"Fully penetrating straight shoreline limit of the Robin model. One-dimensional harmonic transmission isolates the boundary resistance. Estuary corners and partial penetration are excluded.",
    scale:"D = 750 m²/h · ℓ = T / conductance per length",
    legend:["Robin coast","Open coast"],metric:"Relative head",unit:"",axis:"Cycles",end:2,
    solve(P,L){
      const z=2*pi/P/750,b=L*Math.sqrt(z/2);
      const filter=wave(0,z,1/Math.hypot(1+b,b),Math.atan2(b,1+b)),open=wave(0,z);
      return {pair:t=>[filter(60,t),open(60,t)],profile:(x,t)=>filter(120*x,t)};
    },
    verify:f=>near(...f(12,0).pair(.12))&&Math.abs(f(12,80).profile!(0,.125))<1
  },
  {
    id:"2023-09-24",wave:2,diagram:"tide",family:"Periodic signals",
    heading:"Tides in fractures and matrix pores",labels:["Fracture head","Both at 60 m"],
    controls:[["Period","h",6,36,1,18],["Exchange time","h",0,12,0.5,4]],
    acts:["Fractures","Matrix","Exchange"],story:[
      "The sea forces fractures at the left boundary. The blocks store water but carry no inland flow.",
      "A slower exchange delays the matrix response relative to the fractures.",
      "Set exchange time to zero. Both stores then see the same head and the traces coincide."
    ],
    math:"Hm / Hf = 1 / (1 + iωτ)",
    scope:"Linear transfer limit of the dual-porosity model. A mobile fracture continuum exchanges water locally with lumped blocks. The fracture diffusion coefficient uses fracture storage only.",
    scale:"T/Sf = 2200 m²/h · Sm/Sf = 3 · Unit forcing",
    legend:["Fracture","Matrix"],metric:"Fracture head",unit:"",axis:"Cycles",end:2,
    solve(P,T){
      const w=2*pi/P,b=w*T,d=w/2200,r=3/(1+b*b),re=d*r*b,im=d*(1+r);
      const fracture=wave(re,im),matrix=wave(re,im,1/Math.hypot(1,b),Math.atan(b));
      return {pair:t=>[fracture(60,t),matrix(60,t)],profile:(x,t)=>fracture(x*120,t)};
    },
    verify:f=>near(...f(24,0).pair(.3))&&near(f(6,10).profile!(0,.125),1)
  },
  {
    id:"2025-05-11",wave:2,diagram:"boundary",family:"Boundary geometry",
    heading:"Detecting a hidden boundary",labels:["Mirror geometry","Slope ratio"],
    controls:[["Well setback","m",15,80,1,45],["Image sign","",-1,1,1,1]],
    acts:["Pump","Mirror","Diagnose"],story:[
      "The probe is 5 m on the inland side of the real well. Its early slope is dominated by pumping.",
      "A same-sign image models a barrier. Reverse its sign for a constant-head boundary or set it to zero for an infinite domain.",
      "The late slope approaches twice the infinite-domain slope at a barrier and zero at a recharge boundary."
    ],
    math:"4πT ds/d ln t / Q = exp(−u) ± exp(−uᵢ)",
    scope:"Theis line-source superposition for one straight boundary. The plotted derivative is normalized by the infinite late slope. Geometry is prescribed here. A single probe cannot uniquely locate an unknown boundary.",
    scale:"T/S = 100 m²/min · u = r²S/(4Tt) · log time starts at 0.1 min",
    legend:["With image","Infinite"],metric:"Slope ratio",unit:"",axis:"log₁₀(t / 0.1 min)",end:4,
    solve(d,sign){
      return {pair:t=>[slope(t,5)+sign*slope(t,2*d+5),slope(t,5)],aspect:d,span:sign};
    },
    verify:f=>near(...f(50,0).pair(.5))&&f(15,-1).pair(1)[0]<.01
  },
  {
    id:"2022-12-30",wave:2,diagram:"wedge",family:"Boundary geometry",
    heading:"Flow memory inside a wedge",labels:["Wedge sector","Modal drawdown"],
    controls:[["Wedge angle","°",45,150,5,90],["Flux lag","min",0,16,0.5,9]],
    acts:["Sector","Inertia","Limit"],story:[
      "Two fixed-head streams bound a wedge. The first angular mode vanishes at each bank.",
      "A step withdrawal supplies one mode. Delayed flux allows a transient overshoot when damping is weak.",
      "Compare the mode against instantaneous Darcy flow at the same angle. Both share a steady limit."
    ],
    math:"τq s″ + s′ + λs = λ",
    scope:"First sine mode of an angular slice at fixed radius. Radial coupling and gradient lag are suppressed. The normalized step starts with slope λ from the storage balance. This is a modal response, not total stream depletion.",
    scale:"λ = 0.025 (180°/θ)² min⁻¹ · Angular shape sin(πφ/θ)",
    legend:["Lagged","Darcy"],metric:"Mode ratio",unit:"",axis:"Time (min)",end:60,
    solve(angle,q){
      const k=.025*(180/angle)**2,r=(t:number)=>1-Math.exp(-60*k*t);
      const h=q?solveODE([0,k],60,([s,v])=>[v,(k*(1-s)-v)/q]):null;
      return {pair:t=>[h?h(0,t):r(t),r(t)],aspect:angle};
    },
    verify:f=>near(...f(90,0).pair(.32))&&f(45,16).pair(.08)[0]>1
  },
  {
    id:"2025-06-10",wave:2,diagram:"fault",family:"Boundary geometry",
    heading:"A head jump across a fault",labels:["Fault normal","Head loss"],
    controls:[["Fault width","m",1,12,0.5,5],["Normal K","m/d",0.1,2,0.1,0.4]],
    acts:["Gradient","Core","Jump"],story:[
      "Increase the imposed normal flux through three layers. Both aquifer blocks have the same conductivity.",
      "A resistive core needs a steeper head gradient to pass the same flux.",
      "Compare the core drop with the drop through the same thickness of intact aquifer."
    ],
    math:"Δh = j w / K⊥",
    scope:"Steady one-dimensional section normal to the fault. Setting tangential gradient and storage to zero isolates the resistance term of the interface law. Flux is continuous in this limit. Width in the schematic is symbolic.",
    scale:"Aquifer K = 2 m/d · Imposed flux 0–0.1 m/d",
    legend:["Fault core","Intact rock"],metric:"Core drop",unit:"m",axis:"Flux (cm/d)",end:10,
    solve(w,k){return {pair:t=>[.1*t*w/k,.05*t*w],aspect:k/2};},
    verify:f=>near(...f(3,2).pair(.4))&&near(f(4,.5).pair(1)[0],.8)
  },
  {
    id:"2026-01-4",wave:2,diagram:"fault",family:"Boundary geometry",
    heading:"How thin is a thin interface?",labels:["Layer section","Transferred flux"],
    controls:[["Width","m",0,12,0.5,6],["K∥ / K⊥","",1,20,1,8]],
    acts:["Mode","Expansion","Residual"],story:[
      "A sinusoidal head variation runs along the fault. Its amplitude changes across the core.",
      "Carry a zero entry flux through a finite slab and compare its exit flux with a first-order thickness expansion.",
      "Shrink the width. The omitted higher powers vanish and the two transfer predictions converge."
    ],
    math:"q* = sinh(κw) ≈ κw",
    scope:"Steady Fourier component of the anisotropic layer equation. Unit entry amplitude and zero normal derivative give cosh(κx) across the slab. Flux magnitude is scaled by K⊥κ. The scan varies width and does not estimate transient errors.",
    scale:"κ = 0.025 √(K∥/K⊥) m⁻¹ · Width fraction 0–100%",
    legend:["Finite slab","First order"],metric:"Scaled flux",unit:"",axis:"Width (%)",end:100,
    solve(w,r){const z=.025*w*Math.sqrt(r);return {pair:t=>[Math.sinh(z*t),z*t],aspect:z};},
    verify:f=>near(...f(0,15).pair(1))&&f(10,10).pair(1)[0]>f(10,10).pair(1)[1]
  }
];
