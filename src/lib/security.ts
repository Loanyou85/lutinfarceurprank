import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { requireEnv } from "@/lib/env";

/** Jeton HMAC-SHA256 (hex) d'une chaîne, avec le secret interne de l'application. */
export function sign(value: string, secretEnv = "INTERNAL_SIGNING_SECRET"): string {
  return createHmac("sha256", requireEnv(secretEnv)).update(value).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function verify(value: string, token: string | null | undefined, secretEnv = "INTERNAL_SIGNING_SECRET"): boolean {
  if (!token) return false;
  return safeEqual(sign(value, secretEnv), token);
}
