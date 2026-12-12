// Each cut is a percentage measured in the empty gutter of the source image.
// Continuous diagrams stay intact and share the stage with a second figure.
interface FigureSource {
  number: string;
  alt: string;
  src: string;
}
interface Plate extends FigureSource {
  credit: string;
  manuscript?: boolean;
  axis?: "x" | "y";
  cuts?: number[];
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
  "2024-06-20": {
    credit: "Malama et al.",
    number: "1",
    alt: "Aquifers with a nonpenetrating and a fully penetrating stream",
    src: "https://www.osti.gov/servlets/purl/2404608#page=6",
    axis: "x",
    cuts: [51.7],
    manuscript: true,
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
