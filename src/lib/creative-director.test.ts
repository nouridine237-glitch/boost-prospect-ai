import { expect, test } from "bun:test";
import { parseVariants, remainingGenerations } from "./creative-director";
const v = (h: string) => ({ angle: "a", headline: h, primaryText: "t", cta: "Essayer" });
test("budget de 20 générations par campagne", () => {
  expect(remainingGenerations(0)).toBe(20);
  expect(remainingGenerations(20)).toBe(0);
  expect(remainingGenerations(25)).toBe(0);
});
test("exige exactement 5 variantes", () => {
  expect(parseVariants(JSON.stringify([1,2,3,4,5].map(() => v("ok"))))).toHaveLength(5);
  expect(parseVariants(JSON.stringify([v("ok")]))).toBeNull();
});
test("refuse toute promesse de revenus", () => {
  expect(parseVariants(JSON.stringify([v("Revenu garanti"), v("a"), v("b"), v("c"), v("d")]))).toBeNull();
});
