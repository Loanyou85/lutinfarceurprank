"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client-fetch";

export function VideoActions({ videoId, canRegenerate }: { videoId: string; canRegenerate: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function regenerate() {
    setBusy(true);
    setError(null);
    const res = await postJson(`/api/videos/${videoId}/regenerate`);
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    router.push(`/creer/${videoId}/generation`);
  }

  return (
    <div className="space-y-3">
      <a href={`/api/videos/${videoId}/download?format=vertical`} className="btn btn-ghost btn-block" download>
        ⬇ Télécharger la vidéo (MP4)
      </a>
      <a href={`/api/videos/${videoId}/download?format=horizontal`} className="block min-h-11 py-2 text-center text-[15px] text-white/70 underline underline-offset-4" download>
        Format horizontal (pour la télé ou l&apos;ordinateur)
      </a>
      <Link href="/creer" prefetch={false} className="btn btn-ghost btn-block">
        ＋ Créer une nouvelle vidéo <span className="font-normal text-white/60">(1 crédit)</span>
      </Link>

      {canRegenerate &&
        (confirming ? (
          <div className="card space-y-3 p-4">
            <p className="text-[15px]">On relance la même photo et la même bêtise, sans utiliser de crédit. Une seule fois par vidéo.</p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={busy}>Annuler</button>
              <button type="button" className="btn btn-primary" onClick={regenerate} disabled={busy}>{busy ? "…" : "Régénérer"}</button>
            </div>
          </div>
        ) : (
          <button type="button" className="block min-h-12 w-full text-center text-[15px] text-white/70 underline underline-offset-4" onClick={() => setConfirming(true)}>
            Un problème ? Régénérer gratuitement (une seule fois)
          </button>
        ))}
      {error && <p role="alert" className="rounded-2xl bg-berry/20 p-3 text-[15px]">{error}</p>}
    </div>
  );
}
