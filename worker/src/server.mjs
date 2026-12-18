// Worker de montage : reçoit un travail de l'application, télécharge la vidéo brute du modèle,
// applique le rendu « caméra de surveillance », envoie les fichiers dans le stockage privé
// Supabase, puis prévient l'application (requête signée HMAC).

import http from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { renderSurveillance } from "./render.mjs";

const PORT = Number(process.env.PORT || 8080);
const SECRET = mustEnv("WORKER_SECRET");
const CONCURRENCY = Math.max(1, Number(process.env.WORKER_CONCURRENCY || 2));
const ALLOWED_SOURCE_HOSTS = (process.env.ALLOWED_SOURCE_HOSTS || "fal.media,fal.run,fal.ai,storage.googleapis.com")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);
const APP_URL = process.env.APP_URL ? new URL(process.env.APP_URL) : null;

const supabase = createClient(mustEnv("SUPABASE_URL"), mustEnv("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});

function mustEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Variable d'environnement manquante : ${name}`);
    process.exit(1);
  }
  return v;
}

function safeEqual(a, b) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

function hostAllowed(url, hosts) {
  return hosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
}

function validateJob(job) {
  const errors = [];
  if (!job || typeof job !== "object") return ["corps invalide"];
  if (!/^[0-9a-f-]{36}$/i.test(job.videoId ?? "")) errors.push("videoId");
  try {
    const u = new URL(job.sourceUrl);
    if (u.protocol !== "https:" || !hostAllowed(u, ALLOWED_SOURCE_HOSTS)) errors.push("sourceUrl (hôte non autorisé)");
  } catch {
    errors.push("sourceUrl");
  }
  try {
    const cb = new URL(job.callbackUrl);
    if (APP_URL && cb.origin !== APP_URL.origin) errors.push("callbackUrl (origine non autorisée)");
  } catch {
    errors.push("callbackUrl");
  }
  if (typeof job.outputPrefix !== "string" || job.outputPrefix.includes("..") || !job.outputPrefix.includes(job.videoId))
    errors.push("outputPrefix");
  if (typeof job.bucket !== "string") errors.push("bucket");
  if (!["bw", "nightvision"].includes(job.style)) errors.push("style");
  if (typeof job.camLabel !== "string" || job.camLabel.length > 32) errors.push("camLabel");
  if (!Number.isFinite(job.startSeconds)) errors.push("startSeconds");
  return errors;
}

// ── File d'attente en mémoire (la réconciliation de l'application relance un travail perdu) ──
const queue = [];
let running = 0;
const inFlight = new Set();

function enqueue(job) {
  if (inFlight.has(job.videoId)) return false;
  inFlight.add(job.videoId);
  queue.push(job);
  pump();
  return true;
}

function pump() {
  while (running < CONCURRENCY && queue.length > 0) {
    const job = queue.shift();
    running++;
    processJob(job)
      .catch((err) => console.error(`[job ${job.videoId}] erreur inattendue`, err))
      .finally(() => {
        running--;
        inFlight.delete(job.videoId);
        pump();
      });
  }
}

async function callback(job, payload) {
  const body = JSON.stringify(payload);
  const signature = createHmac("sha256", SECRET).update(body).digest("hex");
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(job.callbackUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Worker-Signature": signature },
        body,
        signal: AbortSignal.timeout(30_000),
      });
      if (res.ok) return;
      console.error(`[job ${job.videoId}] callback ${res.status}`);
    } catch (err) {
      console.error(`[job ${job.videoId}] callback`, err.message);
    }
    await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
  }
}

async function upload(bucket, storagePath, file, contentType) {
  const { error } = await supabase.storage.from(bucket).upload(storagePath, await readFile(file), {
    contentType,
    upsert: true,
  });
  if (error) throw new Error(`upload ${storagePath} : ${error.message}`);
}

async function processJob(job) {
  const t0 = Date.now();
  const dir = await mkdtemp(path.join(tmpdir(), "lutin-"));
  try {
    const res = await fetch(job.sourceUrl, { signal: AbortSignal.timeout(120_000) });
    if (!res.ok) throw new Error(`téléchargement de la source : ${res.status}`);
    const len = Number(res.headers.get("content-length") || 0);
    if (len > 300 * 1024 * 1024) throw new Error("source trop volumineuse");
    const input = path.join(dir, "source.mp4");
    await writeFile(input, Buffer.from(await res.arrayBuffer()));

    const out = await renderSurveillance({
      input,
      outDir: dir,
      sourceOrientation: job.sourceOrientation,
      camLabel: job.camLabel,
      startSeconds: job.startSeconds,
      style: job.style,
      seed: job.videoId,
    });

    const outputs = {
      vertical: `${job.outputPrefix}/lutin-vertical.mp4`,
      horizontal: `${job.outputPrefix}/lutin-horizontal.mp4`,
      lastFrame: `${job.outputPrefix}/derniere-image.jpg`,
    };
    await upload(job.bucket, outputs.vertical, out.vertical, "video/mp4");
    await upload(job.bucket, outputs.horizontal, out.horizontal, "video/mp4");
    await upload(job.bucket, outputs.lastFrame, out.lastFrame, "image/jpeg");

    console.info(`[job ${job.videoId}] terminé en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    await callback(job, { videoId: job.videoId, ok: true, outputs });
  } catch (err) {
    console.error(`[job ${job.videoId}] échec`, err.message);
    await callback(job, { videoId: job.videoId, ok: false, error: String(err.message).slice(0, 3000) });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// ── Serveur HTTP ──
const server = http.createServer(async (req, res) => {
  const send = (status, obj) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(obj));
  };

  if (req.method === "GET" && req.url === "/health") return send(200, { ok: true, running, queued: queue.length });

  if (req.method === "POST" && req.url === "/jobs") {
    const auth = req.headers.authorization || "";
    if (!safeEqual(auth, `Bearer ${SECRET}`)) return send(401, { error: "non autorisé" });
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 64 * 1024) return send(413, { error: "corps trop gros" });
    }
    let job;
    try {
      job = JSON.parse(raw);
    } catch {
      return send(400, { error: "JSON invalide" });
    }
    const errors = validateJob(job);
    if (errors.length) return send(400, { error: `champs invalides : ${errors.join(", ")}` });
    const accepted = enqueue(job);
    return send(202, { accepted, queued: queue.length });
  }

  send(404, { error: "introuvable" });
});

server.listen(PORT, () => console.info(`Worker de montage à l'écoute sur :${PORT} (concurrence ${CONCURRENCY})`));
