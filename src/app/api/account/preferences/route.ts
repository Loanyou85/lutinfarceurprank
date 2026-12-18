import { z } from "zod";
import { errorResponse, requireApiUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

const Body = z.object({ marketing: z.boolean() });

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json({ error: "Requête invalide." }, { status: 400 });
    await supabaseAdmin().from("profiles").update({ marketing_opt_in: body.data.marketing }).eq("id", user.id);
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
