import "server-only";
import sharp, { type Sharp, type Metadata } from "sharp";

export interface PreparedImage {
  /** JPEG normalisé : orientation corrigée, 1920 px max, métadonnées (EXIF, GPS) supprimées. */
  jpeg: Buffer;
  /** Version réduite (1024 px) envoyée au modèle de langage pour l'analyse. */
  preview: Buffer;
  width: number;
  height: number;
  orientation: "landscape" | "portrait";
  /** Luminosité moyenne (0–255). */
  brightness: number;
  /** Netteté : variance du laplacien sur une version 512 px en niveaux de gris. */
  sharpness: number;
}

export class InvalidImageError extends Error {}

export async function prepareImage(input: Buffer): Promise<PreparedImage> {
  let base: Sharp;
  let meta: Metadata;
  try {
    base = sharp(input, { failOn: "error" }).rotate(); // applique l'orientation EXIF
    meta = await sharp(input).metadata();
  } catch {
    throw new InvalidImageError("Image illisible");
  }
  if (!meta.width || !meta.height || meta.width < 480 || meta.height < 480) {
    throw new InvalidImageError("Image trop petite");
  }

  // .rotate() sans argument + toBuffer : sharp ne recopie pas les métadonnées (pas de withMetadata) → EXIF/GPS supprimés.
  const jpeg = await base
    .clone()
    .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  const out = await sharp(jpeg).metadata();
  const width = out.width ?? meta.width;
  const height = out.height ?? meta.height;

  const preview = await sharp(jpeg)
    .resize({ width: 1024, height: 1024, fit: "inside" })
    .jpeg({ quality: 80 })
    .toBuffer();

  const gray = sharp(jpeg).resize({ width: 512, height: 512, fit: "inside" }).greyscale();
  const stats = await gray.clone().stats();
  const brightness = stats.channels[0]?.mean ?? 0;

  // Laplacien 3×3 ; offset 128 pour garder les valeurs négatives dans [0,255].
  const lap = await gray
    .clone()
    .convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0], scale: 1, offset: 128 })
    .raw()
    .toBuffer();
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < lap.length; i++) {
    const v = lap[i] - 128;
    sum += v;
    sumSq += v * v;
  }
  const mean = sum / lap.length;
  const sharpness = sumSq / lap.length - mean * mean;

  return {
    jpeg,
    preview,
    width,
    height,
    orientation: width >= height ? "landscape" : "portrait",
    brightness: Math.round(brightness * 10) / 10,
    sharpness: Math.round(sharpness * 10) / 10,
  };
}
