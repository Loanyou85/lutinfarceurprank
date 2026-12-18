"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CheckProblem } from "@/lib/check-messages";

/**
 * Prise de photo DANS la page (caméra arrière, getUserMedia), sans import depuis la galerie.
 * Si la caméra est bloquée (navigateur intégré Instagram/TikTok, autorisation refusée) :
 * message « Ouvrez ce lien dans Safari ou Chrome » + « Copier le lien », et en dernier recours
 * <input type="file" accept="image/*" capture="environment">.
 */

type Problem = { code: CheckProblem; title: string; hint: string };
type State =
  | { name: "starting" }
  | { name: "live" }
  | { name: "preview"; url: string; blob: Blob }
  | { name: "checking"; url: string }
  | { name: "rejected"; url: string; problems: Problem[] }
  | { name: "error"; url: string; message: string; blob: Blob }
  | { name: "blocked"; reason: "inapp" | "denied" | "unsupported" };

const MAX_SIDE = 1920;

function isInAppBrowser() {
  const ua = navigator.userAgent || "";
  return /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\/|Pinterest|LinkedInApp/i.test(ua);
}

async function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("capture"))), "image/jpeg", 0.9),
  );
}

function fitCanvas(w: number, h: number) {
  const k = Math.min(1, MAX_SIDE / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  return canvas;
}

export function CameraStep({
  videoId,
  kind,
  initialBorrow = false,
  nextHref,
  borrowNextHref,
  skipHref,
}: {
  videoId: string;
  kind: "room" | "elf";
  initialBorrow?: boolean;
  nextHref: string;
  borrowNextHref?: string;
  skipHref?: string;
}) {
  const router = useRouter();
  const videoEl = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ name: "starting" });
  const [borrow, setBorrow] = useState(initialBorrow);
  const [copied, setCopied] = useState(false);

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  const start = useCallback(async () => {
    if (isInAppBrowser()) return setState({ name: "blocked", reason: "inapp" });
    if (!navigator.mediaDevices?.getUserMedia) return setState({ name: "blocked", reason: "unsupported" });
    setState({ name: "starting" });
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      stream.current = s;
      if (videoEl.current) {
        videoEl.current.srcObject = s;
        await videoEl.current.play().catch(() => undefined);
      }
      setState({ name: "live" });
    } catch (err) {
      const name = (err as DOMException)?.name;
      setState({ name: "blocked", reason: name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unsupported" });
    }
  }, []);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  async function capture() {
    const v = videoEl.current;
    if (!v || !v.videoWidth) return;
    const canvas = fitCanvas(v.videoWidth, v.videoHeight);
    canvas.getContext("2d")!.drawImage(v, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas);
    stop();
    setState({ name: "preview", url: URL.createObjectURL(blob), blob });
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const canvas = fitCanvas(bitmap.width, bitmap.height);
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await canvasToBlob(canvas);
      stop();
      setState({ name: "preview", url: URL.createObjectURL(blob), blob });
    } catch {
      setState({ name: "blocked", reason: "unsupported" });
    }
  }

  function retake() {
    if (state.name === "preview" || state.name === "rejected" || state.name === "error" || state.name === "checking") {
      URL.revokeObjectURL(state.url);
    }
    if (stream.current) setState({ name: "live" });
    else start();
  }

  async function validate(blob: Blob, url: string) {
    setState({ name: "checking", url });
    const form = new FormData();
    form.append("photo", blob, "photo.jpg");
    if (borrow) form.append("borrow", "1");
    try {
      const res = await fetch(`/api/videos/${videoId}/photo?kind=${kind}`, { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        router.push(borrow && borrowNextHref ? borrowNextHref : nextHref);
        return;
      }
      if (data.problems) return setState({ name: "rejected", url, problems: data.problems });
      setState({ name: "error", url, blob, message: data.error ?? "La vérification n'a pas abouti. Réessayez." });
    } catch {
      setState({ name: "error", url, blob, message: "Pas de connexion internet ? Réessayez." });
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      const input = document.createElement("input");
      input.value = window.location.href;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
  }

  const showLive = state.name === "starting" || state.name === "live";
  const photoUrl = "url" in state ? state.url : null;

  return (
    <div className="space-y-4">
      {kind === "room" ? (
        <div className="card p-4">
          <ul className="space-y-1.5 text-[0.98rem] leading-snug">
            <li>📱 Tenez votre téléphone <strong>en hauteur, dans un coin</strong>, comme une caméra de surveillance.</li>
            <li>🧝 Posez votre lutin quelque part dans la pièce.</li>
            <li>🎄 De préférence le soir, sapin allumé.</li>
            <li>🚫 Ne photographiez personne.</li>
          </ul>
        </div>
      ) : (
        <div className="card p-4 text-[0.98rem]">
          🔍 Approchez-vous : le lutin doit remplir presque toute la photo, bien éclairé, de face.
        </div>
      )}

      {/* Viseur / aperçu */}
      {state.name !== "blocked" && (
        <div className="relative overflow-hidden rounded-2xl bg-black">
          <video
            ref={videoEl}
            playsInline
            muted
            autoPlay
            className={`block max-h-[58svh] w-full object-contain ${showLive ? "" : "hidden"}`}
            aria-label="Aperçu de la caméra"
          />
          {state.name === "starting" && (
            <div className="flex h-[45svh] items-center justify-center text-white/80">Ouverture de la caméra…</div>
          )}
          {photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="Votre photo" className="block max-h-[58svh] w-full object-contain" />
          )}
          {state.name === "checking" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 text-center backdrop-blur-sm" role="status">
              <span className="spin h-10 w-10 rounded-full border-4 border-white/20 border-t-white" aria-hidden="true" />
              <p className="text-lg font-semibold">Vérification de la photo…</p>
              <p className="text-sm text-white/80">Netteté, lumière, personne dans le champ{kind === "room" && !borrow ? ", lutin visible" : ""}</p>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      {state.name === "live" && (
        <div className="flex flex-col items-center gap-2 pt-1">
          <button
            type="button"
            onClick={capture}
            className="flex h-[78px] w-[78px] items-center justify-center rounded-full border-4 border-white bg-transparent active:scale-95"
            aria-label="Prendre la photo"
          >
            <span className="h-[60px] w-[60px] rounded-full bg-white" />
          </button>
          <span className="text-sm text-white/75">Prendre la photo</span>
        </div>
      )}

      {state.name === "preview" && (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn btn-ghost" onClick={retake}>
            Reprendre
          </button>
          <button type="button" className="btn btn-primary" onClick={() => validate(state.blob, state.url)}>
            Valider
          </button>
        </div>
      )}

      {state.name === "rejected" && (
        <div className="space-y-3" role="alert">
          {state.problems.map((p) => (
            <div key={p.code} className="rounded-2xl border border-berry/50 bg-berry/15 p-4">
              <p className="font-semibold">{p.title}</p>
              <p className="mt-0.5 text-white/85">{p.hint}</p>
            </div>
          ))}
          <button type="button" className="btn btn-primary btn-block" onClick={retake}>
            Reprendre la photo
          </button>
        </div>
      )}

      {state.name === "error" && (
        <div className="space-y-3" role="alert">
          <p className="rounded-2xl bg-berry/15 p-4">{state.message}</p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn btn-ghost" onClick={retake}>Reprendre</button>
            <button type="button" className="btn btn-primary" onClick={() => validate(state.blob, state.url)}>Réessayer</button>
          </div>
        </div>
      )}

      {state.name === "blocked" && (
        <div className="card space-y-4 p-5" role="alert">
          {state.reason === "inapp" ? (
            <>
              <p className="text-[1.4rem] font-bold tracking-[-0.03em]">Ouvrez ce lien dans Safari ou Chrome</p>
              <p className="text-white/85">
                L&apos;application dans laquelle vous êtes (Instagram, TikTok…) bloque la caméra. Touchez <strong>•••</strong> en
                haut de l&apos;écran puis <strong>« Ouvrir dans le navigateur »</strong>, ou copiez le lien.
              </p>
            </>
          ) : state.reason === "denied" ? (
            <>
              <p className="text-[1.4rem] font-bold tracking-[-0.03em]">La caméra est bloquée</p>
              <p className="text-white/85">
                Autorisez l&apos;accès à la caméra pour ce site (icône 🔒 ou « aA » dans la barre d&apos;adresse), puis
                réessayez. Sinon, ouvrez ce lien dans Safari ou Chrome.
              </p>
              <button type="button" className="btn btn-primary btn-block" onClick={start}>Réessayer</button>
            </>
          ) : (
            <>
              <p className="text-[1.4rem] font-bold tracking-[-0.03em]">Ouvrez ce lien dans Safari ou Chrome</p>
              <p className="text-white/85">Ce navigateur ne permet pas d&apos;ouvrir la caméra dans la page.</p>
            </>
          )}
          <button type="button" className="btn btn-gold btn-block" onClick={copyLink}>
            {copied ? "Lien copié ✓" : "Copier le lien"}
          </button>
          <button type="button" className="inline-flex min-h-12 w-full items-center justify-center text-[0.95rem] text-white/80 underline" onClick={() => fileInput.current?.click()}>
            En dernier recours : utiliser l&apos;appareil photo du téléphone
          </button>
          <input ref={fileInput} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        </div>
      )}

      {/* Options */}
      {kind === "room" && (state.name === "live" || state.name === "starting" || state.name === "preview" || state.name === "rejected") && (
        <div className="text-center">
          {borrow ? (
            <p className="inline-flex flex-wrap items-center justify-center gap-x-2 rounded-xl bg-white/[0.12] px-4 py-2.5 text-[0.95rem]">
              ✓ On vous prête notre lutin pour la vidéo.
              <button type="button" className="min-h-10 font-semibold underline" onClick={() => setBorrow(false)}>
                Annuler
              </button>
            </p>
          ) : (
            <button type="button" className="inline-flex min-h-12 items-center text-[0.98rem] text-white/85 underline underline-offset-4" onClick={() => setBorrow(true)}>
              Pas de lutin à la maison ? On vous prête le nôtre
            </button>
          )}
        </div>
      )}
      {skipHref && state.name !== "checking" && (
        <button type="button" onClick={() => router.push(skipHref)} className="btn btn-ghost btn-block">
          Passer cette étape
        </button>
      )}
    </div>
  );
}
