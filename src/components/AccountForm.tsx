"use client";

import { useState } from "react";
import { postJson } from "@/lib/client-fetch";

export function AccountForm({ email, marketing: initialMarketing }: { email: string; marketing: boolean }) {
  const [marketing, setMarketing] = useState(initialMarketing);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle(value: boolean) {
    setMarketing(value);
    const res = await postJson("/api/account/preferences", { marketing: value });
    if (!res.ok) setMarketing(!value);
  }

  async function remove() {
    setBusy(true);
    setError(null);
    const res = await postJson("/api/account/delete", { confirm });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    window.location.href = "/?compte=supprime";
  }

  return (
    <div className="space-y-6">
      <div className="card p-4">
        <p className="text-[13px] text-white/55">Email</p>
        <p className="font-medium">{email}</p>
      </div>

      <label className="check card p-4">
        <input type="checkbox" checked={marketing} onChange={(e) => toggle(e.target.checked)} />
        <span>Recevoir des idées de bêtises par email.</span>
      </label>

      <form action="/auth/deconnexion" method="post">
        <button type="submit" className="btn btn-ghost btn-block">Se déconnecter</button>
      </form>

      <section className="rounded-2xl border border-berry/40 bg-berry/10 p-4" aria-labelledby="suppr">
        <h2 id="suppr" className="text-[1.1rem] font-bold">Supprimer mon compte et mes données</h2>
        <p className="mt-1 text-[15px] text-white/75">
          Photos, vidéos, historique et crédits restants sont effacés définitivement. Cette action est irréversible.
        </p>
        <label htmlFor="confirm" className="mt-3 block text-[15px]">Tapez <strong>SUPPRIMER</strong> pour confirmer</label>
        <input id="confirm" className="field mt-2" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoCapitalize="characters" />
        {error && <p role="alert" className="mt-2 text-[15px]">{error}</p>}
        <button type="button" className="btn btn-block mt-3 bg-berry text-white" onClick={remove} disabled={busy || confirm !== "SUPPRIMER"}>
          {busy ? "Suppression…" : "Supprimer définitivement"}
        </button>
      </section>
    </div>
  );
}
