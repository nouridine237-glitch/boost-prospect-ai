// Catalogue commercial cible, volontairement séparé des droits techniques PlanKey.
// Ce module ne modifie ni les abonnements ni les paiements existants.
import type { PlanKey } from "./plans";

export const COMMERCIAL_PRICE_VERSION = "commercial-v2";
export const LEGACY_PRICE_VERSION = "legacy-v1";

export type OfferCode = "free" | "starter" | "pro" | "business" | "enterprise" | "expert";
export type BillingPeriod = "monthly" | "quarterly" | "annual";
export type OfferKind = "standard" | "legacy" | "quote";

export type CommercialOffer = {
  readonly code: OfferCode;
  readonly label: string;
  readonly monthlyPriceXaf: number | null;
  readonly aiUnitsPerMonth: number | null;
  /** null = correspondance de droits encore à définir, jamais de conversion implicite. */
  readonly rightsPlan: PlanKey | null;
  readonly kind: OfferKind;
  readonly priceVersion: string;
};

export const COMMERCIAL_OFFERS = {
  free: { code: "free", label: "FREE", monthlyPriceXaf: 0, aiUnitsPerMonth: 20, rightsPlan: "gratuit", kind: "standard", priceVersion: COMMERCIAL_PRICE_VERSION },
  starter: { code: "starter", label: "STARTER", monthlyPriceXaf: 2500, aiUnitsPerMonth: 80, rightsPlan: null, kind: "standard", priceVersion: COMMERCIAL_PRICE_VERSION },
  pro: { code: "pro", label: "PRO", monthlyPriceXaf: 6000, aiUnitsPerMonth: 250, rightsPlan: "pro", kind: "standard", priceVersion: COMMERCIAL_PRICE_VERSION },
  business: { code: "business", label: "BUSINESS", monthlyPriceXaf: 15000, aiUnitsPerMonth: 800, rightsPlan: "business", kind: "standard", priceVersion: COMMERCIAL_PRICE_VERSION },
  enterprise: { code: "enterprise", label: "ENTERPRISE", monthlyPriceXaf: null, aiUnitsPerMonth: null, rightsPlan: null, kind: "quote", priceVersion: COMMERCIAL_PRICE_VERSION },
  // Expert reste une formule historique distincte : aucun nouveau tarif ou quota ne lui est attribué.
  expert: { code: "expert", label: "EXPERT", monthlyPriceXaf: 12000, aiUnitsPerMonth: 500, rightsPlan: "expert", kind: "legacy", priceVersion: LEGACY_PRICE_VERSION },
} as const satisfies Record<OfferCode, CommercialOffer>;

export const COMMERCIAL_OFFER_ORDER = ["free", "starter", "pro", "business", "enterprise"] as const;

export function offerDef(code: string | null | undefined): CommercialOffer | null {
  if (!code || !(code in COMMERCIAL_OFFERS)) return null;
  return COMMERCIAL_OFFERS[code as OfferCode];
}

export function offerForRightsPlan(plan: PlanKey): OfferCode {
  return ({ gratuit: "free", pro: "pro", expert: "expert", business: "business" } as const)[plan];
}

/** Remises proposées uniquement : elles ne sont pas branchées sur un checkout. */
export const PROPOSED_DISCOUNTS = { quarterly: 5, annual: 15 } as const;

export function proposedPeriodPrice(code: OfferCode, period: BillingPeriod) {
  const offer = offerDef(code);
  if (!offer || offer.kind !== "standard" || offer.monthlyPriceXaf === null) return null;
  const months = period === "monthly" ? 1 : period === "quarterly" ? 3 : 12;
  const discountPercent = period === "monthly" ? 0 : PROPOSED_DISCOUNTS[period];
  return {
    amount: Math.round(offer.monthlyPriceXaf * months * (1 - discountPercent / 100)),
    currency: "XAF" as const,
    discountPercent,
    proposed: period !== "monthly",
  };
}
