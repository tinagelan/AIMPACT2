import type { Tier } from "./redact";

/**
 * During the pilot the full analysis is open to everyone. Set PAYWALL_ENABLED=true
 * to bring back the free/paid split; the pricing page and payment flow stay in place.
 */
export function paywallEnabled(): boolean {
  return process.env.PAYWALL_ENABLED === "true";
}

/** The tier a diagnosis is shown at: everything is "paid" while the paywall is off. */
export function effectiveTier(stored: string): Tier {
  return !paywallEnabled() || stored === "paid" ? "paid" : "free";
}
