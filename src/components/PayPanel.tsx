"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PACKS, formatEuros, pricePerVideo, type PackId } from "@/lib/packs";
import { postJson } from "@/lib/client-fetch";

/**
 * Paiement (toujours AVANT la génération).
 * - Crédits disponibles et une vidéo à lancer : « Lancer ma vidéo (1 crédit) ».
 * - Sinon : choix de l'offre, puis Stripe Checkout.
 */
export function PayPanel({ videoId, credits }: { videoId: string | null; credits: number }) {
  const router = useRouter();
  const useCredit = Boolean(videoId) && credits > 0;
  const [pack, setPack] = useState<PackId>("pass");
  const [waiver, setWaiver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lfp_pack") as PackId | null;
      if (saved && PACKS.some((p) => p.id === saved)) setPack(saved);
    } catch {
      /* navigation privée */
    }
  }, []);

  async function go() {
    if (!waiver) return setError("Cochez la case pour demander l'exécution immédiate.");
    setBusy(true);
    setError(null);
    if (useCredit && videoId) {
      const res = await postJson(`/api/videos/${videoId}/use-credit`, { waiver: true });
      if (!res.ok) {
        setBusy(false);
        return setError(res.error);
      }
      router.push(`/creer/${videoId}/generation`);
      return;
    }
    const res = await postJson<{ url: string }>("/api/checkout", { pack, videoId, waiver: true });
    if (!res.ok || !res.data.url) {
      setBusy(false);
      return setError(res.ok ? "Le paiement n'a pas pu démarrer." : res.error);
    }
    window.location.href = res.data.url;
  }

  const selected = PACKS.find((p) => p.id === pack)!;

  return (
    <div className="space-y-5">
      {useCredit ? (
        <div className="card p-5">
          <p className="text-lg font-semibold">
            Il vous reste {credits} crédit{credits > 1 ? "s" : ""} 🎁
          </p>
          <p className="text-white/80">Cette vidéo utilisera 1 crédit.</p>
        </div>
      ) : (
        <fieldset className="space-y-2.5">
          <legend className="mb-2 font-semibold">Choisissez votre offre</legend>
          {PACKS.map((p) => {
            const active = p.id === pack;
            return (
              <label
                key={p.id}
                className={`relative flex min-h-[72px] cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 backdrop-blur-md transition-colors ${
                  active ? "border-white/80 bg-white/[0.12]" : "border-white/12 bg-black/45"
                }`}
              >
                <input type="radio" name="pack" value={p.id} checked={active} onChange={() => setPack(p.id)} className="sr-only" />
                <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 ${active ? "border-white" : "border-white/50"}`} aria-hidden="true">
                  {active && <span className="h-3 w-3 rounded-full bg-white" />}
                </span>
                <span className="flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">
                    {p.name}
                    {p.badge && <span className="rounded-full bg-berry px-2 py-0.5 text-xs font-semibold text-white">{p.badge}</span>}
                  </span>
                  <span className="block text-sm text-white/75">
                    {p.credits > 1 ? `${p.credits} vidéos · ${pricePerVideo(p)} la vidéo` : "Une vidéo"}
                  </span>
                </span>
                <span className="font-display text-xl font-semibold">{formatEuros(p.priceCents)}</span>
              </label>
            );
          })}
        </fieldset>
      )}

      <label className="check">
        <input type="checkbox" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} required />
        <span>Je demande l&apos;exécution immédiate et je reconnais perdre mon droit de rétractation pour ce contenu numérique.</span>
      </label>

      {error && (
        <p role="alert" className="rounded-2xl border border-berry/50 bg-berry/15 p-4">
          {error}
        </p>
      )}

      <button type="button" className="btn btn-primary btn-block btn-lg" onClick={go} disabled={busy || !waiver}>
        {busy ? "Un instant…" : useCredit ? "Lancer ma vidéo (1 crédit)" : `Payer ${formatEuros(selected.priceCents)}${videoId ? " et lancer la vidéo" : ""}`}
      </button>
      {!useCredit && (
        <p className="text-center text-sm text-white/75">
          🔒 Paiement sécurisé par Stripe · Carte, Apple Pay, Google Pay
          <br />
          Les crédits non utilisés restent sur votre compte.
        </p>
      )}
    </div>
  );
}
