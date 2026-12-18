import "server-only";
import Stripe from "stripe";
import { requireEnv } from "@/lib/env";

let cached: Stripe | null = null;

export function stripe(): Stripe {
  if (!cached) cached = new Stripe(requireEnv("STRIPE_SECRET_KEY"), { maxNetworkRetries: 2 });
  return cached;
}
