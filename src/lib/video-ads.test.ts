import { describe, expect, test } from "bun:test";
import { budgetInputSchema, budgetState, costEstimate, mediaGenerationAllowed, moveScene, prefillScenes, projectInputSchema, scenesSchema, totalDuration, validationIssue } from "./video-ads";

const v = { angle: "A", headline: "H", primaryText: "T", cta: "C" };
const uuid = "11111111-1111-4111-8111-111111111111";

describe("video-ads P1", () => {
  test("préremplissage = durée cible exacte", () => {
    for (const d of [6, 10, 15, 30]) expect(totalDuration(prefillScenes(d, v, ""))).toBe(d);
  });
  test("validation refusée si durée totale différente", () => {
    const s = prefillScenes(10, v, "");
    expect(validationIssue(s, 10)).toBeNull();
    expect(validationIssue(s, 15)).not.toBeNull();
    expect(validationIssue([], 6)).not.toBeNull();
  });
  test("réordonner", () => {
    const s = prefillScenes(10, v, "");
    expect(moveScene(s, 0, 2)[2]).toEqual(s[0]!);
    expect(moveScene(s, 0, -1)).toBe(s);
  });
  test("durées et formats limités", () => {
    const base = { campaignId: uuid, platform: "tiktok", language: "fr", format: "9:16" };
    expect(projectInputSchema.safeParse({ ...base, duration: 15 }).success).toBe(true);
    expect(projectInputSchema.safeParse({ ...base, duration: 20 }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...base, duration: 15, format: "4:3" }).success).toBe(false);
    expect(scenesSchema.safeParse(Array(13).fill(prefillScenes(6, v, "")[0])).success).toBe(false);
  });
  test("budget sans défaut, montant et devise liés", () => {
    expect(budgetState(null)).toBe("a_configurer");
    expect(budgetInputSchema.safeParse({ projectId: uuid, amount: 50, currency: null }).success).toBe(false);
    expect(budgetInputSchema.safeParse({ projectId: uuid, amount: 0, currency: "USD" }).success).toBe(false);
    expect(budgetInputSchema.safeParse({ projectId: uuid, amount: null, currency: null }).success).toBe(true);
  });
  test("aucune estimation ni génération en P1", () => {
    expect(costEstimate([]).available).toBe(false);
    expect(mediaGenerationAllowed()).toBe(false);
  });
});
