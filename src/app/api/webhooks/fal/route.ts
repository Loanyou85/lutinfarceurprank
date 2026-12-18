import { verify } from "@/lib/security";
import { completeAttempt } from "@/lib/generation";

export const maxDuration = 60;

/**
 * Notification de fin de génération fal.ai.
 * Authentifiée par un jeton HMAC propre à chaque essai (dans l'URL), puis le résultat
 * est relu directement chez fal.ai avec notre clé : le corps reçu n'est jamais pris pour argent comptant.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const video = url.searchParams.get("video") ?? "";
  const attempt = url.searchParams.get("attempt") ?? "";
  const token = url.searchParams.get("token");
  if (!verify(`${video}:${attempt}`, token)) return new Response("Jeton invalide", { status: 401 });

  await request.text().catch(() => ""); // corps ignoré volontairement
  try {
    await completeAttempt(attempt);
  } catch (err) {
    console.error("[fal] traitement du webhook", err);
    return new Response("Erreur", { status: 500 }); // fal réessaiera ; la réconciliation prendra le relais sinon
  }
  return Response.json({ received: true });
}
