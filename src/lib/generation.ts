import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getSettings, type VideoModelId } from "@/lib/settings";
import {
  VIDEO_MODELS,
  VIDEO_DURATION_SECONDS,
  FalSubmitError,
  submitToQueue,
  primaryPayload,
  fallbackPayload,
  fetchResult,
  getStatus,
  defaultResponseUrl,
  defaultStatusUrl,
  type ElfElement,
} from "@/lib/fal";
import { buildPrimaryPrompt, buildFallbackPrompt, nightStartSeconds } from "@/lib/prompt";
import { BUCKETS, MASCOT_REFERENCE, SIGNED_TTL, signedUrl, removeFiles } from "@/lib/storage";
import { sign } from "@/lib/security";
import { optionalEnv, requireEnv, siteUrl } from "@/lib/env";
import { sendVideoFailedEmail, sendVideoReadyEmail } from "@/lib/email";
import type { VideoRow } from "@/lib/types";

/**
 * Orchestration de la génération :
 *
 *   paiement confirmé (webhook Stripe) ─▶ consume_credit ─▶ submitAttempt ─▶ fal.ai (file d'attente)
 *        ─▶ webhook fal ─▶ relecture du résultat ─▶ worker ffmpeg ─▶ webhook worker ─▶ « ready » + email
 *
 * Échec technique du modèle : relance automatique sans débiter (max_auto_retries, 2 par défaut),
 * puis échec définitif et remboursement du crédit.
 */

const MASCOT_DESCRIPTION =
  "felt elf doll with a red pointy hat with a small golden bell, big ears, rosy cheeks and a mischievous smile";

const db = () => supabaseAdmin();

export async function loadVideo(id: string): Promise<VideoRow | null> {
  const { data } = await db().from("videos").select("*").eq("id", id).maybeSingle();
  return (data as VideoRow | null) ?? null;
}

async function updateVideo(id: string, patch: Partial<VideoRow>) {
  const { error } = await db().from("videos").update(patch).eq("id", id);
  if (error) throw new Error(`Mise à jour vidéo ${id} : ${error.message}`);
}

async function userEmail(userId: string): Promise<string | null> {
  const { data } = await db().from("profiles").select("email").eq("id", userId).maybeSingle();
  return (data?.email as string | undefined) ?? null;
}

// ─────────────────────────────────────────────────────────────
// Paiement → démarrage
// ─────────────────────────────────────────────────────────────

export type StartOutcome = "started" | "insufficient" | "not_ready" | "already_started" | "not_found";

/** Débite un crédit (idempotent) puis lance la génération. Appelé par le webhook Stripe ou « Utiliser 1 crédit ». */
export async function payAndStart(userId: string, videoId: string): Promise<StartOutcome> {
  const video = await loadVideo(videoId);
  if (!video || video.user_id !== userId) return "not_found";
  if (!["draft", "awaiting_payment"].includes(video.status)) return "already_started";
  if (!video.room_photo_path || !video.action_en) return "not_ready";

  const { data: outcome, error } = await db().rpc("consume_credit", { p_user: userId, p_video: videoId });
  if (error) throw new Error(`consume_credit : ${error.message}`);
  if (outcome === "insufficient") return "insufficient";
  if (outcome === "not_found") return "not_found";

  // Réservation atomique : un seul appel peut faire passer la vidéo en « queued ».
  const { data: claimed } = await db()
    .from("videos")
    .update({ status: "queued", attempts: 0, last_error: null })
    .eq("id", videoId)
    .in("status", ["draft", "awaiting_payment"])
    .select("id");
  if (!claimed || claimed.length === 0) return "already_started";

  await submitAttempt(videoId);
  return "started";
}

