import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";

const Body = z.object({
  email: z.email().max(254),
  acceptTerms: z.literal(true),
  marketing: z.boolean().default(false),
  next: z.string().optional(),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: "Vérifiez votre adresse email et acceptez les CGV et la politique de confidentialité." },
      { status: 400 },
    );
  }
  const { email, marketing } = parsed.data;
  const next = safeNext(parsed.data.next);
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithOtp({
    email: email.toLowerCase(),
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${siteUrl()}/auth/confirm?next=${encodeURIComponent(next)}`,
      // Consentements enregistrés dans le profil à la création du compte (trigger SQL).
      data: { marketing_opt_in: marketing, terms_accepted_at: new Date().toISOString() },
    },
  });
  if (error) {
    const tooMany = error.status === 429;
    return Response.json(
      {
        error: tooMany
          ? "Un email vient d'être envoyé. Patientez une minute avant d'en redemander un."
          : "Impossible d'envoyer l'email pour le moment. Réessayez.",
      },
      { status: tooMany ? 429 : 500 },
    );
  }
  return Response.json({ ok: true });
}
