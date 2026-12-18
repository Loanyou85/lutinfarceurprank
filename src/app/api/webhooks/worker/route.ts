import { z } from "zod";
import { verify } from "@/lib/security";
import { handleWorkerCallback, loadVideo } from "@/lib/generation";

export const maxDuration = 60;

const Body = z.object({
  videoId: z.uuid(),
  ok: z.boolean(),
  error: z.string().max(4000).optional(),
  outputs: z
    .object({ vertical: z.string(), horizontal: z.string(), lastFrame: z.string() })
    .optional(),
});

/** Fin du montage ffmpeg. Corps signé en HMAC-SHA256 avec WORKER_SECRET (en-tête X-Worker-Signature). */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verify(raw, request.headers.get("x-worker-signature"), "WORKER_SECRET")) {
    return new Response("Signature invalide", { status: 401 });
  }
  const parsed = Body.safeParse(JSON.parse(raw));
  if (!parsed.success) return new Response("Corps invalide", { status: 400 });

  const video = await loadVideo(parsed.data.videoId);
  if (!video) return new Response("Inconnue", { status: 404 });
  if (parsed.data.outputs) {
    const prefix = `${video.user_id}/${video.id}/`;
    const all = Object.values(parsed.data.outputs);
    if (!all.every((p) => p.startsWith(prefix) && !p.includes(".."))) {
      return new Response("Chemins invalides", { status: 400 });
    }
  }
  await handleWorkerCallback(parsed.data);
  return Response.json({ received: true });
}
