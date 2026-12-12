import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { publicationFeatures } from "../src/data/publicationFeatures.ts";
import films from "../src/data/publicationFilms.generated.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "public/animations/publications");
const cache = join(root, "node_modules/.cache/publication-previews");
const featured = new Set(publicationFeatures.map(paper => paper.doi.toLowerCase()));
// Start within a diagram sequence in each film, past its opening slide.
const start = { "2025-07-8": 32, "2025-03-13": 22, "2022-07-31": 12 };
mkdirSync(output, { recursive: true });
mkdirSync(cache, { recursive: true });

for (const film of films.filter(film => featured.has(film.doi.toLowerCase()))) {
  const source = join(root, "public", film.video);
  const target = join(output, film.id + ".webm");
  const temp = target + ".tmp.webm";
  const stamp = join(cache, film.id + ".sha256");
  const args = ["-v", "error", "-nostdin", "-y", "-ss", String(start[film.id] ?? 0),
    "-i", source, "-t", "5", "-an", "-vf", "fps=15,scale=640:-2", "-pix_fmt", "yuv420p",
    "-c:v", "libvpx-vp9", "-threads", "2", "-speed", "4", "-crf", "30", "-b:v", "320k"];
  const digest = createHash("sha256").update(JSON.stringify(args));
  if (existsSync(source)) digest.update(readFileSync(source));
  const key = digest.digest("hex");
  const signature = file => key + ":" + createHash("sha256").update(readFileSync(file)).digest("hex");
  if (existsSync(target) && existsSync(stamp) && readFileSync(stamp, "utf8") === signature(target)) {
    console.log("Reusing preview", film.id);
    continue;
  }

  const result = spawnSync("ffmpeg", [...args, temp], { encoding: "utf8" });
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries",
    "format=duration,size:stream=codec_type,width", "-of", "json", temp], { encoding: "utf8" });
  const { format, streams } = probe.status === 0 ? JSON.parse(probe.stdout) : {};
  if (result.status !== 0 || !(format?.duration >= 4 && format.duration <= 6 && format.size <= 500 * 1024)
      || streams.length !== 1 || streams[0].codec_type !== "video" || streams[0].width !== 640) {
    rmSync(temp, { force: true });
    rmSync(target, { force: true });
    console.warn("Using poster for", film.id, result.error?.message ?? result.stderr);
    continue;
  }
  renameSync(temp, target);
  writeFileSync(stamp, signature(target));
  console.log("Generated preview", film.id, format.size, "bytes");
}

// Keep the globe independent of the full-size posters and video payloads.
const posters = [...films, ...publicationFeatures.filter(p => p.poster)];
for (const { id, poster } of posters) {
  const source = join(root, "public", poster);
  const target = join(output, id + ".webp");
  const stamp = join(cache, id + ".poster.sha256");
  const args = ["-v", "error", "-nostdin", "-y", "-i", source, "-frames:v", "1",
    "-vf", "scale=480:-2", "-c:v", "libwebp", "-quality", "86"];
  const key = createHash("sha256").update(JSON.stringify(args)).update(readFileSync(source)).digest("hex");
  if (existsSync(target) && existsSync(stamp) && readFileSync(stamp, "utf8") === key) continue;
  const temp = target + ".tmp.webp";
  if (spawnSync("ffmpeg", [...args, temp]).status !== 0) {
    rmSync(temp, { force: true });
    rmSync(target, { force: true });
    console.warn("Using full poster for", id);
    continue;
  }
  renameSync(temp, target);
  writeFileSync(stamp, key);
}
