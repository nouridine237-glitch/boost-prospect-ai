import type { Pricing, VideoFormat, VideoProviderAdapter } from "./types";

/** Registre : vide tant qu'aucun fournisseur n'est approuvé par le propriétaire. */
export const VIDEO_PROVIDERS: readonly VideoProviderAdapter[] = [];

export type ProviderGate = { configEnabled: boolean; secretPresent: boolean; budgetConfirmed: boolean };

export function providerOperational(gate: ProviderGate): boolean {
  return gate.configEnabled && gate.secretPresent && gate.budgetConfirmed;
}

export function estimateScene(pricing: Pricing, seconds: number): { available: true; amount: number; currency: string } | { available: false; label: string } {
  if (pricing.kind !== "verified" || !(pricing.perSecond > 0) || !(seconds > 0)) return { available: false, label: "estimation indisponible" };
  return { available: true, amount: Math.round(pricing.perSecond * seconds * 100) / 100, currency: pricing.currency };
}

export function supportsScene(p: VideoProviderAdapter, seconds: number, format: VideoFormat): boolean {
  return p.capabilities.formats.includes(format) && p.capabilities.clipSeconds.some((s) => s >= seconds);
}

/** Retry automatique seulement si l'erreur est garantie non facturée, borné. */
export function mayAutoRetry(attempts: number, guaranteedUnbilled: boolean, max = 0): boolean {
  return guaranteedUnbilled && attempts < max;
}
