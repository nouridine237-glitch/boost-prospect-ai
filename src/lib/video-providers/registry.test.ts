import { describe, expect, test } from "bun:test";
import { VIDEO_PROVIDERS, estimateScene, mayAutoRetry, providerOperational } from "./registry";

describe("video providers", () => {
  test("aucun fournisseur actif par défaut", () => expect(VIDEO_PROVIDERS.length).toBe(0));
  test("opérationnel seulement avec config, secret et plafond confirmé", () => {
    expect(providerOperational({ configEnabled: true, secretPresent: true, budgetConfirmed: false })).toBe(false);
    expect(providerOperational({ configEnabled: true, secretPresent: false, budgetConfirmed: true })).toBe(false);
    expect(providerOperational({ configEnabled: true, secretPresent: true, budgetConfirmed: true })).toBe(true);
  });
  test("tarif inconnu → estimation indisponible", () => expect(estimateScene({ kind: "unknown" }, 5)).toEqual({ available: false, label: "estimation indisponible" }));
  test("tarif vérifié → estimation", () => expect(estimateScene({ kind: "verified", currency: "USD", perSecond: 0.5, source: "doc" }, 6)).toEqual({ available: true, amount: 3, currency: "USD" }));
  test("aucun retry par défaut ni après résultat ambigu", () => {
    expect(mayAutoRetry(0, true)).toBe(false);
    expect(mayAutoRetry(0, false, 2)).toBe(false);
    expect(mayAutoRetry(2, true, 2)).toBe(false);
  });
});
