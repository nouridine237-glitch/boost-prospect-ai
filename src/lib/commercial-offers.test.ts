import { describe, expect, test } from "bun:test";
import { COMMERCIAL_OFFERS, COMMERCIAL_OFFER_ORDER, offerForRightsPlan, proposedPeriodPrice } from "./commercial-offers";

describe("catalogue commercial cible", () => {
  test("prix et quotas mensuels validés", () => {
    expect(COMMERCIAL_OFFERS.free.monthlyPriceXaf).toBe(0);
    expect(COMMERCIAL_OFFERS.free.aiUnitsPerMonth).toBe(20);
    expect(COMMERCIAL_OFFERS.starter.monthlyPriceXaf).toBe(2500);
    expect(COMMERCIAL_OFFERS.starter.aiUnitsPerMonth).toBe(80);
    expect(COMMERCIAL_OFFERS.pro.monthlyPriceXaf).toBe(6000);
    expect(COMMERCIAL_OFFERS.pro.aiUnitsPerMonth).toBe(250);
    expect(COMMERCIAL_OFFERS.business.monthlyPriceXaf).toBe(15000);
    expect(COMMERCIAL_OFFERS.business.aiUnitsPerMonth).toBe(800);
  });

  test("Enterprise reste sur devis et sans quota inventé", () => {
    expect(COMMERCIAL_OFFERS.enterprise.monthlyPriceXaf).toBeNull();
    expect(COMMERCIAL_OFFERS.enterprise.aiUnitsPerMonth).toBeNull();
    expect(COMMERCIAL_OFFERS.enterprise.kind).toBe("quote");
  });

  test("Expert reste distinct et conserve son comportement historique", () => {
    expect(COMMERCIAL_OFFER_ORDER).not.toContain("expert");
    expect(COMMERCIAL_OFFERS.expert.kind).toBe("legacy");
    expect(COMMERCIAL_OFFERS.expert.monthlyPriceXaf).toBe(12000);
    expect(COMMERCIAL_OFFERS.expert.aiUnitsPerMonth).toBe(500);
    expect(offerForRightsPlan("expert")).toBe("expert");
  });

  test("Starter ne reçoit aucun plan de droits implicite", () => {
    expect(COMMERCIAL_OFFERS.starter.rightsPlan).toBeNull();
  });

  test("les remises restent des propositions calculées, non une activation", () => {
    expect(proposedPeriodPrice("starter", "quarterly")).toEqual({ amount: 7125, currency: "XAF", discountPercent: 5, proposed: true });
    expect(proposedPeriodPrice("pro", "annual")).toEqual({ amount: 61200, currency: "XAF", discountPercent: 15, proposed: true });
    expect(proposedPeriodPrice("business", "annual")).toEqual({ amount: 153000, currency: "XAF", discountPercent: 15, proposed: true });
    expect(proposedPeriodPrice("expert", "annual")).toBeNull();
  });
});
