import { z } from "zod";
import { errorResponse, requireApiUser } from "@/lib/auth";
import { assertEditable, getOwnedVideoApi } from "@/lib/videos";
import { supabaseAdmin } from "@/lib/supabase/admin";

const Body = z.object({ borrow: z.boolean() });

/** « Pas de lutin à la maison ? On vous prête le nôtre » */
export async function POST(request: Request, ctx: RouteContext<"/api/videos/[id]/mascot">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    const video = await getOwnedVideoApi(user.id, id);
    assertEditable(video);
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json({ error: "Requête invalide." }, { status: 400 });
    await supabaseAdmin().from("videos").update({ borrow_mascot: body.data.borrow }).eq("id", video.id);
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
