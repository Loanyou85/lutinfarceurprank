// Montage « caméra de surveillance » avec ffmpeg.
// Entrée : la vidéo brute du modèle (10 s). Sorties : MP4 vertical 1080×1920, MP4 horizontal 1920×1080,
// et la dernière image en JPEG (en couleur, pour replacer le lutin le matin).

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const SFX_DIR = process.env.SFX_DIR || path.join(here, "..", "assets", "sfx");
const FONT =
  process.env.OVERLAY_FONT ||
  ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"].find(
    (f) => existsSync(f),
  ) ||
  "DejaVuSansMono.ttf";

export const AI_NOTICE = "Vidéo créée par IA à partir de votre photo.";
const FPS = 15;

export function run(cmd, args, { timeoutMs = 10 * 60_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err = (err + d).slice(-8000)));
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(out);
      else reject(new Error(`${cmd} a échoué (code ${code}) : ${err.slice(-2000)}`));
    });
  });
}

export async function probe(file) {
  const out = await run("ffprobe", [
    "-v", "error",
    "-select_streams", "v:0",
    "-show_entries", "stream=width,height:format=duration",
    "-of", "json",
    file,
  ]);
  const json = JSON.parse(out);
  const s = json.streams?.[0] ?? {};
  return { width: s.width, height: s.height, duration: Number(json.format?.duration ?? 10) };
}

