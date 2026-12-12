import island from "../assets/publications/island.jpg";
import grout from "../assets/publications/grout.jpg";
import lens from "../assets/publications/lens.jpg";
import slug from "../assets/publications/slug.jpg";
import tomography from "../assets/publications/tomography.jpg";
import wave from "../assets/publications/wave.png";

const plates = import.meta.glob<{ default: ImageMetadata }>("../assets/publications/plates/*.webp", { eager: true });
export function plateImage(id: string, number: string) {
  const asset = plates["../assets/publications/plates/" + id + "-" + number + ".webp"]?.default;
  if (!asset) throw new Error("Missing paper figure: " + id + " Fig. " + number);
  return { image: asset.src, ratio: asset.width / asset.height, asset };
}

const cdn = "https://ars.els-cdn.com/content/image/1-s2.0-";
// Source order sets the opening view. Each entry links to the unmodified figure.
export const figures = [
  ["2025-07-8", island, "island", "Lin et al.", "1b", cdn + "S0309170825000910-gr1_lrg.jpg", "Island aquifer with pumping wells, recharge and offshore boundary nodes"],
  ["2026-01-2", grout, "grout", "Wang et al.", "1", cdn + "S2214157X26000572-gr1_lrg.jpg", "Borehole heat exchanger and grout surrounding the pipe"],
  ["2024-05-21", lens, "lens", "Kurylyk et al.", "3", cdn + "S0309170824000794-gr3.jpg", "Three maps of the circular island with their color scales"],
  ["2026-hydraulic-tomography", tomography, "tomography", "Chou et al.", "6", cdn + "S0022169426013880-gr6.jpg", "Four pairs of spatial distributions and well locations"],
  ["2026-pressurized-slug-memory", slug, "slug", "Lin & Cheng", "3", cdn + "S0309170826001764-gr3.jpg", "Dimensionless time and sensitivity plots for slug tests"],
  ["2025-02-15", wave, "wave", "Liu et al.", "2", "https://mdpi-res.com/d_attachment/mathematics/mathematics-13-00725/article_deploy/html/images/mathematics-13-00725-g002.png", "Two views of boundary and source points"],
] as const;