/** « Un problème ? Régénérer gratuitement (une seule fois) ». */
export async function startFreeRegeneration(userId: string, videoId: string): Promise<"started" | "refused"> {
  const { data: claimed } = await db()
    .from("videos")
    .update({ status: "queued", regenerating: true, regenerations_used: 1, attempts: 0, edit_failures: 0, last_error: null })
    .eq("id", videoId)
    .eq("user_id", userId)
    .eq("status", "ready")
    .eq("regenerations_used", 0)
    .is("photos_deleted_at", null)
    .is("deleted_at", null)
    .select("id");
  if (!claimed || claimed.length === 0) return "refused";
  await submitAttempt(videoId);
  return "started";
}

// ─────────────────────────────────────────────────────────────
// Soumission à fal.ai
// ─────────────────────────────────────────────────────────────

async function elfElement(video: VideoRow): Promise<ElfElement | undefined> {
  try {
    if (video.elf_photo_path) {
      const url = await signedUrl(BUCKETS.uploads, video.elf_photo_path, SIGNED_TTL.model);
      return { frontal_image_url: url, reference_image_urls: [url] };
    }
    if (video.borrow_mascot) {
      const [front, side, back] = await Promise.all([
        signedUrl(BUCKETS.mascot, MASCOT_REFERENCE.front, SIGNED_TTL.model),
        signedUrl(BUCKETS.mascot, MASCOT_REFERENCE.side, SIGNED_TTL.model),
        signedUrl(BUCKETS.mascot, MASCOT_REFERENCE.back, SIGNED_TTL.model),
      ]);
      return { frontal_image_url: front, reference_image_urls: [side, back] };
    }
  } catch (err) {
    // Images de référence absentes : on décrit le lutin à la place.
    console.error("[generation] élément lutin indisponible", err);
  }
  return undefined;
}

function elfDescriptionFor(video: VideoRow): string | null {
  if (video.borrow_mascot) return MASCOT_DESCRIPTION;
  return video.elf_description;
}

/** Lance un essai de génération (premier essai, relance automatique ou régénération). */
export async function submitAttempt(videoId: string): Promise<void> {
  const video = await loadVideo(videoId);
  if (!video) return;
  if (!video.room_photo_path || !video.action_en) {
    await finalFailure(video, "Photo ou bêtise manquante");
    return;
  }

  const settings = await getSettings();
  const attemptNo = video.attempts + 1;
  const roomUrl = await signedUrl(BUCKETS.uploads, video.room_photo_path, SIGNED_TTL.model);
  const element = await elfElement(video);
  const promptInput = {
    action: video.action_en,
    elfSource: element ? ("element" as const) : ("described" as const),
    elfDescription: elfDescriptionFor(video),
  };

  // Enregistre l'essai avant l'appel pour disposer d'un identifiant à signer dans l'URL du webhook.
  const preferred: VideoModelId = settings.video_model;
  const { data: attempt, error } = await db()
    .from("generation_attempts")
    .insert({
      video_id: video.id,
      user_id: video.user_id,
      attempt_no: attemptNo,
      is_regeneration: video.regenerating,
      model: preferred,
      endpoint: VIDEO_MODELS[preferred].endpoint,
      duration_seconds: VIDEO_DURATION_SECONDS,
    })
    .select("id")
    .single();
  if (error || !attempt) throw new Error(`Création de l'essai : ${error?.message}`);

  await updateVideo(video.id, { attempts: attemptNo, status: "generating", generation_started_at: new Date().toISOString() });

  const webhook = `${siteUrl()}/api/webhooks/fal?video=${video.id}&attempt=${attempt.id}&token=${sign(`${video.id}:${attempt.id}`)}`;
  const aspectRatio = video.orientation === "portrait" ? "9:16" : "16:9";

  const tryModel = async (model: VideoModelId) => {
    const endpoint = VIDEO_MODELS[model].endpoint;
    const prompt = model === "kling-o1" ? buildPrimaryPrompt(promptInput) : buildFallbackPrompt(promptInput);
    const payload =
      model === "kling-o1"
        ? primaryPayload({ prompt, roomImageUrl: roomUrl, element, aspectRatio })
        : fallbackPayload({ prompt, roomImageUrl: roomUrl });
    const res = await submitToQueue(endpoint, payload, webhook);
    await db()
      .from("generation_attempts")
      .update({
        model,
        endpoint,
        prompt,
        fal_request_id: res.request_id,
        fal_response_url: res.response_url ?? defaultResponseUrl(endpoint, res.request_id),
        fal_status_url: res.status_url ?? defaultStatusUrl(endpoint, res.request_id),
      })
      .eq("id", attempt.id);
    await updateVideo(video.id, { model, fal_request_id: res.request_id });
  };

  try {
    await tryModel(preferred);
  } catch (err) {
    const canFallback =
      err instanceof FalSubmitError && err.modelUnavailable && settings.auto_fallback && preferred === "kling-o1";
    if (canFallback) {
      console.warn("[generation] modèle principal indisponible, bascule sur le secours", (err as Error).message);
      try {
        await tryModel("kling-v3-pro");
        return;
      } catch (err2) {
        await attemptFailed(attempt.id, video.id, (err2 as Error).message);
        return;
      }
    }
    await attemptFailed(attempt.id, video.id, (err as Error).message);
  }
}

