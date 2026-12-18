import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

const Body = z.object({
  email: z.email(),
  code: z.string().regex(/^\d{6,8}$/),
  next: z.string().optional(),
});

/** Code à 6 chiffres reçu dans l'email : permet de rester dans le même navigateur. */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Le code contient 6 chiffres." }, { status: 400 });
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.verifyOtp({
    email: parsed.data.email.toLowerCase(),
    token: parsed.data.code,
    type: "email",
  });
  if (error) return Response.json({ error: "Code incorrect ou expiré. Demandez un nouvel email." }, { status: 400 });
  return Response.json({ ok: true, next: safeNext(parsed.data.next) });
}
