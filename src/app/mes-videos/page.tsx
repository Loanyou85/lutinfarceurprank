import type { Metadata } from "next";
import Link from "next/link";
import { getProfile, requireUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { BUCKETS, SIGNED_TTL, signedUrl } from "@/lib/storage";
import { resumePath } from "@/lib/videos";
import { getPreset } from "@/lib/mischiefs";
import { SiteHeader } from "@/components/SiteHeader";
import { FlowMain } from "@/components/FlowHeader";
import type { VideoRow } from "@/lib/types";

export const metadata: Metadata = { title: "Mes vidéos", robots: { index: false } };
export const dynamic = "force-dynamic";

const LABELS: Record<string, string> = {
  draft: "Brouillon",
  awaiting_payment: "En attente de paiement",
  queued: "En préparation",
  generating: "En cours",
  editing: "Montage",
  ready: "Prête",
  failed: "Échec · crédit rendu",
};

export default async function MesVideosPage({ searchParams }: PageProps<"/mes-videos">) {
  const user = await requireUser("/mes-videos");
  const sp = await searchParams;
  const profile = await getProfile(user.id);
  const { data } = await supabaseAdmin()
    .from("videos")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  const videos = ((data ?? []) as VideoRow[]).filter((v) => v.status !== "draft" || v.room_photo_path);
  const thumbs = await Promise.all(
    videos.map((v) => (v.last_frame_path && !v.deleted_at ? signedUrl(BUCKETS.videos, v.last_frame_path, SIGNED_TTL.view).catch(() => null) : null)),
  );
  const credits = profile?.credits ?? 0;

  return (
    <>
      <SiteHeader />
      <FlowMain>
        <h1 className="text-[2rem] font-bold tracking-[-0.05em]">Mes vidéos</h1>
        {sp.paiement === "ok" && <p className="mt-3 rounded-2xl bg-white/10 p-3 text-[15px]">Merci ! Vos crédits apparaissent dès que la banque confirme le paiement.</p>}

        <div className="card mt-5 flex items-center justify-between gap-3 p-4">
          <div>
            <p className="text-[13px] text-white/55">Crédits restants</p>
            <p className="text-[1.75rem] font-bold tracking-[-0.04em]">{credits}</p>
          </div>
          <Link href="/credits" className="btn btn-ghost">Acheter des crédits</Link>
        </div>

        <Link href="/creer" prefetch={false} className="btn btn-primary btn-block btn-lg mt-4">
          🎄 Générer une vidéo
        </Link>

        <ul className="mt-6 space-y-3">
          {videos.length === 0 && <li className="text-center text-white/60">Aucune vidéo pour l&apos;instant.</li>}
          {videos.map((v, i) => {
            const preset = getPreset(v.mischief_preset);
            return (
              <li key={v.id}>
                <Link href={resumePath(v)} prefetch={false} className="card flex items-center gap-3 p-3 hover:bg-white/[0.08]">
                  {thumbs[i] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbs[i]!} alt="" className="h-16 w-16 flex-none rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-16 w-16 flex-none items-center justify-center rounded-xl bg-white/[0.06] text-2xl" aria-hidden="true">{preset?.emoji ?? "🎬"}</span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{preset?.label ?? v.mischief_custom ?? "Vidéo du lutin"}</span>
                    <span className="block text-[14px] text-white/55">
                      {new Date(v.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} · {v.deleted_at ? "Supprimée (30 jours)" : LABELS[v.status]}
                    </span>
                  </span>
                  <span className="text-white/40" aria-hidden="true">›</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 text-center">
          <Link href="/compte" className="inline-flex min-h-12 items-center text-[15px] text-white/70 underline underline-offset-4">Mon compte</Link>
        </p>
      </FlowMain>
    </>
  );
}
