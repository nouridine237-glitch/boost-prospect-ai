// Conditions de paiement figées et compatibilité des anciennes lignes SasPay.
import { offerDef, type OfferCode } from "./commercial-offers";

export type PaymentConditionsSnapshot = {
  offerCode: OfferCode;
  priceVersion: string;
  billingPeriod: "monthly";
  amount: number;
  currency: "XAF";
};

/** Seul le Cameroun/XAF est configuré pour les nouveaux snapshots ; XOF n'est pas converti en XAF. */
export function paymentSnapshotForOffer(code: OfferCode, currency: "XAF" | "XOF" = "XAF"): PaymentConditionsSnapshot | null {
  const offer = offerDef(code);
  if (!offer || offer.kind === "quote" || offer.monthlyPriceXaf === null || offer.monthlyPriceXaf <= 0 || currency !== "XAF") return null;
  return { offerCode: code, priceVersion: offer.priceVersion, billingPeriod: "monthly", amount: offer.monthlyPriceXaf, currency: "XAF" };
}

/** Les anciennes lignes SasPay utilisaient « FCFA » pour la configuration Cameroun/XAF. */
export function normalizeSaspayCurrency(value: unknown) {
  const currency = String(value ?? "").trim().toUpperCase();
  return currency === "FCFA" ? "XAF" : currency;
}

export function matchesSaspaySnapshot(
  detail: { amount?: unknown; currency?: unknown },
  snapshot: { montant: number | string; devise: string },
) {
  const expected = Number(snapshot.montant);
  const actual = Number(detail.amount);
  if (!Number.isFinite(expected) || !Number.isFinite(actual)) return false;
  return actual.toFixed(2) === expected.toFixed(2)
    && normalizeSaspayCurrency(detail.currency) === normalizeSaspayCurrency(snapshot.devise);
}
