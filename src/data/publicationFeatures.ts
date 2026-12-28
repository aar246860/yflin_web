export type PublicationFeature = {
  readonly id: string;
  readonly title: string;
  readonly authors: readonly string[];
  readonly year: number;
  readonly venue: string;
  readonly doi: string;
  readonly citation: string;
  readonly questionHeading: string;
  readonly researchQuestion: string;
  readonly systemHeading: string;
  readonly physicalSystem: string;
  readonly methodHeading: string;
  readonly methodSummary: string;
  readonly resultHeading: string;
  readonly result: string;
  readonly evidence: string;
  readonly interpretationBoundary: string;
  readonly relation?: "lagging-darcy";
  readonly video?: string;
  readonly poster?: string;
  readonly captions?: string;
};

export const publicationFeatures = [
  {
    id: "lin-yeh-2017",
    title: "A Lagging Model for Describing Drawdown Induced by a Constant-Rate Pumping in a Leaky Confined Aquifer",
    authors: ["Ye-Chen Lin", "Hund-Der Yeh"], year: 2017, venue: "Water Resources Research",
    doi: "10.1002/2017WR021115",
    citation: "Lin, Y.-C., & Yeh, H.-D. (2017). Water Resources Research, 53, 8500-8511.",
    questionHeading: "How does drawdown change when flux and gradient respond at different times?",
    researchQuestion: "Can a pumping test model represent a delay between radial flux and the drawdown gradient while keeping the effects of a well of finite radius?",
    systemHeading: "A finite pumping well in a leaky confined aquifer",
    physicalSystem: "A leaky confined aquifer pumped at a constant rate through a finite-radius well, with wellbore storage and skin included at the pumping well.",
    methodHeading: "Separate response times for flux and gradient",
    methodSummary: "The formulation assigns one macroscopic response time to radial flux and another to the drawdown gradient, and solves for drawdown around a pumping well of finite radius.",
    resultHeading: "Better agreement with early drawdown",
    result: "At the Rapid City site in South Dakota, USA, the lagging solution matched early drawdown in five observation wells more closely than the classical Darcy solution.",
    evidence: "The field comparison uses drawdown measured in five observation wells at Rapid City, South Dakota, USA. The estimated lags describe this test and aquifer.",
    interpretationBoundary: "The estimated lags depend on the test data, boundary conditions, leakage, well radius, wellbore storage, and skin used in the model.",
    relation: "lagging-darcy",
    video: "/videos/publications/lin-yeh-2017/lin-yeh-2017.mp4",
    poster: "/videos/publications/lin-yeh-2017/lin-yeh-2017_poster.png",
    captions: "/videos/publications/lin-yeh-2017/lin-yeh-2017_en.vtt",
  },
  {
    id: "lin-et-al-2025-island",
    title: "Image-Well Solution for Island Aquifers with Pumping, Recharge, and Complex Coastlines",
    authors: ["Ying-Fan Lin", "Barret L. Kurylyk", "Adrian D. Werner", "Chih-Yu Liu", "Cristina Solorzano-Rivas", "Jun-Hong Lin"],
    year: 2025, venue: "Advances in Water Resources", doi: "10.1016/j.advwatres.2025.104977",
    citation: "Lin, Y.-F., et al. (2025). Advances in Water Resources, 201, 104977.",
    questionHeading: "Can an analytical solution handle an island with wells, recharge, and a complex coastline?",
    researchQuestion: "The study asks how the head and interface depth of a freshwater lens can be calculated for an island with an irregular coastline.",
    systemHeading: "A freshwater lens under recharge and pumping",
    physicalSystem: "An unconfined island aquifer with a freshwater-saltwater interface, spatially variable recharge, pumping or injection wells, and a coastline represented by image wells.",
    methodHeading: "Superposition with image wells",
    methodSummary: "A new analytical solution for the freshwater lens is combined with image wells, so that many pumping and recharge scenarios can be evaluated on the actual coastline without a numerical model for each one.",
    resultHeading: "Fast estimates of head and interface depth",
    result: "The solution converges and agrees with an established solution. An example based loosely on Kinmen Island, Taiwan, demonstrates how pumping from several wells can be optimized under a limit on interface depth.",
    evidence: "The paper verifies the solution analytically and numerically and applies it to an optimization example.",
    interpretationBoundary: "The solution assumes a sharp interface and superposition of the effects of wells and recharge.",
  },
  {
    id: "lin-et-al-2022-transient-flux",
    title: "Analytical Solution for Estimating Transient Vertical Groundwater Flux from Temperature-Depth Profiles",
    authors: ["Ying-Fan Lin", "Chia-Hao Chang", "Jui-Pin Tsai"],
    year: 2022, venue: "Journal of Hydrology", doi: "10.1016/j.jhydrol.2022.127920",
    citation: "Lin, Y.-F., Chang, C.-H., & Tsai, J.-P. (2022). Journal of Hydrology, 610, 127920.",
    questionHeading: "How does vertical groundwater flux change with time?",
    researchQuestion: "The paper examines whether repeated temperature-depth profiles can be used to estimate a vertical groundwater flux that changes with time.",
    systemHeading: "Heat transport with vertical groundwater flow",
    physicalSystem: "One-dimensional heat transport driven by changing surface temperature and vertical groundwater flow, observed in temperature-depth profiles.",
    methodHeading: "A transient analytical solution for parameter estimation",
    methodSummary: "The analytical solution predicts temperature over depth and time, so that candidate variations in flux can be compared efficiently with measured profiles.",
    resultHeading: "Estimates of flux over time",
    result: "The analytical solution agrees closely with a finite-element solution, recovers the prescribed transient flux from synthetic data, and yields a field estimate close to the measured flux.",
    evidence: "The study includes numerical verification, parameter estimation from synthetic data, sensitivity analysis, and a field application.",
    interpretationBoundary: "Flux estimates depend on the thermal properties, the surface temperature, and the spacing of the profiles.",
  },
  {
    id: "lin-lin-2025-water-table",
    title: "Improving Water Table Kinematic Conditions With Unsaturated Flow Insights",
    authors: ["Jun-Hong Lin", "Ying-Fan Lin"], year: 2025, venue: "Water Resources Research",
    doi: "10.1029/2024WR038724",
    citation: "Lin, J.-H., & Lin, Y.-F. (2025). Water Resources Research, 61, e2024WR038724.",
    questionHeading: "Can a water table condition include unsaturated flow without another parameter?",
    researchQuestion: "The study addresses the underestimation of specific yield that can arise when analytical models assume instantaneous gravity drainage.",
    systemHeading: "A pumped unconfined aquifer coupled to the unsaturated zone",
    physicalSystem: "A partially penetrating pumping well in an unconfined aquifer, with saturated flow below the water table and moisture storage and flow above it.",
    methodHeading: "A water table condition derived from coupled flow",
    methodSummary: "For a thin unsaturated zone, the coupled equations reduce to a boundary condition with a time term for gravity drainage and a term for radial flow. When radial flow is negligible, it reduces to the classical kinematic condition.",
    resultHeading: "More reliable estimates of specific yield",
    result: "For pumping tests at the Boise Hydrogeophysical Research Site in Idaho, USA, the solution improves the agreement with measured drawdown and reduces the underestimation of specific yield, with no additional empirical parameter.",
    evidence: "The paper derives the condition from the coupled equations, examines its special cases, and applies it to a published series of pumping tests.",
    interpretationBoundary: "The derivation assumes an unsaturated zone that is thin relative to the aquifer.",
  },
  {
    id: "wang-et-al-2026-grout",
    title: "Analytical Modeling of Grout Heat Storage Effects in Thermal Response Tests: Toward Faster and More Reliable Parameter Estimation",
    authors: ["Hsiang-Wen Wang", "Ying-Fan Lin", "Chia-Hao Chang", "Bo-Tsen Wang", "Hikari Fujii", "Yu-Feng Forrest Lin", "Kuo-Hsin Yang", "Jui-Pin Tsai"],
    year: 2026, venue: "Case Studies in Thermal Engineering",
    doi: "10.1016/j.csite.2026.107695",
    citation: "Wang, H.-W., Lin, Y.-F., et al. (2026). Case Studies in Thermal Engineering, 78, 107695.",
    questionHeading: "When does grout heat storage matter in a thermal response test?",
    researchQuestion: "The paper asks how the heat capacity of borehole grout affects early temperature and the time needed for a reliable estimate of thermal properties.",
    systemHeading: "A borehole heat exchanger with a composite cylindrical source",
    physicalSystem: "A thermal response test in a 54 m borehole, with grout storage represented at the inner boundary and radial heat transfer through the surrounding ground.",
    methodHeading: "Grout heat capacity in the boundary condition",
    methodSummary: "The composite cylindrical source (CCS) solution includes the volumetric heat capacity of the grout in a dynamic inner boundary condition. It is compared with two existing solutions, ILS and ICSS.",
    resultHeading: "Early and late data constrain different properties",
    result: "The RMSE is 0.12 °C for CCS, 0.16 °C for ILS, and 0.25 °C for ICSS. Grout heat capacity matters early in the test, and ground thermal conductivity becomes more influential later.",
    evidence: "The study combines analytical and numerical solutions, sensitivity analysis, and distributed thermal response tests, and examines how long a test must run.",
    interpretationBoundary: "For this borehole, the transition occurs near 42 hours and the estimates stabilize at about 48 to 50 hours.",
    video: "/videos/publications/wang-et-al-2026-grout/grout-heat-storage.mp4",
    poster: "/videos/publications/wang-et-al-2026-grout/grout-heat-storage_poster.webp",
    captions: "/videos/publications/wang-et-al-2026-grout/grout-heat-storage_en.vtt",
  },
] as const satisfies readonly PublicationFeature[];
