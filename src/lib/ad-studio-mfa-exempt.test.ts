import { describe, expect, test } from "bun:test";
import { AD_STUDIO_OWNER_ID, isMfaExemptOwner } from "./ad-studio";

const ok = { id: AD_STUDIO_OWNER_ID, email: "nouridine237@gmail.com", email_confirmed_at: "2026-01-01T00:00:00Z" };

describe("exception MFA du compte principal", () => {
  test("compte principal vérifié exempté", () => expect(isMfaExemptOwner(ok, AD_STUDIO_OWNER_ID)).toBe(true));
  test("email non vérifié refusé", () => expect(isMfaExemptOwner({ ...ok, email_confirmed_at: null }, AD_STUDIO_OWNER_ID)).toBe(false));
  test("email usurpé sur un autre UUID refusé", () => {
    const other = "11111111-1111-1111-1111-111111111111";
    expect(isMfaExemptOwner({ ...ok, id: other }, other)).toBe(false);
  });
  test("autre email sur l'UUID principal refusé", () => expect(isMfaExemptOwner({ ...ok, email: "x@gmail.com" }, AD_STUDIO_OWNER_ID)).toBe(false));
  test("session différente de l'utilisateur relu refusée", () => expect(isMfaExemptOwner(ok, "22222222-2222-2222-2222-222222222222")).toBe(false));
  test("aucun utilisateur refusé", () => expect(isMfaExemptOwner(null, AD_STUDIO_OWNER_ID)).toBe(false));
});
