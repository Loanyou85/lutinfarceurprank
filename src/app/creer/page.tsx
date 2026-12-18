import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { resumePath } from "@/lib/videos";
import type { VideoRow } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Point d'entrée du parcours : reprend le brouillon en cours (moins de 24 h) ou en crée un. */
export default async function CreerPage() {
  const user = await requireUser("/creer");
  const db = supabaseAdmin();
  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { data: existing } = await db
    .from("videos")
    .select("*")
    .eq("user_id", user.id)
    .in("status", ["draft", "awaiting_payment"])
    .gt("updated_at", since)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing) redirect(resumePath(existing as VideoRow));

  const { data: created, error } = await db.from("videos").insert({ user_id: user.id }).select("id").single();
  if (error || !created) throw new Error("Impossible de démarrer une nouvelle vidéo.");
  redirect(`/creer/${created.id}/photo`);
}
