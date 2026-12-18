import "server-only";
import { optionalEnv, siteUrl } from "@/lib/env";

/**
 * Emails transactionnels via l'API Resend (https://resend.com).
 * Sans RESEND_API_KEY, l'email est seulement journalisé (pratique en développement).
 * Les emails de connexion (lien magique) sont envoyés par Supabase Auth.
 */
async function send(to: string, subject: string, html: string, text: string) {
  const key = optionalEnv("RESEND_API_KEY");
  const from = optionalEnv("EMAIL_FROM") ?? "Lutin Farceur Prank <bonjour@lutinfarceurprank.fr>";
  if (!key) {
    console.info(`[email] (non envoyé, RESEND_API_KEY absente) → ${to} : ${subject}\n${text}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, html, text }),
  });
  if (!res.ok) console.error("[email] échec d'envoi", res.status, await res.text().catch(() => ""));
}

function layout(title: string, body: string, cta: { label: string; href: string }) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#0F1B33;font-family:Arial,Helvetica,sans-serif;color:#FFF7EC">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:480px;background:#16264a;border-radius:20px;padding:32px">
<tr><td style="font-size:14px;color:#E8B74A;letter-spacing:.08em;text-transform:uppercase">Lutin Farceur Prank</td></tr>
<tr><td style="padding-top:12px;font-size:24px;font-weight:bold;line-height:1.3">${title}</td></tr>
<tr><td style="padding-top:12px;font-size:16px;line-height:1.6;color:#FFF7EC">${body}</td></tr>
<tr><td style="padding-top:24px"><a href="${cta.href}" style="display:inline-block;background:#C8362E;color:#FFF7EC;text-decoration:none;font-weight:bold;font-size:17px;padding:16px 28px;border-radius:999px">${cta.label}</a></td></tr>
<tr><td style="padding-top:24px;font-size:12px;color:#b9b2a6">Vidéo créée par IA à partir de votre photo. Elle sera supprimée automatiquement dans 30 jours.</td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendVideoReadyEmail(to: string, videoId: string) {
  const href = `${siteUrl()}/videos/${videoId}`;
  await send(
    to,
    "🎄 Votre lutin a été filmé cette nuit !",
    layout(
      "La vidéo de votre lutin est prête 🎄",
      "La caméra a tout enregistré. Ouvrez la vidéo, lancez le <b>Mode révélation</b> au petit-déjeuner… et regardez la tête des enfants !",
      { label: "Voir la vidéo", href },
    ),
    `La vidéo de votre lutin est prête : ${href}`,
  );
}

export async function sendVideoFailedEmail(to: string) {
  const href = `${siteUrl()}/mes-videos`;
  await send(
    to,
    "Votre lutin n'a pas pu être filmé (crédit rendu)",
    layout(
      "Le lutin a fait tomber la caméra…",
      "Nous n'avons pas réussi à créer votre vidéo malgré plusieurs essais. <b>Votre crédit vous a été rendu</b> : vous pouvez relancer une vidéo quand vous voulez, avec une autre photo si possible.",
      { label: "Réessayer", href },
    ),
    `Votre vidéo n'a pas pu être créée, votre crédit vous a été rendu : ${href}`,
  );
}
