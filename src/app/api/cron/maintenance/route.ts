import { requireEnv } from "@/lib/env";
import { safeEqual } from "@/lib/security";
import { reconcileStuckJobs, payAndStart } from "@/lib/generation";
import { purgeExpiredData } from "@/lib/retention";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const maxDuration = 300;

/**
 * Tâche planifiée (toutes les 10 min, cf. vercel.json) :
 *  - relance les générations bloquées ;
 *  - démarre les vidéos payées dont le démarrage a échoué ;
 *  - supprime photos et vidéos arrivées à échéance (RGPD).
 * Vercel Cron envoie « Authorization: Bearer $CRON_SECRET ».
 */
export async function GET(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  if (!safeEqual(auth, `Bearer ${requireEnv("CRON_SECRET")}`)) return new Response("Non autorisé", { status: 401 });

  const db = supabaseAdmin();
  let paidRestarted = 0;
  const { data: waiting } = await db
    .from("videos")
    .select("id, user_id")
    .eq("status", "awaiting_payment")
    .lt("updated_at", new Date(Date.now() - 5 * 60_000).toISOString())
    .limit(50);
  for (const v of waiting ?? []) {
    const { count } = await db.from("purchases").select("id", { count: "exact", head: true }).eq("video_id", v.id);
    if (count && count > 0) {
      await payAndStart(v.user_id, v.id).catch((e) => console.error("[cron] payAndStart", v.id, e));
      paidRestarted++;
    }
  }

  const reconcile = await reconcileStuckJobs();
  const purge = await purgeExpiredData();
  return Response.json({ paidRestarted, reconcile, purge });
}
