import { describe, expect, test } from "bun:test";
import { canEnrollStudioMfa } from "./ad-studio";

describe("Studio MFA enrollment gate", () => {
  test("enrollment is blocked until factor lookup succeeds", () => {
    expect(canEnrollStudioMfa("loading", null, false)).toBe(false);
    expect(canEnrollStudioMfa("error", null, false)).toBe(false);
  });
  test("an existing factor is verified instead of creating another", () => {
    expect(canEnrollStudioMfa("ready", "verified-factor", false)).toBe(false);
  });
  test("ready lookup without a factor allows explicit enrollment", () => {
    expect(canEnrollStudioMfa("ready", null, false)).toBe(true);
  });
  test("a running operation cannot start another enrollment", () => {
    expect(canEnrollStudioMfa("ready", null, true)).toBe(false);
  });
});