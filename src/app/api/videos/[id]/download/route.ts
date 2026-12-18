import { NextResponse } from "next/server";
import { errorResponse, requireApiUser } from "@/lib/auth";
import { getOwnedVideoApi } from "@/lib/videos";
import { BUCKETS, SIGNED_TTL, signedUrl } from "@/lib/storage";

/** Téléchargement MP4 via un lien signé de 5 minutes. ?format=vertical|horizontal */
export async function GET(request: Request, ctx: RouteContext<"/api/videos/[id]/download">) {
  try {
    const user = await requireApiUser();
    const { id } = await ctx.params;
    const video = await getOwnedVideoApi(user.id, id);
    const format = new URL(request.url).searchParams.get("format") === "horizontal" ? "horizontal" : "vertical";
    const path = format === "horizontal" ? video.output_horizontal_path : video.output_vertical_path;
    if (video.status !== "ready" || !path) {
      return Response.json({ error: "Cette vidéo n'est pas disponible." }, { status: 404 });
    }
    const room = (video.room_label ?? "salon")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[^a-z]+/g, "-")
      .replace(/^-|-$/g, "");
    const url = await signedUrl(BUCKETS.videos, path, SIGNED_TTL.download, {
      download: `lutin-cam-${room}-${format}.mp4`,
    });
    return NextResponse.redirect(url, { status: 302 });
  } catch (err) {
    return errorResponse(err);
  }
}
