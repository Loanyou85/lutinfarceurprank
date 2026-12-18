import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isAdmin, requireUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getSettings } from "@/lib/settings";
import { formatEuros } from "@/lib/packs";
import { AdminSettingsForm } from "@/components/AdminSettingsForm";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Frais Stripe estimés (cartes européennes standard) : 1,5 % + 0,25 €. */
const stripeFee = (cents: number) => Math.round(cents * 0.015 + 25);
const VAT = 1.2;

export default async function AdminPage() {
  const user = await requireUser("/admin");
  if (!(await isAdmin(user))) notFound();
  const db = supabaseAdmin();
  const settings = await getSettings();
  const since = new Date(Date.now() - 90 * 86400_000).toISOString();

  const [{ data: purchases }, { data: attempts }, { data: videos }] = await Promise.all([
    db.from("purchases").select("amount_cents, credits, pack, created_at").gte("created_at", since),
    db.from("generation_attempts").select("video_id, model, status, cost_usd, duration_seconds, attempt_no, is_regeneration, started_at, error").gte("started_at", since).order("started_at", { ascending: false }),
    db.from("videos").select("id, status, attempts, credit_consumed, credit_refunded").gte("created_at", since).eq("credit_consumed", true),
  ]);

  const p = purchases ?? [];
  const a = attempts ?? [];
  const v = videos ?? [];
  const revenueTtc = p.reduce((s, x) => s + x.amount_cents, 0);
  const revenueHt = Math.round(revenueTtc / VAT);
  const fees = p.reduce((s, x) => s + stripeFee(x.amount_cents), 0);
  const falUsd = a.reduce((s, x) => s + Number(x.cost_usd || 0), 0);
  const falEur = Math.round(falUsd * settings.usd_to_eur * 100);
  const margin = revenueHt - fees - falEur;
  const delivered = v.filter((x) => x.status === "ready").length;
  const failedVideos = v.filter((x) => x.status === "failed").length;
  const failedAttempts = a.filter((x) => x.status === "failed").length;
  const creditsSold = p.reduce((s, x) => s + x.credits, 0);

  const byModel = Object.entries(
    a.reduce<Record<string, { n: number; ok: number; cost: number }>>((acc, x) => {
      const k = (acc[x.model] ??= { n: 0, ok: 0, cost: 0 });
      k.n++;
      if (x.status === "succeeded") k.ok++;
      k.cost += Number(x.cost_usd || 0);
      return acc;
    }, {}),
  );

  const kpis = [
    ["Ventes (90 j)", String(p.length)],
    ["CA TTC", formatEuros(revenueTtc)],
    ["CA HT", formatEuros(revenueHt)],
    ["Frais Stripe estimés", formatEuros(fees)],
    ["Coût fal.ai", `${formatEuros(falEur)} (${falUsd.toFixed(2)} $)`],
    ["Marge brute", formatEuros(margin)],
    ["Marge par vente", p.length ? formatEuros(Math.round(margin / p.length)) : "—"],
    ["Vidéos livrées", String(delivered)],
    ["Coût moyen / vidéo livrée", delivered ? formatEuros(Math.round(falEur / delivered)) : "—"],
    ["CA HT moyen / crédit", creditsSold ? formatEuros(Math.round(revenueHt / creditsSold)) : "—"],
    ["Taux d'échec (essais)", a.length ? `${Math.round((failedAttempts / a.length) * 100)} %` : "—"],
    ["Taux d'échec (vidéos)", v.length ? `${Math.round((failedVideos / v.length) * 100)} %` : "—"],
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-[2rem] font-bold tracking-[-0.05em]">Tableau de bord</h1>
      <p className="text-white/60">90 derniers jours. CA HT calculé avec une TVA de 20 %.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-[13px] text-white/55">{label}</p>
            <p className="mt-1 text-[1.35rem] font-bold tracking-[-0.03em]">{value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[1.4rem] font-bold">Par modèle</h2>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full text-left text-[14px]">
          <thead className="text-white/55"><tr><th className="p-3">Modèle</th><th className="p-3">Essais</th><th className="p-3">Réussis</th><th className="p-3">Coût</th></tr></thead>
          <tbody>
            {byModel.map(([model, k]) => (
              <tr key={model} className="border-t border-white/10"><td className="p-3">{model}</td><td className="p-3">{k.n}</td><td className="p-3">{k.ok}</td><td className="p-3">{k.cost.toFixed(2)} $</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-[1.4rem] font-bold">Dernières générations</h2>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full text-left text-[14px]">
          <thead className="text-white/55"><tr><th className="p-3">Date</th><th className="p-3">Modèle</th><th className="p-3">Durée</th><th className="p-3">Coût</th><th className="p-3">Essai n°</th><th className="p-3">Statut</th></tr></thead>
          <tbody>
            {a.slice(0, 50).map((x, i) => (
              <tr key={i} className="border-t border-white/10" title={x.error ?? ""}>
                <td className="p-3">{new Date(x.started_at).toLocaleString("fr-FR")}</td>
                <td className="p-3">{x.model}{x.is_regeneration ? " (régén.)" : ""}</td>
                <td className="p-3">{x.duration_seconds} s</td>
                <td className="p-3">{Number(x.cost_usd).toFixed(3)} $</td>
                <td className="p-3">{x.attempt_no}</td>
                <td className="p-3">{x.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-[1.4rem] font-bold">Réglages (sans redéployer)</h2>
      <div className="mt-3 max-w-xl">
        <AdminSettingsForm settings={settings} />
      </div>
    </main>
  );
}
