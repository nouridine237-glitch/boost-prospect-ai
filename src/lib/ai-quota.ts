// Règles pures du futur décompte IA. Le branchement persistant attend la migration additive approuvée.
import { offerDef, type OfferCode } from "./commercial-offers";

export type AiOperationKind = "text" | "image" | "video" | "other";
export type AiUsageStatus = "reserved" | "succeeded" | "failed" | "cancelled" | "unknown";

export type AiUsageJournalEntry = {
  userId: string;
  offerCode: OfferCode;
  operation: AiOperationKind;
  units: number;
  status: AiUsageStatus;
  cycleStart: string;
  occurredAt: string;
  idempotencyKey: string;
};

export type AiQuotaDecision = {
  allowed: boolean;
  reason: "quota_not_configured" | "invalid_units" | "duplicate" | "quota_exceeded" | null;
  limit: number | null;
  consumed: number;
  held: number;
  cycleStart: string;
};

export function cycleStartUtc(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export function quotaForOffer(code: OfferCode) {
  return offerDef(code)?.aiUnitsPerMonth ?? null;
}

/** Seules les opérations réussies consomment définitivement des unités. */
export function successfulUnits(entries: AiUsageJournalEntry[], userId: string, cycleStart: string) {
  const seen = new Set<string>();
  let total = 0;
  for (const entry of entries) {
    if (entry.userId !== userId || entry.cycleStart !== cycleStart || entry.status !== "succeeded" || seen.has(entry.idempotencyKey)) continue;
    seen.add(entry.idempotencyKey);
    total += entry.units;
  }
  return total;
}

/** Les réservations et statuts inconnus bloquent provisoirement la capacité, sans être des succès. */
export function heldUnits(entries: AiUsageJournalEntry[], userId: string, cycleStart: string) {
  const seen = new Set<string>();
  let total = 0;
  for (const entry of entries) {
    if (entry.userId !== userId || entry.cycleStart !== cycleStart || (entry.status !== "reserved" && entry.status !== "unknown") || seen.has(entry.idempotencyKey)) continue;
    seen.add(entry.idempotencyKey);
    total += entry.units;
  }
  return total;
}

export function decideAiQuota(input: {
  offerCode: OfferCode;
  userId: string;
  entries: AiUsageJournalEntry[];
  units?: number;
  idempotencyKey: string;
  now?: Date;
}): AiQuotaDecision {
  const now = input.now ?? new Date();
  const cycleStart = cycleStartUtc(now);
  const limit = quotaForOffer(input.offerCode);
  const consumed = successfulUnits(input.entries, input.userId, cycleStart);
  const held = heldUnits(input.entries, input.userId, cycleStart);
  const units = input.units ?? 1;
  const base = { limit, consumed, held, cycleStart };
  if (limit === null) return { ...base, allowed: false, reason: "quota_not_configured" };
  if (!Number.isInteger(units) || units < 1) return { ...base, allowed: false, reason: "invalid_units" };
  if (input.entries.some((entry) => entry.userId === input.userId && entry.idempotencyKey === input.idempotencyKey)) {
    return { ...base, allowed: false, reason: "duplicate" };
  }
  if (consumed + held + units > limit) return { ...base, allowed: false, reason: "quota_exceeded" };
  return { ...base, allowed: true, reason: null };
}
