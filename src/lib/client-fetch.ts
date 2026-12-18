/** Petit utilitaire côté navigateur : POST JSON avec message d'erreur en français. */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; status: number; data?: unknown };

export async function postJson<T = unknown>(url: string, body?: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data?.error ?? "Une erreur est survenue. Réessayez.", status: res.status, data };
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, error: "Pas de connexion internet ? Réessayez dans un instant.", status: 0 };
  }
}
