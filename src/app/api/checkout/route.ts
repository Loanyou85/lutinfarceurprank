import { z } from "zod";
import { errorResponse, requireApiUser } from "@/lib/auth";
import { getPack } from "@/lib/packs";
import { stripe } from "@/lib/stripe";
import { siteUrl } from "@/lib/env";
import { getOwnedVideoApi, assertEditable } from "@/lib/videos";
import { supabaseAdmin } from "@/lib/supabase/admin";

const Body = z.object({
  pack: z.enum(["single", "pass", "pack5"]),
  videoId: z.uuid().nullable().optional(),
  waiver: z.literal(true),
});

/**
 * Crée une session Stripe Checkout (carte, Apple Pay, Google Pay selon le tableau de bord Stripe).
 * La génération ne démarre QU'À la réception du webhook Stripe, jamais au retour sur le site.
 */
export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return Response.json(
        { error: "Cochez la case pour demander l'exécution immédiate avant de payer." },
        { status: 400 },
      );
    }
    const pack = getPack(body.data.pack)!;
    const videoId = body.data.videoId ?? null;
    const waiverAt = new Date().toISOString();

    if (videoId) {
      const video = await getOwnedVideoApi(user.id, videoId);
      assertEditable(video);
      if (!video.room_photo_path || !video.action_en) {
        return Response.json({ error: "Il manque la photo ou la bêtise." }, { status: 400 });
      }
      await supabaseAdmin().from("videos").update({ status: "awaiting_payment" }).eq("id", videoId);
    }

    const metadata = {
      user_id: user.id,
      pack: pack.id,
      credits: String(pack.credits),
      video_id: videoId ?? "",
      waiver_accepted_at: waiverAt,
    };

    const base = siteUrl();
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      customer_email: user.email ?? undefined,
      client_reference_id: user.id,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: pack.priceCents,
            product_data: {
              name: `Lutin Farceur Prank — ${pack.name}`,
              description: `${pack.credits} crédit${pack.credits > 1 ? "s" : ""} vidéo. ${pack.description}`,
            },
          },
        },
      ],
      metadata,
      payment_intent_data: { metadata },
      custom_text: {
        submit: {
          message:
            "Vous avez demandé l'exécution immédiate : vous renoncez à votre droit de rétractation pour ce contenu numérique. Les crédits non utilisés restent sur votre compte.",
        },
      },
      success_url: videoId ? `${base}/creer/${videoId}/generation?paiement=ok` : `${base}/mes-videos?paiement=ok`,
      cancel_url: videoId ? `${base}/creer/${videoId}/paiement?annule=1` : `${base}/credits?annule=1`,
    });

    return Response.json({ url: session.url });
  } catch (err) {
    return errorResponse(err);
  }
}
