import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { requireEnv } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getPack } from "@/lib/packs";
import { payAndStart } from "@/lib/generation";

export const maxDuration = 60;

/**
 * Seule source de vérité pour le paiement : la génération démarre ICI,
 * après vérification de la signature Stripe — jamais sur le retour de page.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const raw = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(raw, signature ?? "", requireEnv("STRIPE_WEBHOOK_SECRET"));
  } catch (err) {
    console.error("[stripe] signature invalide", (err as Error).message);
    return new Response("Signature invalide", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid") return Response.json({ received: true, pending: true });

    const meta = session.metadata ?? {};
    const userId = meta.user_id;
    const pack = getPack(meta.pack ?? "");
    if (!userId || !pack) {
      console.error("[stripe] métadonnées manquantes", session.id);
      return Response.json({ received: true, ignored: true });
    }
    const videoId = meta.video_id || null;

    const { error } = await supabaseAdmin().rpc("fulfill_purchase", {
      p_user: userId,
      p_session: session.id,
      p_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null,
      p_pack: pack.id,
      p_credits: pack.credits,
      p_amount: session.amount_total ?? pack.priceCents,
      p_currency: session.currency ?? "eur",
      p_video: videoId,
      p_waiver: meta.waiver_accepted_at || new Date(event.created * 1000).toISOString(),
    });
    if (error) {
      console.error("[stripe] fulfill_purchase", error.message);
      return new Response("Erreur base de données", { status: 500 }); // Stripe réessaiera
    }

    if (videoId) {
      try {
        const outcome = await payAndStart(userId, videoId);
        console.info(`[stripe] vidéo ${videoId} : ${outcome}`);
      } catch (err) {
        // Les crédits sont acquis ; la réconciliation (cron) relancera la vidéo.
        console.error("[stripe] démarrage de la génération", err);
      }
    }
  }

  return Response.json({ received: true });
}
