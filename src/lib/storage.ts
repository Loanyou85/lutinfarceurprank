import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const BUCKETS = { uploads: "uploads", videos: "videos", mascot: "mascot" } as const;

/** Durées de validité des liens signés (secondes). */
export const SIGNED_TTL = {
  /** Lien transmis à fal.ai pour lire les photos : le temps de la génération. */
  model: 60 * 60,
  /** Affichage d'une vidéo / image dans le navigateur. */
  view: 60 * 30,
  /** Téléchargement. */
  download: 60 * 5,
};

export async function uploadFile(bucket: string, path: string, body: Buffer, contentType: string) {
  const { error } = await supabaseAdmin().storage.from(bucket).upload(path, body, { contentType, upsert: true });
  if (error) throw new Error(`Upload ${bucket}/${path} : ${error.message}`);
}

export async function signedUrl(
  bucket: string,
  path: string,
  expiresIn: number,
  opts?: { download?: string },
): Promise<string> {
  const { data, error } = await supabaseAdmin()
    .storage.from(bucket)
    .createSignedUrl(path, expiresIn, opts?.download ? { download: opts.download } : undefined);
  if (error || !data) throw new Error(`Lien signé ${bucket}/${path} : ${error?.message}`);
  return data.signedUrl;
}

export async function downloadFile(bucket: string, path: string): Promise<Buffer> {
  const { data, error } = await supabaseAdmin().storage.from(bucket).download(path);
  if (error || !data) throw new Error(`Lecture ${bucket}/${path} : ${error?.message}`);
  return Buffer.from(await data.arrayBuffer());
}

export async function removeFiles(bucket: string, paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => Boolean(p));
  if (list.length === 0) return;
  const { error } = await supabaseAdmin().storage.from(bucket).remove(list);
  if (error) console.error(`[storage] suppression ${bucket}`, error.message);
}

/** Supprime tout un « dossier » (préfixe) d'un bucket, page par page. */
export async function removePrefix(bucket: string, prefix: string) {
  const store = supabaseAdmin().storage.from(bucket);
  for (let guard = 0; guard < 50; guard++) {
    const { data, error } = await store.list(prefix, { limit: 100 });
    if (error || !data || data.length === 0) return;
    const files = data.filter((f) => f.id).map((f) => `${prefix}/${f.name}`);
    const folders = data.filter((f) => !f.id).map((f) => `${prefix}/${f.name}`);
    for (const folder of folders) await removePrefix(bucket, folder);
    if (files.length === 0) return;
    await store.remove(files);
  }
}

/** Images de référence de la mascotte (poupée en feutre photographiée), stockées côté serveur. */
export const MASCOT_REFERENCE = {
  front: "reference/face.jpg",
  side: "reference/profil.jpg",
  back: "reference/dos.jpg",
};
