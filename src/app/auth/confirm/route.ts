import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

/**
 * Lien magique. Modèle d'email Supabase à configurer :
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}
 * (voir README). Fonctionne même si le lien est ouvert dans un autre navigateur.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = (url.searchParams.get("type") ?? "email") as EmailOtpType;
  let next = url.searchParams.get("next") ?? "/creer";
  // {{ .RedirectTo }} contient l'URL complète /auth/confirm?next=… : on récupère le « next » interne.
  try {
    if (next.startsWith("http")) next = new URL(next).searchParams.get("next") ?? "/creer";
  } catch {
    next = "/creer";
  }
  const target = safeNext(next);

  if (tokenHash) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(target, url.origin));
  }
  return NextResponse.redirect(new URL(`/connexion?erreur=lien&next=${encodeURIComponent(target)}`, url.origin));
}
