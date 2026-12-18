import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { BUCKETS, removeFiles, removePrefix } from "@/lib/storage";
import { deleteVideoPhotos } from "@/lib/generation";

/**
 * Durées de conservation (RGPD) :
 *  - photos : supprimées dès qu'elles ne servent plus — au plus tard 48 h après la livraison
 *    (le temps d'utiliser la régénération gratuite), immédiatement après une régénération,
 *    1 h après un échec définitif, 24 h après un parcours abandonné ;
 *  - vidéos et dernière image : 30 jours après la livraison ;
 *  - brouillons abandonnés : supprimés après 7 jours.
 */
export const RETENTION = {
  photosAfterReadyHours: 48,
  photosAfterFailureHours: 1,
  photosAbandonedHours: 24,
  videoDays: 30,
  draftDays: 7,
};

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export async function purgeExpiredData() {
  const db = supabaseAdmin();
  const report = { photos: 0, videos: 0, drafts: 0 };

  const photoQueries = [
    db.from("videos").select("id, room_photo_path, elf_photo_path").eq("status", "ready").lt("ready_at", hoursAgo(RETENTION.photosAfterReadyHours)),
    db.from("videos").select("id, room_photo_path, elf_photo_path").eq("status", "failed").lt("updated_at", hoursAgo(RETENTION.photosAfterFailureHours)),
    db.from("videos").select("id, room_photo_path, elf_photo_path").in("status", ["draft", "awaiting_payment"]).lt("updated_at", hoursAgo(RETENTION.photosAbandonedHours)),
  ];
  for (const q of photoQueries) {
    const { data } = await q.is("photos_deleted_at", null).limit(200);
    for (const v of data ?? []) {
      if (!v.room_photo_path && !v.elf_photo_path) continue;
      await deleteVideoPhotos(v);
      report.photos++;
    }
  }

  const { data: expired } = await db
    .from("videos")
    .select("id, output_vertical_path, output_horizontal_path, last_frame_path")
    .lt("expires_at", new Date().toISOString())
    .is("deleted_at", null)
    .limit(200);
  for (const v of expired ?? []) {
    await removeFiles(BUCKETS.videos, [v.output_vertical_path, v.output_horizontal_path, v.last_frame_path]);
    await db
      .from("videos")
      .update({ deleted_at: new Date().toISOString(), output_vertical_path: null, output_horizontal_path: null, last_frame_path: null })
      .eq("id", v.id);
    report.videos++;
  }

  const { data: drafts } = await db
    .from("videos")
    .delete()
    .in("status", ["draft", "awaiting_payment"])
    .eq("credit_consumed", false)
    .lt("updated_at", hoursAgo(RETENTION.draftDays * 24))
    .select("id");
  report.drafts = drafts?.length ?? 0;

  return report;
}

/** « Supprimer mon compte et mes données » : fichiers, lignes en base, compte d'authentification. */
export async function deleteAccount(userId: string) {
  await removePrefix(BUCKETS.uploads, userId);
  await removePrefix(BUCKETS.videos, userId);
  // La suppression de auth.users entraîne (on delete cascade) profil, vidéos, essais, achats, journal.
  const { error } = await supabaseAdmin().auth.admin.deleteUser(userId);
  if (error) throw new Error(`Suppression du compte : ${error.message}`);
}
