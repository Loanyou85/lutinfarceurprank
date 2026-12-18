// Test local du montage : node src/render-cli.mjs entree.mp4 dossier-sortie [bw|nightvision] [CAM SALON]
import { mkdirSync } from "node:fs";
import { renderSurveillance } from "./render.mjs";

const [input, outDir = "tmp/out", style = "bw", camLabel = "CAM SALON"] = process.argv.slice(2);
if (!input) {
  console.error("Usage : node src/render-cli.mjs entree.mp4 [dossier] [bw|nightvision] [CAM SALON]");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const t0 = Date.now();
const res = await renderSurveillance({ input, outDir, style, camLabel, startSeconds: 3 * 3600 + 12 * 60 + 7, seed: input });
console.log(`OK en ${((Date.now() - t0) / 1000).toFixed(1)} s`, res);
