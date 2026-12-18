import { z } from "zod";
import { errorResponse, requireApiUser } from "@/lib/auth";
import { deleteAccount } from "@/lib/retention";
import { supabaseServer } from "@/lib/supabase/server";

const Body = z.object({ confirm: z.literal("SUPPRIMER") });

/** « Supprimer mon compte et mes données » */
export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json({ error: "Tapez SUPPRIMER pour confirmer." }, { status: 400 });
    await deleteAccount(user.id);
    const supabase = await supabaseServer();
    await supabase.auth.signOut().catch(() => undefined);
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