// ─────────────────────────────────────────────────────────────
// Fin de génération fal.ai
// ─────────────────────────────────────────────────────────────

interface AttemptRow {
  id: string;
  video_id: string;
  model: VideoModelId;
  status: string;
  duration_seconds: number;
  fal_request_id: string | null;
  fal_response_url: string | null;
  fal_status_url: string | null;
  started_at: string;
}

async function loadAttempt(id: string): Promise<AttemptRow | null> {
  const { data } = await db().from("generation_attempts").select("*").eq("id", id).maybeSingle();
  return (data as AttemptRow | null) ?? null;
}

/** Appelé par le webhook fal.ai (ou la réconciliation). Idempotent. */
export async function completeAttempt(attemptId: string): Promise<void> {
  const attempt = await loadAttempt(attemptId);
  if (!attempt || attempt.status !== "submitted" || !attempt.fal_response_url) return;

  const result = await fetchResult(attempt.fal_response_url);
  if (!result.ok) {
    await attemptFailed(attempt.id, attempt.video_id, result.error);
    return;
  }

  const settings = await getSettings();
  const price = settings.price_per_second_usd[attempt.model] ?? 0;
  const { data: marked } = await db()
    .from("generation_attempts")
    .update({
      status: "succeeded",
      finished_at: new Date().toISOString(),
      cost_usd: Math.round(price * Number(attempt.duration_seconds) * 1000) / 1000,
    })
    .eq("id", attempt.id)
    .eq("status", "submitted")
    .select("id");
  if (!marked || marked.length === 0) return; // déjà traité par un autre appel

  await updateVideo(attempt.video_id, {
    fal_video_url: result.videoUrl,
    status: "editing",
    editing_started_at: new Date().toISOString(),
  });
  await dispatchToWorker(attempt.video_id);
}

async function attemptFailed(attemptId: string, videoId: string, error: string) {
  const { data: marked } = await db()
    .from("generation_attempts")
    .update({ status: "failed", error: error.slice(0, 2000), finished_at: new Date().toISOString() })
    .eq("id", attemptId)
    .eq("status", "submitted")
    .select("id");
  if (!marked || marked.length === 0) return;

  const video = await loadVideo(videoId);
  if (!video) return;
  await updateVideo(videoId, { last_error: error.slice(0, 2000) });

  const settings = await getSettings();
  const retriesDone = video.attempts - 1;
  if (retriesDone < settings.max_auto_retries) {
    console.warn(`[generation] essai ${video.attempts} échoué, relance automatique (vidéo ${videoId})`);
    await submitAttempt(videoId);
    return;
  }
  await finalFailure(video, error);
}

