import { after } from "next/server";
import { errorResponse, requireApiUser } from "@/lib/auth";
import { getOwnedVideoApi } from "@/lib/videos";
import { reconcileStuckJobs } from "@/lib/generation";

const IN_PROGRESS = ["awaiting_payment", "queued", "generating", "editing"];
const STALE_MS = 3 * 60_000;

/** Interrogé toutes les quelques secondes par l'écran d'attente. */
export async function GET(_request: Request, ctx: RouteContext<"/api/videos/[id]/status">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    const video = await getOwnedVideoApi(user.id, id);

    // Rien n'a bougé depuis un moment : on vérifie si la vidéo est bloquée, après la réponse.
    if (IN_PROGRESS.includes(video.status) && Date.now() - new Date(video.updated_at).getTime() > STALE_MS) {
      after(() => reconcileStuckJobs(video.id).catch((e) => console.error("[status] reconcile", video.id, e)));
    }

    return Response.json(
      { status: video.status, paid: video.credit_consumed, regenerating: video.regenerating },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    return errorResponse(err);
  }
}
