import {type Study,near,pulse,solveODE} from "./core.ts";
export const fifth:Study[]=[
  {
    id:"2022-12-29",wave:5,diagram:"heat",family:"Vertical heat",
    heading:"Reading infiltration in a heat pulse",labels:["Soil profile","Probe at 90 cm"],
    controls:[["Infiltration","cm/d",0,20,0.5,12],["Diffusivity","cm²/d",60,240,5,110]],
    acts:["Pulse","Infiltration","Probe"],story:[
      "A heat pulse starts 30 cm below the surface. Conduction broadens the profile even without infiltration.",
      "Downward advection brings the pulse toward the 90 cm probe. Its width also depends on thermal diffusivity.",
      "Compare the probe trace with conduction alone. The arrival time constrains infiltration only if the thermal properties are known."
    ],
    math:"Tₜ = αTzz − vTz",
    scope:"Infinite uniform column with an initial Gaussian pulse. A constant infiltration rate sets thermal velocity through a heat-capacity ratio of 1.25. No rainfall history is inferred from observations.",
    scale:"Initial width σ = 15 cm · Temperature normalized by initial peak",
    legend:["Moving water","Conduction"],metric:"Temperature",unit:"",axis:"Time (d)",end:6,
    solve(q,k){
      const signal=(x:number,t:number,v:number)=>15*pulse(200*x,30+7.5*v*t,225+12*k*t);
      return {aspect:90,profile:(x,t)=>signal(x,t,q),pair:t=>[signal(.45,t,q),signal(.45,t,0)]};
    },
    verify:f=>near(...f(0,120).pair(.4))&&near(f(3,100).profile!(.15,0),1)
  },
  {
    id:"2023-01-28",wave:5,diagram:"heat",family:"Vertical heat",
    heading:"What sets the deep temperature?",labels:["Finite column","At 150 cm"],
    controls:[["Diffusivity","cm²/d",200,800,10,470],["Surface step","°C",1,8,0.5,5]],
    acts:["Surface","Depth","Base"],story:[
      "A fixed temperature step enters an initially uniform column from above.",
      "The same input encounters two different lower boundaries. The left profile uses an insulated base.",
      "At depth, retaining heat produces a larger temperature rise than holding the lower boundary at its original value."
    ],
    math:"Tₜ = αTzz,   Tz(L) = 0 or T(L) = 0",
    scope:"Zero vertical flow comparison. A second-order centred grid uses 20 intervals and a mirrored ghost node for zero flux. The left profile is normalized to the imposed step. The probe shows actual temperature change.",
    scale:"L = 200 cm · Grid spacing 10 cm · Explicit RK4",
    legend:["Insulated","Fixed base"],metric:"Probe rise",unit:"°C",axis:"Time (d)",end:40,
    solve(k,A){
      const run=(fixed:boolean)=>solveODE([1,...Array(20).fill(0)],40,u=>u.map((v,i)=>
        !i||i===20&&fixed?0:k*(u[i-1]-2*v+(u[i+1]??u[i-1]))/100));
      const a=run(false),b=run(true);
      return {aspect:150,pair:t=>[A*a(15,t),A*b(15,t)],profile:(x,t)=>{
        const z=x*20,i=Math.min(19,Math.floor(z));return a(i,t)+(z-i)*(a(i+1,t)-a(i,t));
      }};
    },
    verify:f=>near(f(210,5).profile!(0,.5),1)&&f(700,3).pair(1)[0]>f(700,3).pair(1)[1]
  },
  {
    id:"2026-01-2",wave:5,diagram:"earth",family:"Radial heat",
    heading:"Heat held in borehole grout",labels:["Borehole core","Wall temperature"],
    controls:[["Grout capacity","kJ/K",1,16,0.5,7],["Transfer","W/K",2,12,0.5,6]],
    acts:["Heat step","Buffer","Formation"],story:[
      "A constant heater supplies 30 W. The grout and formation begin at the same temperature.",
      "Grout storage delays the wall temperature rise. The reference transfers all input directly into the formation.",
      "Increasing grout capacity extends the early buffering period. Both cases have the same steady thermal resistance."
    ],
    math:"Cg Tg′ = P − G(Tg − Tf)",
    scope:"Two thermal nodes approximate a cylindrical source and nearby formation. The second node loses heat to a fixed bath. The zero-capacity limit gives the reference wall temperature algebraically. No parameter inversion is performed.",
    scale:"Cf = 30 kJ/K · External conductance 4 W/K · P = 30 W",
    legend:["Grout","No storage"],metric:"Wall rise",unit:"K",axis:"Time (h)",end:6,
    solve(C,G){
      const u=solveODE([0,0],21.6,([a,b])=>[(30-G*(a-b))/C,(G*(a-b)-4*b)/30]);
      return {pair:t=>[u(0,t),30/G+7.5*(1-Math.exp(-4*21.6*t/30))]};
    },
    verify:f=>near(f(3,5).pair(0)[0],0)&&near(f(3,5).pair(0)[1],6)
  },
  {
    id:"2019-08-37",wave:5,diagram:"earth",family:"Radial heat",
    heading:"Heat lost to confining rocks",labels:["Injection layer","Aquifer warming"],
    controls:[["Rock contact","kW/K",0,8,0.25,3],["Injection","kW/K",1,8,0.25,4]],
    acts:["Injection","Rock uptake","Contrast"],story:[
      "Warm water enters an aquifer between cooler caprock and bedrock.",
      "Both contacts conduct heat away from the injected layer. The rock stores that heat and the gradient weakens.",
      "Compare with insulated contacts under the same heat input. Set rock contact to zero to remove the difference."
    ],
    math:"Ca Ta′ = G(10 − Ta) − 2g(Ta − Tr)",
    scope:"One mixed radial cell and two identical confining rock cells replace distributed transport. Advective heat exchange at the inlet uses a 10 K temperature excess. Each rock cell stores heat with no external loss.",
    scale:"Ca = 1 GJ/K · Cr = 4 GJ/K each · Time in days",
    legend:["Three layers","Insulated"],metric:"Aquifer rise",unit:"K",axis:"Time (d)",end:16,
    solve(g,G){
      const u=solveODE([0,0],1.3824,([a,r])=>[G*(10-a)-2*g*(a-r),g*(a-r)/4]);
      return {pair:t=>[u(0,t),10*(1-Math.exp(-G*1.3824*t))]};
    },
    verify:f=>near(...f(0,3).pair(.4))&&f(7,4).pair(.6)[0]<f(0,4).pair(.6)[0]
  }
];
