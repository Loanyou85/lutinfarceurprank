import "server-only";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminEmails } from "@/lib/env";
import type { ProfileRow } from "@/lib/types";

export async function getUser(): Promise<User | null> {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/** Pour les pages : redirige vers l'inscription si besoin, puis revient à `next`. */
export async function requireUser(next: string): Promise<User> {
  const user = await getUser();
  if (!user) redirect(`/connexion?next=${encodeURIComponent(next)}`);
  return user;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Pour les routes API : lève une HttpError 401 si non connecté. */
export async function requireApiUser(): Promise<User> {
  const user = await getUser();
  if (!user) throw new HttpError(401, "Votre session a expiré. Reconnectez-vous.");
  return user;
}

export async function getProfile(userId: string): Promise<ProfileRow | null> {
  const { data } = await supabaseAdmin().from("profiles").select("*").eq("id", userId).maybeSingle();
  return (data as ProfileRow | null) ?? null;
}

export async function isAdmin(user: User): Promise<boolean> {
  if (user.email && adminEmails().includes(user.email.toLowerCase())) return true;
  const profile = await getProfile(user.id);
  return Boolean(profile?.is_admin);
}

/** Convertit une erreur en réponse JSON propre, en français. */
export function errorResponse(err: unknown): Response {
  if (err instanceof HttpError) return Response.json({ error: err.message }, { status: err.status });
  console.error(err);
  return Response.json({ error: "Oups, une erreur est survenue. Réessayez dans un instant." }, { status: 500 });
}
