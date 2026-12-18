"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Bandeau cookies : « Refuser » est aussi simple et visible qu'« Accepter ».
 * Les outils de statistiques ne sont chargés qu'après accord.
 * Le choix est conservé 6 mois (recommandation CNIL), puis redemandé.
 */
type Consent = "accepted" | "refused";
const KEY = "lfp_consent";
const MAX_AGE_MS = 182 * 24 * 3600 * 1000;
const EVENT = "lfp-consent-change";
const OPEN_EVENT = "lfp-open-cookie-banner";

function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { value, at } = JSON.parse(raw) as { value: Consent; at: number };
    if (Date.now() - at > MAX_AGE_MS) return null;
    return value;
  } catch {
    return null;
  }
}

function writeConsent(value: Consent) {
  localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() }));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function useConsent() {
  return useSyncExternalStore(subscribe, readConsent, () => "pending" as const);
}

export function ManageCookiesButton() {
  return (
    <button
      type="button"
      className="inline-flex min-h-12 items-center text-left underline-offset-4 hover:underline"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Gérer les cookies
    </button>
  );
}

export function CookieBanner() {
  const consent = useConsent();
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const open = () => setForceOpen(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const analyticsSrc = process.env.NEXT_PUBLIC_ANALYTICS_SRC;
  const analyticsDomain = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN;
  // Sans outil de statistiques configuré, aucun cookie soumis à consentement : pas de bandeau.
  const visible = Boolean(analyticsSrc) && consent !== "pending" && (consent === null || forceOpen);

  const choose = (value: Consent) => {
    writeConsent(value);
    setForceOpen(false);
    if (value === "refused" && consent === "accepted") window.location.reload(); // décharge les statistiques
  };

  return (
    <>
      {consent === "accepted" && analyticsSrc && (
        <Script src={analyticsSrc} data-domain={analyticsDomain} strategy="afterInteractive" defer />
      )}
      {visible && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          className="fixed inset-x-0 bottom-0 z-[90] p-3 sm:p-4"
        >
          <div className="card mx-auto max-w-xl bg-night-2 p-4 shadow-2xl sm:p-5">
            <p id="cookie-title" className="font-display text-lg">Un petit cookie ? 🍪</p>
            <p className="mt-1 text-[0.92rem] leading-snug text-cream/85">
              Nous aimerions mesurer l&apos;audience du site pour l&apos;améliorer. Rien n&apos;est activé sans votre
              accord, et le site marche parfaitement si vous refusez.{" "}
              <Link href="/cookies" className="link">En savoir plus</Link>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => choose("refused")}>
                Refuser
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => choose("accepted")}>
                Accepter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
