import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireEnv } from "@/lib/env";

let cached: SupabaseClient | null = null;

/**
 * Client Supabase « service_role » : contourne la RLS.
 * À n'utiliser QUE côté serveur, après avoir vérifié l'identité de l'utilisateur.
 */
export function supabaseAdmin(): SupabaseClient {
  if (!cached) {
    cached = createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}