async function finalFailure(video: VideoRow, error: string) {
  if (video.regenerating) {
    // La vidéo d'origine reste disponible ; on rend la régénération gratuite.
    await updateVideo(video.id, {
      status: "ready",
      regenerating: false,
      regenerations_used: 0,
      last_error: `Régénération impossible : ${error}`.slice(0, 2000),
    });
    return;
  }
  await updateVideo(video.id, { status: "failed", last_error: error.slice(0, 2000) });
  await db().rpc("refund_credit", { p_video: video.id });
  const email = await userEmail(video.user_id);
  if (email) await sendVideoFailedEmail(email);
}

// ─────────────────────────────────────────────────────────────
// Montage ffmpeg (worker séparé)
// ─────────────────────────────────────────────────────────────

export async function dispatchToWorker(videoId: string): Promise<boolean> {
  const video = await loadVideo(videoId);
  if (!video || !video.fal_video_url) return false;
  const settings = await getSettings();
  const workerUrl = requireEnv("WORKER_URL").replace(/\/$/, "");

  const job = {
    videoId: video.id,
    sourceUrl: video.fal_video_url,
    sourceOrientation: video.orientation ?? "landscape",
    camLabel: `CAM ${(video.room_label || "SALON").toUpperCase()}`.slice(0, 24),
    startSeconds: nightStartSeconds(`${video.id}:${video.regenerations_used}`),
    style: settings.cctv_style,
    bucket: BUCKETS.videos,
    outputPrefix: `${video.user_id}/${video.id}/${Date.now()}`,
    callbackUrl: `${siteUrl()}/api/webhooks/worker`,
  };

  try {
    const res = await fetch(`${workerUrl}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${requireEnv("WORKER_SECRET")}` },
      body: JSON.stringify(job),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`worker ${res.status}`);
    return true;
  } catch (err) {
    // La réconciliation (cron) relancera l'envoi.
    console.error("[generation] worker injoignable", (err as Error).message);
    return false;
  }
}

export interface WorkerCallback {
  videoId: string;
  ok: boolean;
  error?: string;
  outputs?: { vertical: string; horizontal: string; lastFrame: string };
}

export async function handleWorkerCallback(body: WorkerCallback): Promise<void> {
  const video = await loadVideo(body.videoId);
  if (!video || video.status !== "editing") return;

  if (!body.ok || !body.outputs) {
    const failures = video.edit_failures + 1;
    await updateVideo(video.id, { edit_failures: failures, last_error: `Montage : ${body.error ?? "erreur"}` });
    if (failures <= 2) {
      await updateVideo(video.id, { editing_started_at: new Date().toISOString() });
      await dispatchToWorker(video.id);
    } else {
      await finalFailure(video, `Montage impossible : ${body.error ?? "erreur"}`);
    }
    return;
  }

  // Régénération : on remplace les anciens fichiers.
  const previous = [video.output_vertical_path, video.output_horizontal_path, video.last_frame_path].filter(
    (p) => p && !Object.values(body.outputs!).includes(p),
  );

  const now = new Date();
  const wasRegeneration = video.regenerating;
  await updateVideo(video.id, {
    status: "ready",
    output_vertical_path: body.outputs.vertical,
    output_horizontal_path: body.outputs.horizontal,
    last_frame_path: body.outputs.lastFrame,
    ready_at: now.toISOString(),
    expires_at: video.expires_at ?? new Date(now.getTime() + 30 * 24 * 3600 * 1000).toISOString(),
    regenerating: false,
    fal_video_url: null,
    last_error: null,
  });
  if (previous.length > 0) await removeFiles(BUCKETS.videos, previous);

  // Plus de régénération possible → les photos ne servent plus : suppression immédiate.
  if (wasRegeneration) await deleteVideoPhotos(video);

  if (!video.ready_email_sent_at) {
    const email = await userEmail(video.user_id);
    if (email) await sendVideoReadyEmail(email, video.id);
    await updateVideo(video.id, { ready_email_sent_at: new Date().toISOString() });
  }
}

