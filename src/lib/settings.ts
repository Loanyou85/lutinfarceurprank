import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type VideoModelId = "kling-o1" | "kling-v3-pro";
export type CctvStyle = "bw" | "nightvision";

export interface AppSettings {
  video_model: VideoModelId;
  auto_fallback: boolean;
  cctv_style: CctvStyle;
  price_per_second_usd: Record<VideoModelId, number>;
  usd_to_eur: number;
  min_brightness: number;
  min_sharpness: number;
  max_auto_retries: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  video_model: "kling-o1",
  auto_fallback: true,
  cctv_style: "bw",
  price_per_second_usd: { "kling-o1": 0.112, "kling-v3-pro": 0.112 },
  usd_to_eur: 0.92,
  min_brightness: 28,
  min_sharpness: 18,
  max_auto_retries: 2,
};

let cache: { at: number; value: AppSettings } | null = null;
const TTL_MS = 30_000;

/**
 * Réglages lus en base (table app_settings) : modifiables depuis /admin sans redéployer.
 * Mis en cache 30 s par instance.
 */
export async function getSettings(): Promise<AppSettings> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.value;
  const { data, error } = await supabaseAdmin().from("app_settings").select("key, value");
  if (error) {
    console.error("[settings] lecture impossible, valeurs par défaut utilisées", error.message);
    return DEFAULT_SETTINGS;
  }
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const row of data ?? []) merged[row.key as string] = row.value;
  const value = merged as unknown as AppSettings;
  cache = { at: Date.now(), value };
  return value;
}

export async function updateSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
  const { error } = await supabaseAdmin()
    .from("app_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  cache = null;
}
