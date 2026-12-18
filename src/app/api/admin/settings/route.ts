import { z } from "zod";
import { errorResponse, HttpError, isAdmin, requireApiUser } from "@/lib/auth";
import { updateSetting } from "@/lib/settings";

const Body = z.object({
  video_model: z.enum(["kling-o1", "kling-v3-pro"]),
  auto_fallback: z.boolean(),
  cctv_style: z.enum(["bw", "nightvision"]),
  price_o1: z.number().min(0).max(5),
  price_v3: z.number().min(0).max(5),
  usd_to_eur: z.number().min(0.1).max(3),
  min_brightness: z.number().min(0).max(255),
  min_sharpness: z.number().min(0).max(5000),
  max_auto_retries: z.number().int().min(0).max(5),
});

/** Réglages modifiables sans redéployer (réservé aux administrateurs). */
export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    if (!(await isAdmin(user))) throw new HttpError(403, "Accès réservé.");
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json({ error: "Valeurs invalides." }, { status: 400 });
    const b = body.data;
    await updateSetting("video_model", b.video_model);
    await updateSetting("auto_fallback", b.auto_fallback);
    await updateSetting("cctv_style", b.cctv_style);
    await updateSetting("price_per_second_usd", { "kling-o1": b.price_o1, "kling-v3-pro": b.price_v3 });
    await updateSetting("usd_to_eur", b.usd_to_eur);
    await updateSetting("min_brightness", b.min_brightness);
    await updateSetting("min_sharpness", b.min_sharpness);
    await updateSetting("max_auto_retries", b.max_auto_retries);
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
