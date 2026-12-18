import { errorResponse, requireApiUser } from "@/lib/auth";
import { assertEditable, getOwnedVideoApi } from "@/lib/videos";
import { InvalidImageError, prepareImage } from "@/lib/image";
import { analyzePhoto } from "@/lib/claude";
import { getSettings } from "@/lib/settings";
import { BUCKETS, removeFiles, uploadFile } from "@/lib/storage";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { CHECK_MESSAGES, type CheckProblem } from "@/lib/check-messages";

export const maxDuration = 60;

const MAX_BYTES = 12 * 1024 * 1024;
const MAX_CHECKS_PER_VIDEO = 20;

function fail(problems: CheckProblem[], status = 200) {
  const unique = [...new Set(problems)];
  return Response.json(
    { ok: false, problems: unique.map((code) => ({ code, ...CHECK_MESSAGES[code] })) },
    { status },
  );
}

/**
 * Reçoit la photo de la pièce (kind=room) ou le gros plan du lutin (kind=elf),
 * la normalise (EXIF supprimés) et la vérifie AVANT de l'accepter :
 * netteté, luminosité, aucune personne ni visage, lutin visible.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/videos/[id]/photo">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    const video = await getOwnedVideoApi(user.id, id);
    assertEditable(video);

    const kind = new URL(request.url).searchParams.get("kind") === "elf" ? "elf" : "room";
    const form = await request.formData();
    const file = form.get("photo");
    const borrow = form.get("borrow") === "1";
    if (!(file instanceof File) || file.size === 0) return fail(["unreadable"], 400);
    if (file.size > MAX_BYTES) return fail(["unreadable"], 413);

    const checkCount = Number((video.checks as Record<string, unknown>)?.count ?? 0);
    if (checkCount >= MAX_CHECKS_PER_VIDEO) return fail(["too_many_tries"], 429);

    let prepared;
    try {
      prepared = await prepareImage(Buffer.from(await file.arrayBuffer()));
    } catch (err) {
      if (err instanceof InvalidImageError) return fail(["unreadable"]);
      throw err;
    }

    const settings = await getSettings();
    const db = supabaseAdmin();
    const bumpCount = (extra: Record<string, unknown> = {}) =>
      db.from("videos").update({ checks: { ...video.checks, ...extra, count: checkCount + 1 } }).eq("id", video.id);

    // 1. Contrôles techniques locaux, gratuits : on évite un appel au modèle si la photo est inutilisable.
    const local: CheckProblem[] = [];
    if (prepared.brightness < settings.min_brightness) local.push("too_dark");
    if (prepared.sharpness < settings.min_sharpness) local.push("too_blurry");
    if (local.length > 0) {
      await bumpCount({ [`last_${kind}`]: { brightness: prepared.brightness, sharpness: prepared.sharpness, local } });
      return fail(local);
    }

    // 2. Analyse visuelle.
    let analysis;
    try {
      analysis = await analyzePhoto(prepared.preview, kind);
    } catch (err) {
      console.error("[photo] analyse impossible", err);
      return Response.json(
        { error: "La vérification de la photo n'a pas abouti. Réessayez dans un instant." },
        { status: 503 },
      );
    }

    const problems: CheckProblem[] = [];
    if (analysis.people_visible) problems.push("person");
    if (analysis.face_visible) problems.push("face");
    if (analysis.too_blurry) problems.push("too_blurry");
    if (analysis.too_dark) problems.push("too_dark");
    if (kind === "room") {
      if (!analysis.is_indoor_room) problems.push("not_room");
      if (!borrow && !analysis.elf_visible) problems.push("no_elf");
    } else if (!analysis.elf_visible) {
      problems.push("no_elf_closeup");
    }

    const checkRecord = {
      brightness: prepared.brightness,
      sharpness: prepared.sharpness,
      analysis,
      problems,
      at: new Date().toISOString(),
    };

    if (problems.length > 0) {
      await bumpCount({ [`last_${kind}`]: checkRecord });
      return fail(problems);
    }

    // 3. Photo validée : stockage privé.
    const path = `${user.id}/${video.id}/${kind}-${Date.now()}.jpg`;
    await uploadFile(BUCKETS.uploads, path, prepared.jpeg, "image/jpeg");

    const patch: Record<string, unknown> = {
      checks: { ...video.checks, [kind]: checkRecord, count: checkCount + 1 },
    };
    if (kind === "room") {
      await removeFiles(BUCKETS.uploads, [video.room_photo_path]);
      Object.assign(patch, {
        room_photo_path: path,
        orientation: prepared.orientation,
        room_label: analysis.room_label_fr.toUpperCase().slice(0, 16) || "SALON",
        borrow_mascot: borrow,
        // La description du gros plan, plus précise, prime si elle existe déjà.
        elf_description: video.elf_photo_path ? video.elf_description : analysis.elf_description || null,
      });
    } else {
      await removeFiles(BUCKETS.uploads, [video.elf_photo_path]);
      Object.assign(patch, {
        elf_photo_path: path,
        elf_description: analysis.elf_description || video.elf_description,
        borrow_mascot: false,
      });
    }
    const { error } = await db.from("videos").update(patch).eq("id", video.id);
    if (error) throw new Error(error.message);

    return Response.json({ ok: true, orientation: prepared.orientation });
  } catch (err) {
    return errorResponse(err);
  }
}
