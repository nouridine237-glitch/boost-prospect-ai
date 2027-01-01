import { describe, expect, test } from "bun:test";
import { decideAiQuota, cycleStartUtc, quotaForOffer, successfulUnits, type AiUsageJournalEntry } from "./ai-quota";

const now = new Date("2027-01-15T12:00:00.000Z");
const cycleStart = cycleStartUtc(now);
const entry = (overrides: Partial<AiUsageJournalEntry> = {}): AiUsageJournalEntry => ({
  userId: "test-user",
  offerCode: "free",
  operation: "text",
  units: 1,
  status: "succeeded",
  cycleStart,
  occurredAt: now.toISOString(),
  idempotencyKey: crypto.randomUUID(),
  ...overrides,
});

describe("quotas IA commerciaux", () => {
  test("les quatre quotas sont 20, 80, 250 et 800 ; Expert reste à 500", () => {
    expect([quotaForOffer("free"), quotaForOffer("starter"), quotaForOffer("pro"), quotaForOffer("business")]).toEqual([20, 80, 250, 800]);
    expect(quotaForOffer("expert")).toBe(500);
    expect(quotaForOffer("enterprise")).toBeNull();
  });

  test("le cycle recommence au premier jour UTC, sans report", () => {
    expect(cycleStart).toBe("2027-01-01T00:00:00.000Z");
    const previous = entry({ cycleStart: "2026-12-01T00:00:00.000Z" });
    expect(successfulUnits([previous, entry()], "test-user", cycleStart)).toBe(1);
  });

  test("échecs et annulations ne consomment aucune unité", () => {
    const entries = [entry({ status: "failed" }), entry({ status: "cancelled" }), entry({ status: "succeeded" })];
    expect(successfulUnits(entries, "test-user", cycleStart)).toBe(1);
  });

  test("une clé idempotente ne peut pas être décomptée deux fois", () => {
    const duplicate = entry({ idempotencyKey: "same-operation" });
    const decision = decideAiQuota({ offerCode: "free", userId: "test-user", entries: [duplicate], idempotencyKey: "same-operation", now });
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe("duplicate");
    expect(successfulUnits([duplicate, duplicate], "test-user", cycleStart)).toBe(1);
  });

  test("le quota bloque à 20 unités réussies, sans dépassement payant", () => {
    const entries = Array.from({ length: 20 }, (_, index) => entry({ idempotencyKey: `success-${index}` }));
    const decision = decideAiQuota({ offerCode: "free", userId: "test-user", entries, idempotencyKey: "next-operation", now });
    expect(decision).toMatchObject({ allowed: false, reason: "quota_exceeded", limit: 20, consumed: 20 });
  });

  test("une réservation bloque la capacité mais n'est pas un succès comptabilisé", () => {
    const reserved = entry({ status: "reserved", idempotencyKey: "reserved-1" });
    const decision = decideAiQuota({ offerCode: "free", userId: "test-user", entries: [reserved], idempotencyKey: "next-operation", now });
    expect(decision).toMatchObject({ allowed: true, consumed: 0, held: 1 });
  });
});
