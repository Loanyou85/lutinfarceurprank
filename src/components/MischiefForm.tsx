"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MISCHIEF_CUSTOM_MAX, MISCHIEF_PRESETS } from "@/lib/mischiefs";
import { postJson } from "@/lib/client-fetch";

export function MischiefForm({ videoId, initialPreset, initialCustom }: { videoId: string; initialPreset: string | null; initialCustom: string | null }) {
  const router = useRouter();
  const [preset, setPreset] = useState<string | null>(initialPreset);
  const [custom, setCustom] = useState(initialCustom ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canGo = Boolean(preset) || custom.trim().length > 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await postJson<{ ok: boolean; reason?: string }>(`/api/videos/${videoId}/mischief`, { preset, custom: custom.trim() || null });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    if (!res.data.ok) {
      setBusy(false);
      return setError(res.data.reason ?? "Essayez une autre bêtise.");
    }
    router.push(`/creer/${videoId}/paiement`);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset>
        <legend className="sr-only">Bêtises proposées</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {MISCHIEF_PRESETS.map((m) => {
            const selected = preset === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setPreset(selected ? null : m.id)}
                className={`flex min-h-[96px] flex-col items-start justify-between rounded-2xl border-2 p-3.5 text-left text-[0.98rem] font-semibold leading-snug transition-colors ${
                  selected ? "border-white/80 bg-white/[0.12]" : "border-white/12 bg-black/45 backdrop-blur-md"
                }`}
              >
                <span className="text-2xl" aria-hidden="true">{m.emoji}</span>
                {m.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="custom" className="block font-semibold">
          Décrivez sa bêtise <span className="font-normal text-white/70">(facultatif)</span>
        </label>
        <textarea
          id="custom"
          className="field mt-2 min-h-24 resize-none"
          maxLength={MISCHIEF_CUSTOM_MAX}
          placeholder="Ex. : il construit un igloo avec les guimauves"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
        <p className="mt-1 text-right text-sm text-white/65" aria-live="polite">
          {custom.length}/{MISCHIEF_CUSTOM_MAX}
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border border-berry/50 bg-berry/15 p-4">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={!canGo || busy}>
        {busy ? "Un instant…" : "Continuer"}
      </button>
    </form>
  );
}