export async function deleteVideoPhotos(video: Pick<VideoRow, "id" | "room_photo_path" | "elf_photo_path">) {
  await removeFiles(BUCKETS.uploads, [video.room_photo_path, video.elf_photo_path]);
  await updateVideo(video.id, {
    room_photo_path: null,
    elf_photo_path: null,
    photos_deleted_at: new Date().toISOString(),
  });
}

// ─────────────────────────────────────────────────────────────
// Réconciliation (cron) : rien ne doit rester bloqué
// ─────────────────────────────────────────────────────────────

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

/**
 * Relance tout ce qui est bloqué. Sans `videoId`, parcourt toutes les vidéos (tâche planifiée) ;
 * avec, ne regarde que celle-ci (appelé par l'écran d'attente, ce qui évite de dépendre
 * d'une tâche planifiée fréquente).
 */
export async function reconcileStuckJobs(videoId?: string) {
  const report = { paidRestarted: 0, queued: 0, generating: 0, editing: 0 };
  const scope = videoId ? [videoId] : null;

  // 0. Payées (achat enregistré) mais restées en attente de paiement.
  let waitingQ = db().from("videos").select("id, user_id").eq("status", "awaiting_payment").lt("updated_at", minutesAgo(3));
  if (scope) waitingQ = waitingQ.in("id", scope);
  const { data: waiting } = await waitingQ.limit(50);
  for (const v of waiting ?? []) {
    const { count } = await db().from("purchases").select("id", { count: "exact", head: true }).eq("video_id", v.id);
    if (count && count > 0) {
      report.paidRestarted++;
      await payAndStart(v.user_id, v.id).catch((e) => console.error("[reconcile] payAndStart", v.id, e));
    }
  }

  // 1. Payées mais jamais soumises (plantage entre le débit et l'appel fal).
  let queuedQ = db().from("videos").select("id").eq("status", "queued").lt("updated_at", minutesAgo(5));
  if (scope) queuedQ = queuedQ.in("id", scope);
  const { data: queued } = await queuedQ;
  for (const v of queued ?? []) {
    // Réservation atomique : la mise à jour rafraîchit updated_at (trigger), donc un second appel
    // simultané ne trouve plus la ligne et ne soumet pas la vidéo deux fois.
    const { data: claimed } = await db()
      .from("videos")
      .update({ status: "queued" })
      .eq("id", v.id)
      .eq("status", "queued")
      .lt("updated_at", minutesAgo(5))
      .select("id");
    if (!claimed?.length) continue;
    report.queued++;
    await submitAttempt(v.id).catch((e) => console.error("[reconcile] queued", v.id, e));
  }

  // 2. Génération sans nouvelles depuis 15 min : on interroge fal.ai.
  let generatingQ = db().from("videos").select("id").eq("status", "generating").lt("generation_started_at", minutesAgo(15));
  if (scope) generatingQ = generatingQ.in("id", scope);
  const { data: generating } = await generatingQ;
  for (const v of generating ?? []) {
    report.generating++;
    const { data: attempt } = await db()
      .from("generation_attempts")
      .select("*")
      .eq("video_id", v.id)
      .eq("status", "submitted")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!attempt) continue;
    const a = attempt as AttemptRow;
    const status = a.fal_status_url ? await getStatus(a.fal_status_url) : "UNKNOWN";
    const age = Date.now() - new Date(a.started_at).getTime();
    if (status === "COMPLETED") await completeAttempt(a.id);
    else if (age > 45 * 60_000) await attemptFailed(a.id, v.id, `Délai dépassé (statut fal : ${status})`);
  }

  // 3. Montage sans réponse du worker depuis 15 min.
  let editingQ = db().from("videos").select("id").eq("status", "editing").lt("editing_started_at", minutesAgo(15));
  if (scope) editingQ = editingQ.in("id", scope);
  const { data: editing } = await editingQ;
  for (const v of editing ?? []) {
    report.editing++;
    await handleWorkerCallback({ videoId: v.id, ok: false, error: "le worker n'a pas répondu" });
  }
  return report;
}

export function falConfigured() {
  return Boolean(optionalEnv("FAL_KEY"));
}