/** Petit générateur pseudo-aléatoire déterministe (même vidéo → même montage). */
function rng(seedText) {
  let h = 2166136261;
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** Échappement pour drawtext (texte entre apostrophes dans un filtergraph). */
function esc(text) {
  return String(text).replace(/\\/g, "\\\\\\\\").replace(/'/g, "\u2019").replace(/:/g, "\\:").replace(/%/g, "\\%");
}

/** Date de la nuit filmée (heure de Paris) : après midi, c'est la nuit suivante. */
export function nightDateLabel(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  let d = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  if (Number(parts.hour) >= 12) d = new Date(d.getTime() + 86400_000);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

/** Rendu caméra de surveillance appliqué à la source (avant recadrage). */
function cctvLook(style) {
  const common = `fps=${FPS},hue=s=0,eq=contrast=1.12:brightness=0.015:gamma=1.05`;
  const tint =
    style === "nightvision"
      ? ",colorchannelmixer=rr=0.30:rg=0:rb=0:gr=0:gg=0.92:gb=0:br=0:bg=0:bb=0.30"
      : "";
  // Légère perte de définition (capteur bon marché), grain animé, vignettage.
  return `${common}${tint},scale=iw*0.75:-2:flags=bilinear,scale=iw/0.75:-2:flags=bicubic,noise=alls=13:allf=t+u,vignette=angle=PI/4.2`;
}

/** Recadrage vers le format de sortie ; si l'orientation diffère, fond flouté assombri. */
function fitTo(inLabel, outLabel, W, H, sourceIsLandscape, targetIsLandscape) {
  if (sourceIsLandscape === targetIsLandscape) {
    return `[${inLabel}]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1[${outLabel}]`;
  }
  return [
    `[${inLabel}]split=2[${outLabel}bg0][${outLabel}fg0]`,
    `[${outLabel}bg0]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=24:2,eq=brightness=-0.18[${outLabel}bg]`,
    `[${outLabel}fg0]scale=${W}:${H}:force_original_aspect_ratio=decrease,setsar=1[${outLabel}fg]`,
    `[${outLabel}bg][${outLabel}fg]overlay=(W-w)/2:(H-h)/2,setsar=1[${outLabel}]`,
  ].join(";");
}

/** Incrustations : date + heure nocturne qui défile (haut gauche), REC clignotant, nom de la caméra (bas gauche). */
function overlays(inLabel, outLabel, H, { camLabel, startSeconds, dateLabel }) {
  const fs = Math.round(H / 30);
  const pad = Math.round(H / 36);
  const line = Math.round(fs * 1.35);
  const base = `fontfile='${FONT}':fontsize=${fs}:fontcolor=white@0.92:shadowcolor=black@0.8:shadowx=2:shadowy=2`;
  const clock = `%{pts\\:gmtime\\:${Math.floor(startSeconds)}\\:%H\\\\\\:%M\\\\\\:%S}`;
  return [
    `[${inLabel}]drawtext=${base}:text='${esc(dateLabel)}  ${clock}':x=${pad}:y=${pad}`,
    `drawtext=${base}:fontcolor=0xFF3B30@0.95:text='● REC':x=${pad}:y=${pad + line}:enable='lt(mod(t\\,1.2)\\,0.7)'`,
    `drawtext=${base}:text='${esc(camLabel)}':x=${pad}:y=h-${pad}-${fs}[${outLabel}]`,
  ].join(",");
}

/** Bande son : ambiance + petits pas + grelot, placés pseudo-aléatoirement. */
function audioGraph(firstAudioInput, duration, seed) {
  const r = rng(seed);
  const steps = [];
  // Deux ou trois séries de petits pas rapides pendant que le lutin s'active.
  const bursts = 2 + Math.floor(r() * 2);
  for (let b = 0; b < bursts; b++) {
    const start = 1.2 + r() * Math.max(1, duration - 4);
    const count = 4 + Math.floor(r() * 5);
    for (let i = 0; i < count; i++) steps.push(start + i * (0.16 + r() * 0.08));
  }
  const bells = [0.8 + r() * 1.2, Math.max(2.5, duration - 1.6 - r())];
  const A = firstAudioInput; // ambience
  const S = firstAudioInput + 1; // step
  const B = firstAudioInput + 2; // bell
  const parts = [];
  const labels = ["amb"];
  parts.push(`[${A}:a]atrim=0:${duration.toFixed(2)},volume=0.55[amb]`);
  parts.push(`[${S}:a]asplit=${steps.length}${steps.map((_, i) => `[s${i}]`).join("")}`);
  steps.forEach((t, i) => {
    const vol = (0.35 + r() * 0.35).toFixed(2);
    parts.push(`[s${i}]adelay=${Math.round(t * 1000)}:all=1,volume=${vol}[sd${i}]`);
    labels.push(`sd${i}`);
  });
  parts.push(`[${B}:a]asplit=${bells.length}${bells.map((_, i) => `[b${i}]`).join("")}`);
  bells.forEach((t, i) => {
    parts.push(`[b${i}]adelay=${Math.round(t * 1000)}:all=1,volume=${i === 0 ? 0.5 : 0.35}[bd${i}]`);
    labels.push(`bd${i}`);
  });
  parts.push(
    `${labels.map((l) => `[${l}]`).join("")}amix=inputs=${labels.length}:normalize=0:duration=first,` +
      `lowpass=f=6500,highpass=f=60,alimiter=limit=0.9,aformat=sample_rates=44100:channel_layouts=stereo[aout]`,
  );
  return parts.join(";");
}

function metadataArgs(camLabel) {
  return [
    "-metadata", `title=Lutin Farceur Prank — ${camLabel}`,
    "-metadata", `comment=${AI_NOTICE}`,
    "-metadata", `description=${AI_NOTICE}`,
    "-metadata", "artist=Lutin Farceur Prank",
    "-metadata", "ai_generated=true",
    "-movflags", "+faststart+use_metadata_tags",
  ];
}

/**
 * @param {object} o
 * @param {string} o.input       vidéo source
 * @param {string} o.outDir      dossier de sortie
 * @param {"landscape"|"portrait"} [o.sourceOrientation]
 * @param {string} o.camLabel    ex. « CAM SALON »
 * @param {number} o.startSeconds heure de départ en secondes depuis minuit (ex. 11527 → 03:12:07)
 * @param {"bw"|"nightvision"} o.style
 * @param {string} o.seed
 */
export async function renderSurveillance(o) {
  const info = await probe(o.input);
  const duration = Math.min(Math.max(info.duration || 10, 1), 30);
  const sourceIsLandscape = info.width && info.height ? info.width >= info.height : o.sourceOrientation !== "portrait";
  const dateLabel = o.dateLabel || nightDateLabel();
  const ov = { camLabel: o.camLabel, startSeconds: o.startSeconds, dateLabel };

  const video = [
    `[0:v]${cctvLook(o.style)},split=2[lv][lh]`,
    fitTo("lv", "fv", 1080, 1920, sourceIsLandscape, false),
    fitTo("lh", "fh", 1920, 1080, sourceIsLandscape, true),
    overlays("fv", "vout", 1920, ov),
    overlays("fh", "hout", 1080, ov),
  ].join(";");
  const audio = audioGraph(1, duration, o.seed);

  const vertical = path.join(o.outDir, "lutin-vertical.mp4");
  const horizontal = path.join(o.outDir, "lutin-horizontal.mp4");
  const lastFrame = path.join(o.outDir, "derniere-image.jpg");

  const enc = (out, vLabel, aLabel) => [
    "-map", `[${vLabel}]`,
    "-map", `[${aLabel}]`,
    "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-r", String(FPS),
    "-c:a", "aac", "-b:a", "128k",
    "-t", duration.toFixed(2),
    ...metadataArgs(o.camLabel),
    out,
  ];

  await run("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-i", o.input,
    "-i", path.join(SFX_DIR, "ambience.wav"),
    "-i", path.join(SFX_DIR, "step.wav"),
    "-i", path.join(SFX_DIR, "bell.wav"),
    "-filter_complex", `${video};${audio};[aout]asplit=2[a1][a2]`,
    ...enc(vertical, "vout", "a1"),
    ...enc(horizontal, "hout", "a2"),
  ]);

  // Dernière image, en couleur et sans incrustation : le modèle pour replacer le lutin.
  await run("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-sseof", "-0.6",
    "-i", o.input,
    "-vf", "scale='min(1600,iw)':-2",
    "-update", "1",
    "-q:v", "3",
    lastFrame,
  ]);

  return { vertical, horizontal, lastFrame, duration };
}
