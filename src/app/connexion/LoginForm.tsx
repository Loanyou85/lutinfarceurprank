"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/client-fetch";

export function LoginForm({ next, linkError }: { next: string; linkError: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [terms, setTerms] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(linkError ? "Ce lien a expiré ou a déjà servi. Recevez-en un nouveau." : null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function sendLink(e?: React.FormEvent) {
    e?.preventDefault();
    if (!terms) {
      setError("Cochez la case pour accepter les CGV et la politique de confidentialité.");
      return;
    }
    setBusy(true);
    setError(null);
    const res = await postJson("/api/auth/magic-link", { email, acceptTerms: true, marketing, next });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setSent(true);
    setCooldown(60);
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await postJson<{ next: string }>("/api/auth/verify-code", { email, code: code.replace(/\s/g, ""), next });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    router.replace(res.data.next);
    router.refresh();
  }

  if (sent) {
    return (
      <section aria-labelledby="titre" className="fade-up">
        <p className="text-5xl" aria-hidden="true">📬</p>
        <h1 id="titre" className="mt-3 text-3xl font-semibold">Regardez vos emails</h1>
        <p className="mt-2 text-lg text-cream/85">
          Nous avons envoyé un lien de connexion à <strong className="text-cream">{email}</strong>. Touchez-le, de
          préférence <strong className="text-cream">sur ce téléphone</strong>.
        </p>

        <form onSubmit={verifyCode} className="card mt-6 p-5">
          <label htmlFor="code" className="block text-lg font-semibold">
            Ou saisissez le code reçu
          </label>
          <input
            id="code"
            className="field mt-3 text-center font-mono text-2xl tracking-[0.4em]"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={9}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-block mt-4" disabled={busy || code.replace(/\s/g, "").length < 6}>
            {busy ? "Vérification…" : "Continuer"}
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 rounded-2xl bg-berry/20 p-4 text-cream">
            {error}
          </p>
        )}

        <div className="mt-6 space-y-1 text-cream/80">
          <p>Rien reçu ? Pensez à regarder dans les courriers indésirables.</p>
          <button
            type="button"
            className="inline-flex min-h-12 items-center font-semibold text-gold underline disabled:text-cream/50 disabled:no-underline"
            onClick={() => sendLink()}
            disabled={cooldown > 0 || busy}
          >
            {cooldown > 0 ? `Renvoyer l'email (dans ${cooldown} s)` : "Renvoyer l'email"}
          </button>
          <br />
          <button type="button" className="inline-flex min-h-12 items-center underline" onClick={() => setSent(false)}>
            Changer d&apos;adresse
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="titre" className="fade-up">
      <h1 id="titre" className="text-3xl font-semibold">Où vous envoyer la vidéo&nbsp;?</h1>
      <p className="mt-2 text-lg text-cream/85">
        Pas de mot de passe : on vous envoie un lien de connexion, et un email quand la vidéo est prête.
      </p>

      <form onSubmit={sendLink} className="mt-6 space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="mb-2 block text-lg font-semibold">
            Votre email
          </label>
          <input
            id="email"
            type="email"
            className="field"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="vous@exemple.fr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <label className="check">
          <input type="checkbox" required checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span>
            J&apos;accepte les{" "}
            <Link href="/cgv" target="_blank" className="link">CGV</Link> et la{" "}
            <Link href="/confidentialite" target="_blank" className="link">politique de confidentialité</Link>.
          </span>
        </label>

        <label className="check">
          <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
          <span>Recevoir des idées de bêtises par email.</span>
        </label>

        {error && (
          <p role="alert" className="rounded-2xl bg-berry/20 p-4 text-cream">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy || !email.includes("@") || !terms}>
          {busy ? "Envoi…" : "Recevoir mon lien"}
        </button>
      </form>
    </section>
  );
}
