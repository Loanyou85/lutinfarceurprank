import { errorResponse, requireApiUser } from "@/lib/auth";
import { getOwnedVideoApi } from "@/lib/videos";

/** Interrogé toutes les quelques secondes par l'écran d'attente. */
export async function GET(_request: Request, ctx: RouteContext<"/api/videos/[id]/status">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    const video = await getOwnedVideoApi(user.id, id);
    return Response.json(
      { status: video.status, paid: video.credit_consumed, regenerating: video.regenerating },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    return errorResponse(err);
  }
}
