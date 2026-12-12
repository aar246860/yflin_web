// Each cut is a percentage measured in the empty gutter of the source image.
// Continuous diagrams stay intact and share the stage with a second figure.
interface FigureSource {
  number: string;
  alt: string;
  src: string;
}
export interface Plate extends FigureSource {
  credit: string;
  manuscript?: boolean;
  license?: "BY" | "BY-NC" | "BY-NC-ND";
  axis?: "x" | "y";
  cuts?: number[];
  // Optional vertical gutter in each row. A null entry keeps that row whole.
  columns?: (number | null)[];
  companion?: FigureSource;
}

export const publicationPlates: Record<string, Plate> = {
  "tidal-tomography": {
    credit: "Lin & Kurylyk",
    number: "1",
    alt: "Tidal boundary, observation wells and distributions of conductivity",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0309170826003738-gr1_lrg.jpg",
    axis: "y",
    cuts: [50.8],
  },
  "2026-hydrofacies-bme-svm": {
    credit: "Yu et al.",
    number: "1",
    alt: "Borehole locations on the coastal plain",
    src: "https://media.springernature.com/full/springer-static/image/art%3A10.1007%2Fs00477-026-03356-2/MediaObjects/477_2026_3356_Fig1_HTML.png",
    companion: {
      number: "2",
      alt: "Cross section from the mountains to the Pacific Ocean",
      src: "https://media.springernature.com/full/springer-static/image/art%3A10.1007%2Fs00477-026-03356-2/MediaObjects/477_2026_3356_Fig2_HTML.png",
    },
  },
  "2026-transient-spherical-thermal-cloak": {
    credit: "Lin et al.",
    number: "1",
    alt: "Spherical thermal cloak and a cross section showing the two imperfect interfaces",
    src: "https://academic.oup.com/jom/article/doi/10.1093/jom/ufag030/9002207#label-583133263",
    license: "BY",
    companion: {
      number: "2",
      alt: "Interface parameters plotted against the anisotropy parameter",
      src: "https://academic.oup.com/jom/article/doi/10.1093/jom/ufag030/9002207#label-583133347",
    },
  },
  "2026-random-thermal-interfaces": {
    credit: "Lin & Lin",
    number: "1",
    alt: "Material specimens and the corresponding interface geometry",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S001793102600493X-gr1_lrg.jpg",
    axis: "x",
    cuts: [55.3],
  },
  "2026-vertical-heat-transfer": {
    credit: "Chang et al.",
    number: "1",
    alt: "Heat transfer by conduction and advection below the ground surface",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0735193326010936-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Temperature responses with depth",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0735193326010936-gr2_lrg.jpg",
    },
  },
  "2026-noninteger-thermal-response": {
    credit: "Chen et al.",
    number: "1",
    alt: "Examples of integer and noninteger dimensions",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S1359431126007982-gr1_lrg.jpg",
    axis: "y",
    cuts: [47.5],
  },
  "2026-02-1": {
    credit: "Lin & Lin",
    number: "1",
    alt: "Six spatial distributions across the study area",
    src: "https://media.springernature.com/full/springer-static/image/art%3A10.1007%2Fs00477-026-03194-2/MediaObjects/477_2026_3194_Fig1_HTML.png",
    axis: "x",
    cuts: [35.8, 68.4],
  },
  "2026-01-3": {
    credit: "Lin & Kurylyk",
    number: "1",
    alt: "Horizontal and vertical propagation of hydraulic head variations",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169426000107-gr1_lrg.jpg",
    axis: "x",
    cuts: [63.8],
  },
  "2026-01-4": {
    credit: "Lin & Lin",
    number: "2",
    alt: "Flow across the fault zone under two sets of conditions",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169425018657-gr2_lrg.jpg",
    axis: "x",
    cuts: [48.9],
  },
  "2025-12-5": {
    credit: "Lin et al.",
    number: "1",
    alt: "Pumping well and compressible layers of the aquifer system",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0309170825002696-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Study area, observation sites and field measurements",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0309170825002696-gr2_lrg.jpg",
    },
  },
  "2025-10-6": {
    credit: "Lin & Chang",
    number: "1",
    alt: "Groundwater flux and hydraulic gradient in panels a and b with the mechanical analogy below",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169425004895-gr1_lrg.jpg",
    axis: "y",
    cuts: [66],
  },
  "2025-08-7": {
    credit: "Lin et al.",
    number: "1",
    alt: "Pumping well near a stream with a permeable streambed",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169425013782-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Two comparisons of dimensionless responses with time",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169425013782-gr2_lrg.jpg",
    },
  },
  "2025-07-9": {
    credit: "Shi et al.",
    number: "2",
    alt: "Heat spreading outward from an injection well between caprock and bedrock",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024WR039810#wrcr70312-fig-0002",
    license: "BY",
    companion: {
      number: "3",
      alt: "Temperature and injection rate over a 30-day injection period",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024WR039810#wrcr70312-fig-0003",
    },
  },
  "2025-06-10": {
    credit: "Lin & Lin",
    number: "1",
    alt: "Pumping well in an aquifer intersected by a fault zone",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169425000587-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Mesh near the fault and the resulting response curves",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169425000587-gr2_lrg.jpg",
    },
  },
  "2025-05-11": {
    credit: "Huang et al.",
    number: "1",
    alt: "Two arrangements of observation wells relative to an image well",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169425007929-gr1_lrg.jpg",
    axis: "x",
    cuts: [50],
  },
  "2025-05-12": {
    credit: "Huang et al.",
    number: "2",
    alt: "Estuary boundaries with full and partial penetration",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169424020535-gr2_lrg.jpg",
    axis: "y",
    cuts: [64.2],
  },
  "2025-03-13": {
    credit: "Lin & Lin",
    number: "1",
    alt: "Drawdown at a partially penetrating well with an unsaturated zone above the water table",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024WR038724#wrcr70076-fig-0001",
    license: "BY",
    companion: {
      number: "2",
      alt: "Transition from a finite unsaturated zone to a water table boundary condition",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024WR038724#wrcr70076-fig-0002",
    },
  },
  "2025-02-14": {
    credit: "Lin & Yeh",
    number: "title",
    alt: "Title and author byline from Lin and Yeh’s manuscript replying to Lv and Qian",
    src: "https://doi.org/10.1016/j.jhydrol.2025.132955",
    manuscript: true,
    axis: "y",
    cuts: [69.5],
  },
  "2024-09-16": {
    credit: "Lin et al.",
    number: "1",
    alt: "Drawdown around a partially penetrating well with a high-permeability skin",
    src: "https://doi.org/10.29974/JTAE.202409_70(3).0003",
    companion: {
      number: "2",
      alt: "Sensitivity curves for two models of the wellbore skin effect",
      src: "https://doi.org/10.29974/JTAE.202409_70(3).0003",
    },
  },
  "2024-09-17": {
    credit: "Lin & Lin",
    number: "1",
    alt: "Confined aquifer, well screen, filter pack and skin zone",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169424012204-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Plan view and radial section of the skin zone",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169424012204-gr2_lrg.jpg",
    },
  },
  "2024-07-18": {
    credit: "Lin et al.",
    number: "5",
    alt: "Temperature contours around a six-by-six borehole array after 1, 30, 60 and 90 days",
    src: "https://onlinelibrary.wiley.com/doi/full/10.1002/htj.23140#htj23140-fig-0005",
    axis: "y",
    cuts: [50.6],
    columns: [49.7, 49.7],
  },
  "2024-06-19": {
    credit: "Lin et al.",
    number: "2",
    alt: "Monitoring wells on the Choshui River alluvial fan in Taiwan",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2023WR036747#wrcr27277-fig-0002",
    license: "BY-NC-ND",
    companion: {
      number: "1",
      alt: "Drawdown over time for the Boussinesq and lagging models",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2023WR036747#wrcr27277-fig-0001",
    },
  },
  "2024-06-20": {
    credit: "Malama et al.",
    number: "1",
    alt: "Aquifers with a nonpenetrating and a fully penetrating stream",
    src: "https://www.osti.gov/servlets/purl/2404608#page=6",
    axis: "x",
    cuts: [51.7],
    manuscript: true,
  },
  "2024-02-22": {
    credit: "Mahdavi et al.",
    number: "1",
    alt: "Oscillatory pumping test with a close-up of the well skin and flow into the well",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2023WR035291#wrcr27052-fig-0001",
    license: "BY-NC-ND",
    companion: {
      number: "2",
      alt: "Oscillating head responses for a range of transmissivity and storage values",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2023WR035291#wrcr27052-fig-0002",
    },
  },
  "2024-02-23": {
    credit: "Tseng et al.",
    number: "1",
    alt: "Map of the Choushui River alluvial fan in Taiwan",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169424002506-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Geological cross section through the alluvial fan",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169424002506-gr2_lrg.jpg",
    },
  },
  "2023-09-24": {
    credit: "Ma et al.",
    number: "1",
    alt: "An observation well in a fractured coastal aquifer next to a tidal boundary",
    src: "https://onlinelibrary.wiley.com/doi/full/10.1002/hyp.14976#hyp14976-fig-0001",
    companion: {
      number: "2",
      alt: "Tidal head fluctuations at three distances from the coast",
      src: "https://onlinelibrary.wiley.com/doi/full/10.1002/hyp.14976#hyp14976-fig-0002",
    },
  },
  "2023-07-25": {
    credit: "Yu et al.",
    number: "1",
    alt: "Aquifer geometry and distances to observation wells",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169423008156-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Drawdown and pumping rate over successive cycles",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169423008156-gr2_lrg.jpg",
    },
  },
  "2023-05-26": {
    credit: "Yu et al.",
    number: "1",
    alt: "Pumping variations, spatial distribution and response curves",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169423006510-gr1_lrg.jpg",
    axis: "x",
    cuts: [60.5],
  },
  "2023-04-27": {
    credit: "Lin et al.",
    number: "1",
    alt: "Particle collision and attachment in a soil column",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169423003748-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Concentration and cumulative response curves",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169423003748-gr2_lrg.jpg",
    },
  },
  "2023-01-28": {
    credit: "Chang et al.",
    number: "1",
    alt: "Surface temperature, infiltration and heat flow linked to subsurface temperature profiles",
    src: "https://ngwa.onlinelibrary.wiley.com/doi/full/10.1111/gwat.13295#gwat13295-fig-0001",
    companion: {
      number: "2",
      alt: "Temperature profiles with depth for different lower boundary temperatures and thermal gradients",
      src: "https://ngwa.onlinelibrary.wiley.com/doi/full/10.1111/gwat.13295#gwat13295-fig-0002",
    },
  },
  "2022-12-29": {
    credit: "Chang et al.",
    number: "1",
    alt: "Locations of temperature sensors and optical fiber in an infiltration experiment",
    src: "https://doi.org/10.29974/JTAE.202212_68(4).0002",
    companion: {
      number: "2",
      alt: "Rainfall, surface runoff and heat transfer through the unsaturated zone",
      src: "https://doi.org/10.29974/JTAE.202212_68(4).0002",
    },
  },
  "2022-12-30": {
    credit: "Mahdavi et al.",
    number: "1",
    alt: "Satellite view of the study area",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169422012422-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Pumping and observation wells in a wedge with two boundaries",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169422012422-gr2_lrg.jpg",
    },
  },
  "2022-07-31": {
    credit: "Lin et al.",
    number: "1",
    alt: "Model development and model evaluation for vertical flow",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169422004954-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Vertical water flux and heat transport below the ground surface",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169422004954-gr2_lrg.jpg",
    },
  },
  "2022-03-32": {
    credit: "Lin & Yeh",
    number: "1",
    alt: "Slug test in a confined aquifer with a close-up of the damaged zone near the well",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2021WR031368#wrcr25873-fig-0001",
    companion: {
      number: "2",
      alt: "Measured and modeled water level displacement in well LA-87B",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2021WR031368#wrcr25873-fig-0002",
    },
  },
  "2021-07-33": {
    credit: "Lin & Yeh",
    number: "2",
    alt: "Constant-rate pumping in a fractured aquifer with a detail of the fractures and matrix blocks",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2020WR029186#wrcr25434-fig-0002",
    companion: {
      number: "1",
      alt: "Time–drawdown curves for distributed and lumped models of dual porosity",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2020WR029186#wrcr25434-fig-0001",
    },
  },
  "2020-07-34": {
    credit: "Lin & Yeh",
    number: "1",
    alt: "Waste disposal site and mathematical representation of the liner",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169420303334-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Concentration profiles and variation over time",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169420303334-gr2_lrg.jpg",
    },
  },
  "2020-03-35": {
    credit: "Huang et al.",
    number: "1",
    alt: "A pumped stream–aquifer cross section above the single-zone and two-zone representations of the streambed",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2019WR026352#wrcr24562-fig-0001",
    license: "BY",
    axis: "y",
    cuts: [55.4],
    columns: [null, 42.5],
  },
  "2020-02-36": {
    credit: "Lin & Yeh",
    number: "1",
    alt: "Pumping well with a skin zone in a confined aquifer",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169419311308-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Two plots of the transient response",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169419311308-gr2_lrg.jpg",
    },
  },
  "2019-08-37": {
    credit: "Lin et al.",
    number: "1",
    alt: "Side and plan views of radial heat transport around an injection well",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2019WR024966#wrcr24152-fig-0001",
    companion: {
      number: "3",
      alt: "Temperature versus radial distance for several analytical and numerical solutions",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2019WR024966#wrcr24152-fig-0003",
    },
  },
  "2019-04-38": {
    credit: "Lin et al.",
    number: "1",
    alt: "Pumping well and declining water table beneath the capillary fringe",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2018WR023893#wrcr23953-fig-0001",
    companion: {
      number: "4",
      alt: "Measured drawdown and calculated responses at four observation wells",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2018WR023893#wrcr23953-fig-0004",
    },
  },
  "2017-09-39": {
    credit: "Lin & Yeh",
    number: "1",
    alt: "A pumping well beneath an aquitard in a leaky confined aquifer",
    src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/2017WR021115#wrcr22922-fig-0001",
    companion: {
      number: "4",
      alt: "Observed and modeled drawdown over time at five wells",
      src: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/2017WR021115#wrcr22922-fig-0004",
    },
  },
  "2017-06-40": {
    credit: "Lin et al.",
    number: "1",
    alt: "Well penetrating an unconfined aquifer above a second aquifer",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0309170817305286-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Drawdown at observation points over time",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0309170817305286-gr2_lrg.jpg",
    },
  },
  "2016-07-41": {
    credit: "Lin et al.",
    number: "1",
    alt: "Skin and formation zones between the well and the outer boundary",
    src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169416304590-gr1_lrg.jpg",
    companion: {
      number: "2",
      alt: "Two plots of the response over dimensionless time",
      src: "https://ars.els-cdn.com/content/image/1-s2.0-S0022169416304590-gr2_lrg.jpg",
    },
  },
};
