import { describe, expect, test } from "bun:test";
import { matchesSaspaySnapshot, normalizeSaspayCurrency, paymentSnapshotForOffer } from "./payment-conditions";

describe("conditions de paiement figées", () => {
  test("les nouveaux snapshots utilisent les prix cibles et la version commerciale", () => {
    expect(paymentSnapshotForOffer("starter")).toEqual({ offerCode: "starter", priceVersion: "commercial-v2", billingPeriod: "monthly", amount: 2500, currency: "XAF" });
    expect(paymentSnapshotForOffer("pro")?.amount).toBe(6000);
    expect(paymentSnapshotForOffer("business")?.amount).toBe(15000);
    expect(paymentSnapshotForOffer("enterprise")).toBeNull();
    expect(paymentSnapshotForOffer("free")).toBeNull();
  });

  test("XOF n'est jamais assimilé à XAF", () => {
    expect(paymentSnapshotForOffer("pro", "XOF")).toBeNull();
    expect(normalizeSaspayCurrency("XOF")).toBe("XOF");
    expect(normalizeSaspayCurrency("XAF")).toBe("XAF");
  });

  test("une ancienne session SasPay est vérifiée contre son propre montant, pas le prix courant", () => {
    const legacyRequest = { montant: 5000, devise: "FCFA" };
    expect(matchesSaspaySnapshot({ amount: "5000.00", currency: "XAF" }, legacyRequest)).toBe(true);
    expect(matchesSaspaySnapshot({ amount: "6000.00", currency: "XAF" }, legacyRequest)).toBe(false);
  });

  test("une devise ou un montant différent est refusé", () => {
    const request = { montant: "15000.00", devise: "XAF" };
    expect(matchesSaspaySnapshot({ amount: 15000, currency: "XOF" }, request)).toBe(false);
    expect(matchesSaspaySnapshot({ amount: 15001, currency: "XAF" }, request)).toBe(false);
  });
});
