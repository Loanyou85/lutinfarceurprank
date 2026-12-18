/**
 * Construction de la consigne envoyée au modèle vidéo (en anglais).
 * Fonctions pures : testées dans tests/prompt.test.ts.
 */

export type ElfSource = "element" | "described";

export interface PromptInput {
  action: string;
  /** « element » : le lutin est envoyé comme @Element1. « described » : on le décrit en une phrase. */
  elfSource: ElfSource;
  /** Description courte du lutin (anglais), utilisée quand il n'y a pas d'élément. */
  elfDescription?: string | null;
}

function cleanAction(action: string): string {
  return action.trim().replace(/[.\s]+$/, "");
}

function describeElf(desc?: string | null): string {
  const d = (desc ?? "").trim().replace(/[.\s]+$/, "");
  return d.length > 0
    ? `The small Christmas elf doll (${d})`
    : "The small Christmas elf doll with a red pointy hat";
}

/** Consigne du modèle principal (Kling O1 Reference-to-Video). */
export function buildPrimaryPrompt(input: PromptInput): string {
  const elf = input.elfSource === "element" ? "The small Christmas elf doll @Element1" : describeElf(input.elfDescription);
  return [
    "Take @Image1 as the start frame.",
    "Fixed security camera shot at night, room lit only by the Christmas tree lights.",
    `${elf} comes to life and ${cleanAction(input.action)}.`,
    "The camera never moves.",
    "The room, furniture and decorations stay exactly as in @Image1.",
    "Small, realistic toy-like movements, natural shadows and reflections from the tree lights.",
    "The video ends with the elf frozen in a funny pose, as if it had never moved.",
    "No people, no text.",
  ].join(" ");
}

/** Consigne du modèle de secours (Kling 3.0 Pro image-to-video) : sans @Image1 ni @Element1. */
export function buildFallbackPrompt(input: PromptInput): string {
  return [
    "Fixed security camera shot at night, room lit only by the Christmas tree lights.",
    `${describeElf(input.elfDescription)} comes to life and ${cleanAction(input.action)}.`,
    "The camera never moves.",
    "The room, furniture and decorations stay exactly as in the start frame.",
    "Small, realistic toy-like movements, natural shadows and reflections from the tree lights.",
    "The video ends with the elf frozen in a funny pose, as if it had never moved.",
    "No people, no text.",
  ].join(" ");
}

/** Heure nocturne de départ pour l'incrustation (entre 02:00:00 et 04:29:59), stable pour une vidéo donnée. */
export function nightStartSeconds(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const span = 2.5 * 3600;
  return 2 * 3600 + (Math.abs(h) % span);
}

export function formatClock(totalSeconds: number): string {
  const s = Math.floor(totalSeconds) % 86400;
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}
