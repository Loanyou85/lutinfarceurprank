import { errorResponse, requireApiUser } from "@/lib/auth";
import { getOwnedVideoApi } from "@/lib/videos";
import { startFreeRegeneration } from "@/lib/generation";

export const maxDuration = 60;

/** Régénération gratuite, une seule fois par vidéo, tant que la photo est conservée (48 h). */
export async function POST(_request: Request, ctx: RouteContext<"/api/videos/[id]/regenerate">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    await getOwnedVideoApi(user.id, id);
    const outcome = await startFreeRegeneration(user.id, id);
    if (outcome === "refused") {
      return Response.json(
        { error: "La régénération gratuite a déjà été utilisée ou la photo n'est plus disponible." },
        { status: 409 },
      );
    }
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
