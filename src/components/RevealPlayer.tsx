"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * « Mode révélation » : écran noir plein écran, « ⚠ Nouvelle séquence détectée – CAM SALON »
 * qui clignote, puis la vidéo se lance. C'est l'écran qu'on montre aux enfants.
 */
export function RevealPlayer({ verticalUrl, horizontalUrl, camLabel }: { verticalUrl: string; horizontalUrl: string; camLabel: string }) {
  const overlay = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<"idle" | "alert" | "playing" | "ended" | "blocked">("idle");
  const [src, setSrc] = useState(verticalUrl);

  const close = useCallback(() => {
    video.current?.pause();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    setPhase("idle");
  }, []);

  useEffect(() => {
    if (phase === "idle") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, close]);

  function launch() {
    const landscape = window.innerWidth > window.innerHeight;
    const chosen = landscape ? horizontalUrl : verticalUrl;
    setSrc(chosen);
    setPhase("alert");
    // Plein écran (si possible) et « déverrouillage » du son dans le geste de l'utilisateur (iOS).
    overlay.current?.requestFullscreen?.().catch(() => undefined);
    const v = video.current;
    if (v) {
      if (v.src !== chosen) v.src = chosen;
      v.muted = false;
      v.play()
        .then(() => {
          v.pause();
          v.currentTime = 0;
        })
        .catch(() => undefined);
    }
    setTimeout(() => {
      const el = video.current;
      if (!el) return;
      el.currentTime = 0;
      el.play()
        .then(() => setPhase("playing"))
        .catch(() => setPhase("blocked"));
    }, 3200);
  }

  return (
    <>
      <button type="button" onClick={launch} className="btn btn-primary btn-lg pulse w-full">
        ▶ Lancer la révélation
      </button>

      <div
        ref={overlay}
        className={`fixed inset-0 z-[100] bg-black ${phase === "idle" ? "pointer-events-none invisible" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mode révélation"
      >
        <video
          ref={video}
          src={src}
          playsInline
          preload="auto"
          className={`h-full w-full object-contain ${phase === "playing" || phase === "ended" ? "" : "opacity-0"}`}
          onEnded={() => setPhase("ended")}
        />

        {phase === "alert" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center font-mono">
            <p className="alert-blink text-[clamp(1.4rem,6vw,3rem)] font-bold uppercase tracking-wider text-[#ff3b30]">
              ⚠ Nouvelle séquence détectée – {camLabel}
            </p>
            <p className="text-sm uppercase tracking-[0.3em] text-white/50">Chargement de l&apos;enregistrement…</p>
            <div className="scanline pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-white/5 to-transparent" />
          </div>
        )}

        {phase === "blocked" && (
          <button
            type="button"
            className="absolute inset-0 flex items-center justify-center"
            onClick={() => video.current?.play().then(() => setPhase("playing"))}
            aria-label="Lire la séquence"
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/90 text-4xl text-black">▶</span>
          </button>
        )}

        {phase === "ended" && (
          <div className="absolute inset-x-0 bottom-0 flex gap-3 bg-gradient-to-t from-black to-transparent p-5 pb-8">
            <button type="button" className="btn btn-ghost flex-1" onClick={close}>Fermer</button>
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={() => {
                setPhase("playing");
                if (video.current) {
                  video.current.currentTime = 0;
                  video.current.play();
                }
              }}
            >
              Revoir
            </button>
          </div>
        )}

        {phase !== "idle" && phase !== "ended" && (
          <button
            type="button"
            onClick={close}
            className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-full text-2xl text-white/25 hover:text-white/70"
            aria-label="Fermer le mode révélation"
          >
            ×
          </button>
        )}
      </div>
    </>
  );
}
