import "server-only";
import { requireEnv } from "@/lib/env";
import type { VideoModelId } from "@/lib/settings";

/**
 * Accès à fal.ai via l'API REST de file d'attente (asynchrone + webhook).
 * Tous les noms de champs propres à fal sont regroupés ici.
 *
 * Doc : https://docs.fal.ai/model-apis/model-endpoints/queue
 *  - Soumission : POST https://queue.fal.run/{endpoint}?fal_webhook={url}
 *    → { request_id, status_url, response_url, cancel_url }
 *  - Webhook : POST { request_id, gateway_request_id, status: "OK" | "ERROR", payload, error }
 *  - Résultat : GET response_url → { video: { url, content_type, file_name, file_size } }
 */

const QUEUE_BASE = "https://queue.fal.run";

export const VIDEO_MODELS: Record<VideoModelId, { endpoint: string; label: string }> = {
  "kling-o1": {
    endpoint: "fal-ai/kling-video/o1/reference-to-video",
    label: "Kling O1 Reference-to-Video (principal)",
  },
  "kling-v3-pro": {
    endpoint: "fal-ai/kling-video/v3/pro/image-to-video",
    label: "Kling 3.0 Pro image-to-video (secours)",
  },
};

export const VIDEO_DURATION_SECONDS = 10;

export interface ElfElement {
  frontal_image_url: string;
  reference_image_urls: string[];
}

export interface PrimaryInput {
  prompt: string;
  roomImageUrl: string;
  element?: ElfElement;
  aspectRatio: "16:9" | "9:16";
}

export interface FallbackInput {
  prompt: string;
  roomImageUrl: string;
}

export function primaryPayload(input: PrimaryInput) {
  return {
    prompt: input.prompt,
    // @Image1 = la photo de la pièce, utilisée comme image de départ (cf. consigne).
    image_urls: [input.roomImageUrl],
    // @Element1 = le lutin (gros plan du parent, ou mascotte). Absent si aucun des deux.
    ...(input.element ? { elements: [input.element] } : {}),
    duration: String(VIDEO_DURATION_SECONDS),
    aspect_ratio: input.aspectRatio,
  };
}

export function fallbackPayload(input: FallbackInput) {
  return {
    prompt: input.prompt,
    start_image_url: input.roomImageUrl,
    duration: String(VIDEO_DURATION_SECONDS),
    generate_audio: false,
    negative_prompt: "people, person, human, face, hands, text, watermark, subtitles, camera movement, zoom, blur",
  };
}

export class FalSubmitError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
  /** Le modèle est indisponible ou refuse les paramètres (ex. pas de 10 s) : on peut basculer sur le secours. */
  get modelUnavailable() {
    return this.status === 404 || this.status === 422 || this.status === 400 || this.status >= 500;
  }
}

function headers() {
  return { Authorization: `Key ${requireEnv("FAL_KEY")}`, "Content-Type": "application/json" };
}

export interface SubmitResult {
  request_id: string;
  status_url?: string;
  response_url?: string;
}

export async function submitToQueue(endpoint: string, payload: unknown, webhookUrl: string): Promise<SubmitResult> {
  const url = `${QUEUE_BASE}/${endpoint}?fal_webhook=${encodeURIComponent(webhookUrl)}`;
  const res = await fetch(url, { method: "POST", headers: headers(), body: JSON.stringify(payload) });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new FalSubmitError(res.status, `fal.ai ${res.status} : ${detail.slice(0, 500)}`);
  }
  const json = (await res.json()) as SubmitResult;
  if (!json.request_id) throw new FalSubmitError(502, "fal.ai : request_id absent");
  return json;
}

/** « fal-ai/kling-video/o1/reference-to-video » → « fal-ai/kling-video » (les URL de statut utilisent l'id d'app). */
function appId(endpoint: string): string {
  return endpoint.split("/").slice(0, 2).join("/");
}

export function defaultResponseUrl(endpoint: string, requestId: string) {
  return `${QUEUE_BASE}/${appId(endpoint)}/requests/${requestId}`;
}
export function defaultStatusUrl(endpoint: string, requestId: string) {
  return `${defaultResponseUrl(endpoint, requestId)}/status`;
}

export type FalStatus = "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "UNKNOWN";

export async function getStatus(statusUrl: string): Promise<FalStatus> {
  const res = await fetch(statusUrl, { headers: headers(), cache: "no-store" });
  if (!res.ok) return "UNKNOWN";
  const json = (await res.json()) as { status?: string };
  return (json.status as FalStatus) ?? "UNKNOWN";
}

export type FalResult = { ok: true; videoUrl: string } | { ok: false; error: string; retryable: boolean };

/**
 * Relit le résultat directement auprès de fal.ai avec notre clé :
 * on ne fait jamais confiance au contenu du webhook pour l'URL de la vidéo.
 */
export async function fetchResult(responseUrl: string): Promise<FalResult> {
  const res = await fetch(responseUrl, { headers: headers(), cache: "no-store" });
  const text = await res.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* corps non JSON */
  }
  if (!res.ok) {
    return { ok: false, error: `fal.ai ${res.status} : ${text.slice(0, 500)}`, retryable: true };
  }
  const url = (json as { video?: { url?: string } } | null)?.video?.url;
  if (!url) return { ok: false, error: "fal.ai : aucune vidéo dans le résultat", retryable: true };
  return { ok: true, videoUrl: url };
}
