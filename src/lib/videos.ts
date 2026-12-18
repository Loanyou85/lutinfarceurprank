import "server-only";
import { notFound } from "next/navigation";
import { HttpError } from "@/lib/auth";
import { loadVideo } from "@/lib/generation";
import type { VideoRow, VideoStatus } from "@/lib/types";

/** Pour les routes API : la vidéo doit appartenir à l'utilisateur. */
export async function getOwnedVideoApi(userId: string, videoId: string): Promise<VideoRow> {
  if (!/^[0-9a-f-]{36}$/i.test(videoId)) throw new HttpError(404, "Vidéo introuvable.");
  const video = await loadVideo(videoId);
  if (!video || video.user_id !== userId) throw new HttpError(404, "Vidéo introuvable.");
  return video;
}

/** Pour les pages. */
export async function getOwnedVideoPage(userId: string, videoId: string): Promise<VideoRow> {
  if (!/^[0-9a-f-]{36}$/i.test(videoId)) notFound();
  const video = await loadVideo(videoId);
  if (!video || video.user_id !== userId) notFound();
  return video;
}

export const EDITABLE_STATUSES: VideoStatus[] = ["draft", "awaiting_payment"];

export function assertEditable(video: VideoRow) {
  if (!EDITABLE_STATUSES.includes(video.status)) {
    throw new HttpError(409, "Cette vidéo est déjà lancée : elle ne peut plus être modifiée.");
  }
}

/** Étape du parcours où reprendre une vidéo. */
export function resumePath(video: VideoRow): string {
  if (["queued", "generating", "editing"].includes(video.status)) return `/creer/${video.id}/generation`;
  if (video.status === "ready" || video.status === "failed") return `/videos/${video.id}`;
  if (!video.room_photo_path) return `/creer/${video.id}/photo`;
  if (!video.action_en) return `/creer/${video.id}/betise`;
  return `/creer/${video.id}/paiement`;
}
