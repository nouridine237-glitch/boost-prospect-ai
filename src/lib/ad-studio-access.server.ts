import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { isAdStudioOwner, isMfaExemptOwner } from "./ad-studio";

/** Only the existing principal owner AND existing admin role may enter the MFA gate. */
export async function assertStudioAccess(
  db: SupabaseClient<Database>, userId: string, assurance: unknown, requireMfa = true,
) {
  if (!isAdStudioOwner(userId)) throw new Error("Accès réservé à l'administrateur principal.");
  const { data, error } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Rôle administrateur requis.");
  // Exception MFA : identité relue auprès du service d'authentification (jamais une donnée du navigateur).
  const { data: auth, error: authError } = await db.auth.getUser();
  if (authError || !auth.user || auth.user.id !== userId) throw new Error("Session invalide.");
  const exempt = isMfaExemptOwner(auth.user, userId);
  const mfaRequired = !exempt && assurance !== "aal2";
  if (requireMfa && mfaRequired) throw new Error("Double authentification requise pour l'Ad Studio.");
  return { mfaRequired };
}