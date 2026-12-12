export const pilotIds = ["2025-07-8", "2025-03-13", "2024-02-22"] as const;
export type PilotId = typeof pilotIds[number];
export const isPilot = (id:string):id is PilotId => pilotIds.some(key=>key===id);
export const studies = {
  "2025-07-8": {
    scene:"island", heading:"A freshwater lens beneath an island", short:"Island lens",
    labels:["Island plan","Section A–A′"], duration:36,
    acts:["Recharge","Pumping","Image wells"],
    story:[
      "Recharge builds a freshwater lens. The water table rises above sea level as the fresh–salt interface deepens below it.",
      "Pumping lowers the water table near the well. The interface rises beneath it. Compare the new lens with its unpumped outline.",
      "At coast node C, the offshore images offset the pumping and recharge terms. Their sum holds the head at sea level."
    ],
    controls:[["Recharge R","mm/d",.7,1.5,.05,1.05],["Target pumping Q","m³/d",0,70,1,58]],
    math:"H = 40 h", note:"Steady island model",
    scope:"The two panels use the same synthetic shoreline. A steady Dupuit model solves for squared head, with 128 logarithmic image sources outside the island. The freshwater depth H follows the Ghyben–Herzberg relation. The bore is regularized at 4 m. Q is the target extraction rate. Story time moves through equilibrium scenarios, without predicting the time needed to reach them. The vertical head scale is 5.58× the interface depth scale.",
    scale:"K = 12 m/d · Sea level = 0 m · Equations 1, 2, 8–9",
  },
  "2025-03-13": {
    scene:"drainage", heading:"How quickly does a water table drain?", short:"Water table",
    labels:["Unconfined aquifer","Drawdown at 10 m"], duration:36,
    acts:["Initial head","Drainage","Comparison"],
    story:[
      "A partially penetrating well starts pumping. Pressure drops at screen depth before the water table has moved appreciably.",
      "The thin unsaturated layer stores water and transmits flow laterally. Watch the water table at the observation line.",
      "The dashed curve assumes instantaneous drainage. Change the thickness L and compare the two predictions under the same pumping rate."
    ],
    controls:[["Zone thickness L","m",.3,1.9,.1,.5],["Pumping Q","m³/d",80,400,10,280]],
    math:"", note:"Simulation · Log–log",
    scope:"A radial finite-volume demonstration uses the thin-zone water-table condition with equal Gardner pressure thresholds. It compares a surface store and radial flow with the classical specific-yield boundary. There is no infiltration at the top or leakage through the base. The screen spans the middle of the aquifer. Both curves refer to the water table 10 m from the well. Surface motion uses 93 drawing units/m, 12.57× the saturated depth scale. The thin zone is schematic (17 drawing units plus 8 per metre). These are simulated responses, not Boise measurements.",
    scale:"b = 20 m · Kᵣ = 14 m/d · K_z = 1.4 m/d · Sᵧ = 0.18 · a_c = 1/m · Equation 15",
  },
  "2024-02-22": {
    scene:"oscillation", heading:"Phase lag at a pumping well", short:"Oscillatory flow",
    labels:["Confined aquifer","Response at 3 m"], duration:32,
    acts:["Forcing","Skin loss","Phase lag"],
    story:[
      "The well alternates extraction and injection. The two halves of each pumping cycle move equal volumes of water.",
      "Storage and resistance at the well screen change the signal that reaches the aquifer. Adjust the skin factor to change that resistance.",
      "Compare the response at 3 m with the dashed skin-free case. The angle gives the first-harmonic lag. The dotted guide ends at the drawdown peak."
    ],
    controls:[["Cycle period P","min",30,150,5,75],["Skin factor","",0,8,.5,4]],
    math:"Q = Q₀ sin(ωt)", note:"Simulation · Two cycles",
    scope:"This radial wave solution includes well storage and the screen term S_f + D |Q|. The reference removes both skin terms while retaining storage. Positive Q denotes extraction and positive drawdown denotes falling head. The section shows piezometric levels with 26 drawing units/m against 36 horizontally (0.72×). The timing starts on an established cycle. Values describe a synthetic example and do not estimate field properties.",
    scale:"Q₀ = 2 L/min · T = 0.003 m²/min · S = 0.001 · r_w = 0.08 m · D = 600 min/m³ · Equations 4, 9–11",
  }
} as const;
export type SceneKey = typeof studies[PilotId]["scene"];
