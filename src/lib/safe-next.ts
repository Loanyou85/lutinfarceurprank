/** N'accepte que des chemins internes pour les redirections (« /creer », pas « //evil.com »). */
export function safeNext(next: unknown, fallback = "/creer"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
