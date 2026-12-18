"use client";

import { useState } from "react";
import { postJson } from "@/lib/client-fetch";
import type { AppSettings } from "@/lib/settings";

export function AdminSettingsForm({ settings }: { settings: AppSettings }) {
  const [s, setS] = useState({
    video_model: settings.video_model,
    auto_fallback: settings.auto_fallback,
    cctv_style: settings.cctv_style,
    price_o1: settings.price_per_second_usd["kling-o1"],
    price_v3: settings.price_per_second_usd["kling-v3-pro"],
    usd_to_eur: settings.usd_to_eur,
    min_brightness: settings.min_brightness,
    min_sharpness: settings.min_sharpness,
    max_auto_retries: settings.max_auto_retries,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const num = (k: keyof typeof s) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: Number(e.target.value) });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await postJson("/api/admin/settings", s);
    setMsg(res.ok ? "Réglages enregistrés (actifs sous 30 s)." : res.error);
  }

  const row = "flex items-center justify-between gap-3 py-2";
  return (
    <form onSubmit={save} className="card divide-y divide-white/10 px-4 text-[15px]">
      <label className={row}>
        Modèle vidéo
        <select className="field !min-h-10 !w-auto !py-1" value={s.video_model} onChange={(e) => setS({ ...s, video_model: e.target.value as AppSettings["video_model"] })}>
          <option value="kling-o1">Kling O1 Reference-to-Video (principal)</option>
          <option value="kling-v3-pro">Kling 3.0 Pro image-to-video (secours)</option>
        </select>
      </label>
      <label className={row}>
        Bascule auto sur le secours
        <input type="checkbox" checked={s.auto_fallback} onChange={(e) => setS({ ...s, auto_fallback: e.target.checked })} />
      </label>
      <label className={row}>
        Rendu caméra
        <select className="field !min-h-10 !w-auto !py-1" value={s.cctv_style} onChange={(e) => setS({ ...s, cctv_style: e.target.value as AppSettings["cctv_style"] })}>
          <option value="bw">Noir et blanc</option>
          <option value="nightvision">Vision nocturne verte</option>
        </select>
      </label>
      <label className={row}>$/s Kling O1<input className="field !min-h-10 !w-28 !py-1" type="number" step="0.001" value={s.price_o1} onChange={num("price_o1")} /></label>
      <label className={row}>$/s Kling 3.0 Pro<input className="field !min-h-10 !w-28 !py-1" type="number" step="0.001" value={s.price_v3} onChange={num("price_v3")} /></label>
      <label className={row}>Taux USD → EUR<input className="field !min-h-10 !w-28 !py-1" type="number" step="0.01" value={s.usd_to_eur} onChange={num("usd_to_eur")} /></label>
      <label className={row}>Luminosité minimale (0–255)<input className="field !min-h-10 !w-28 !py-1" type="number" value={s.min_brightness} onChange={num("min_brightness")} /></label>
      <label className={row}>Netteté minimale<input className="field !min-h-10 !w-28 !py-1" type="number" value={s.min_sharpness} onChange={num("min_sharpness")} /></label>
      <label className={row}>Relances automatiques<input className="field !min-h-10 !w-28 !py-1" type="number" min={0} max={5} value={s.max_auto_retries} onChange={num("max_auto_retries")} /></label>
      <div className="py-3">
        <button type="submit" className="btn btn-primary btn-block">Enregistrer</button>
        {msg && <p className="mt-2 text-center text-white/70" role="status">{msg}</p>}
      </div>
    </form>
  );
}
