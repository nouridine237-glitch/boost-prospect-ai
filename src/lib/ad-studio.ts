/** Administrateur principal autorisé pour l'Admin Ad Studio (vérifié côté serveur). */
export const AD_STUDIO_OWNER_ID = "da34c34b-7f66-4103-aa6a-d29f8fe3f300";

export function isAdStudioOwner(userId: string | null | undefined): boolean {
  return typeof userId === "string" && userId.toLowerCase() === AD_STUDIO_OWNER_ID;
}

/** Seul compte exempté de MFA : UUID exact + email exact vérifié, lus depuis l'utilisateur authentifié côté serveur. */
export const AD_STUDIO_MFA_EXEMPT_EMAIL = "nouridine237@gmail.com";

export type VerifiedAuthUser = { id: string; email?: string | null; email_confirmed_at?: string | null };

export function isMfaExemptOwner(user: VerifiedAuthUser | null | undefined, sessionUserId: string): boolean {
  if (!user || user.id !== sessionUserId || !isAdStudioOwner(user.id)) return false;
  if (typeof user.email !== "string" || user.email.toLowerCase() !== AD_STUDIO_MFA_EXEMPT_EMAIL) return false;
  return typeof user.email_confirmed_at === "string" && user.email_confirmed_at.length > 0;
}

export function hasAdStudioSession(userId: string | null, isAdmin: boolean, assurance: unknown): boolean {
  return isAdStudioOwner(userId) && isAdmin === true && assurance === "aal2";
}

export function canEnrollStudioMfa(lookup: "loading" | "ready" | "error", factorId: string | null, busy: boolean): boolean {
  return lookup === "ready" && factorId === null && !busy;
}

export type AdStudioModule = { key: string; title: string; description: string; status: "a_venir" };

export const AD_STUDIO_MODULES: readonly AdStudioModule[] = [
  { key: "campagnes", title: "Campagnes publicitaires", description: "Préparer et suivre les campagnes.", status: "a_venir" },
  { key: "visuels", title: "Visuels", description: "Création d'images publicitaires.", status: "a_venir" },
  { key: "videos", title: "Vidéos — génération et montage", description: "Génération média et montage (après P1 storyboard).", status: "a_venir" },
  { key: "voix", title: "Voix off", description: "Narration audio des annonces.", status: "a_venir" },
  { key: "mediatheque", title: "Médiathèque", description: "Bibliothèque des contenus créés.", status: "a_venir" },
  { key: "couts", title: "Suivi des coûts", description: "Dépenses par création et campagne.", status: "a_venir" },
  { key: "journal", title: "Journal d'activité", description: "Historique des actions de l'atelier.", status: "a_venir" },
];
