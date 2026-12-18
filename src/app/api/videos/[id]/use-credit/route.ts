import { errorResponse, requireApiUser } from "@/lib/auth";
import { getOwnedVideoApi } from "@/lib/videos";
import { payAndStart } from "@/lib/generation";
import { z } from "zod";

export const maxDuration = 60;

const Body = z.object({ waiver: z.literal(true) });

/** Lance la génération avec un crédit déjà acheté. */
export async function POST(request: Request, ctx: RouteContext<"/api/videos/[id]/use-credit">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    await getOwnedVideoApi(user.id, id);
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return Response.json({ error: "Cochez la case pour demander l'exécution immédiate." }, { status: 400 });
    }
    const outcome = await payAndStart(user.id, id);
    if (outcome === "insufficient") return Response.json({ error: "Vous n'avez plus de crédit." }, { status: 402 });
    if (outcome === "not_ready") return Response.json({ error: "Il manque la photo ou la bêtise." }, { status: 400 });
    if (outcome === "not_found") return Response.json({ error: "Vidéo introuvable." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
