import { z } from "zod";
import { errorResponse, requireApiUser } from "@/lib/auth";
import { assertEditable, getOwnedVideoApi } from "@/lib/videos";
import { getPreset, MISCHIEF_CUSTOM_MAX } from "@/lib/mischiefs";
import { mischiefToAction } from "@/lib/claude";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const maxDuration = 60;

const Body = z.object({
  preset: z.string().max(40).nullable().optional(),
  custom: z.string().max(MISCHIEF_CUSTOM_MAX).nullable().optional(),
});

export async function POST(request: Request, ctx: RouteContext<"/api/videos/[id]/mischief">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    const video = await getOwnedVideoApi(user.id, id);
    assertEditable(video);

    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return Response.json({ error: `La description fait ${MISCHIEF_CUSTOM_MAX} caractères maximum.` }, { status: 400 });
    }
    const preset = getPreset(body.data.preset ?? null);
    const custom = (body.data.custom ?? "").trim();
    if (!preset && custom.length === 0) {
      return Response.json({ error: "Choisissez une bêtise ou décrivez-la." }, { status: 400 });
    }

    let action: string;
    if (custom.length === 0 && preset) {
      action = preset.action; // bêtise proposée : action déjà prête, aucun appel au modèle
    } else {
      const idea = preset ? `${preset.label}. Précision : ${custom}` : custom;
      const result = await mischiefToAction(idea);
      if (!result.allowed) {
        return Response.json({ ok: false, reason: result.reason_fr || "Essayez une autre bêtise, plus douce." });
      }
      action = result.action.trim();
    }

    const { error } = await supabaseAdmin()
      .from("videos")
      .update({ mischief_preset: preset?.id ?? null, mischief_custom: custom || null, action_en: action })
      .eq("id", video.id);
    if (error) throw new Error(error.message);
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
