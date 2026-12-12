import {type Study,lagWave,near,pi,pulse,solveODE} from "./core.ts";

export const first:Study[]=[
  {
    id:"2024-05-21",wave:1,family:"Boundary geometry",diagram:"lens",
    heading:"A pumping well on a circular island",labels:["Island plan","Interface depth"],
    controls:[["Recharge R","mm/d",.8,2,.1,1.2],["Extraction Q","m³/d",0,90,1,65]],
    acts:["Recharge","Image well","Coast"],story:[
      "Uniform recharge forms a lens with its deepest point at the island centre. The well lies 350 m east of it.",
      "Increase extraction. The interface rises near the well while the offshore image holds the shoreline at sea level.",
      "Compare the two depths at the well. The coast stays fixed even as the freshwater column becomes thinner."
    ],math:"H = 40 √(h²₀ − QG / (41πK))",
    scope:"Steady Dupuit solutions for a 1 km radius disk with a sharp interface. A compensating image at a²/r₀ enforces the circular boundary. G is the logarithm of the scaled image distance divided by well distance, cut off at a 5 m bore. Horizontal position is to scale. The sequence varies pumping fraction, not elapsed time.",
    scale:"K = 12 m/d · r₀ = 350 m · H measured down from sea level",
    legend:["Pumped","Natural"],metric:"Depth at well",unit:"m",axis:"Target rate (%)",end:100,
    solve(R,Q){
      function map(x:number,y:number,t:number){
        const natural=R*1000*(1-x*x-y*y)/2;
        const G=Math.log(Math.hypot(1-.35*x,.35*y)/Math.max(.005,Math.hypot(x-.35,y)));
        return 40*Math.sqrt(Math.max(0,(natural-Q*t*G/pi)/(41*12)));
      }
      return {map,pair:t=>[map(.35,0,t),map(.35,0,0)],span:60};
    },
    verify:f=>near(f(1,0).map!(0,0,1),40*Math.sqrt(500/492))&&near(f(1,90).map!(.6,.8,1),0,1e-5)
  },
  {
    id:"2026-01-3",wave:1,family:"Periodic signals",diagram:"tide",
    heading:"When head and flow fall out of step",labels:["Inland profile","Head at 60 m"],
    controls:[["Period","h",6,36,1,12],["Flux lag","h",0,4,.1,1.8]],
    acts:["Boundary","Travel","Phase"],story:[
      "A sinusoidal head of unit amplitude drives the left boundary. Follow one crest inland.",
      "The flux remembers earlier gradients. The same frequency arrives at the probe with a different amplitude and phase.",
      "Set flux lag to zero to recover diffusion. Compare the crests at 60 m over two complete periods."
    ],math:"k² = iω (1 + iωτq) / [D (1 + iωτs)]",
    scope:"One-dimensional semi-infinite aquifer in harmonic steady state. Gradient lag is a quarter of flux lag. The vertical axis is the normalized head signal. The inlet oscillates about zero.",
    scale:"D = 800 m²/h · Profile 0–120 m · Probe at 60 m",
    legend:["Two lags","Diffusion"],metric:"Relative head",unit:"",axis:"Cycles",end:2,
    solve(P,q){const w=2*pi/P,v=lagWave(w,800,q,q/4),r=lagWave(w,800,0,0);
      return {pair:t=>[v(60,t),r(60,t)],profile:(x,t)=>v(x*120,t),span:1};},
    verify:f=>near(...f(12,0).pair(.42))&&near(f(14,3).profile!(0,.125),1)
  },
  {
    id:"2019-04-38",wave:1,family:"Well hydraulics",diagram:"well",
    heading:"Delayed release at the water table",labels:["Free surface","Surface response"],
    controls:[["Flux lag","min",0,12,.5,8],["Head lag","min",0,12,.5,2]],
    acts:["Step","Release","Steady state"],story:[
      "Constant pumping excites a surface mode. Elastic storage supplies the first part of the withdrawal.",
      "Compare the two clocks. Delayed flux and delayed head gradient change how quickly gravity drainage contributes.",
      "Equal lag times reproduce the reference. The two solutions approach the same steady mode under sustained pumping."
    ],math:"τq s″ + (1 + λτs) s′ + λs = λ",
    scope:"Single linear drainage mode of the first-order two-lag free-surface law. A unit step drives the mode with zero initial head change and an initial slope consistent with lagged flow. This reduction isolates surface memory. It omits finite-screen geometry, well storage and full transform inversion.",
    scale:"λ = 0.055 min⁻¹ · s normalized by the steady response",
    legend:["Lagged","Zero lag"],metric:"Relative drop",unit:"",axis:"Time (min)",end:90,
    solve(q,s){
      const k=.055,base=(t:number)=>1-Math.exp(-k*t*90);
      // (1+τq∂t)s' = k(1+τs∂t)(1−s), causal step.
      const u=q?solveODE([0,k*s/q],90,([v,d])=>[d,(k*(1-v)-(1+k*s)*d)/q]):null;
      return {pair:t=>[u?u(0,t):1-Math.exp(-k*t*90/(1+k*s))/(1+k*s),base(t)]};
    },
    verify:f=>near(...f(5,5).pair(.45))&&near(f(5,0).pair(0)[0],0)
  },
  {
    id:"2022-07-31",wave:1,family:"Vertical heat",diagram:"heat",
    heading:"Recovering a changing vertical flux",labels:["Heat pulse","Darcy flux"],
    controls:[["Initial flux","cm/d",2,12,.5,9],["Decay rate","/d",0,1,.05,.45]],
    acts:["Profile","Average","Derivative"],story:[
      "A buried temperature pulse moves down as water infiltrates. The pulse spreads by conduction.",
      "Dividing the displacement of its centre by time gives the average flux since the start. It remembers faster early flow.",
      "Differentiating the cumulative displacement recovers the current flux. Set decay to zero and the estimates coincide."
    ],math:"q(t) = d[t q̄(t)] / dt",
    scope:"Synthetic Horton decay to 1 cm/d. A Gaussian pulse in an unbounded homogeneous column replaces the field boundary fit. We recover cumulative flux from the exact pulse centroid and differentiate it analytically. Heat-capacity ratio is one. Depth is in centimetres.",
    scale:"α = 100 cm²/d · Initial centre 55 cm · σ₀ = 12 cm",
    legend:["Instant","Average"],metric:"Current flux",unit:"cm/d",axis:"Time (d)",end:8,
    solve(q,k){
      const X=(d:number)=>k?d-(q-1)*Math.expm1(-k*d)/k:q*d;
      return {pair:t=>[1+(q-1)*Math.exp(-k*8*t),t?X(8*t)/(8*t):q],
        profile:(z,t)=>12*pulse(200*z,55+X(8*t),144+1600*t),span:1};
    },
    verify:f=>near(...f(7,0).pair(.8))&&near(f(9,.5).pair(0)[0],9)
  }
];
