import { requireEnv } from "@/lib/env";
import { safeEqual } from "@/lib/security";
import { reconcileStuckJobs } from "@/lib/generation";
import { purgeExpiredData } from "@/lib/retention";

export const maxDuration = 300;

/**
 * Tâche planifiée (1 fois par jour sur le plan Vercel gratuit, cf. vercel.json ;
 * toutes les 10 min possible en Pro ou via un cron externe) :
 *  - relance les générations bloquées (l'écran d'attente le fait aussi en direct) ;
 *  - supprime photos et vidéos arrivées à échéance (RGPD).
 * Vercel Cron envoie « Authorization: Bearer $CRON_SECRET ».
 */
export async function GET(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  if (!safeEqual(auth, `Bearer ${requireEnv("CRON_SECRET")}`)) return new Response("Non autorisé", { status: 401 });

  const reconcile = await reconcileStuckJobs();
  const purge = await purgeExpiredData();
  return Response.json({ reconcile, purge });
}
