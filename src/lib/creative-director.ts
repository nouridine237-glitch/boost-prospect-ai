import { z } from "zod";

export const CAMPAIGN_GENERATION_LIMIT = 20;
export const PLATFORMS = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", google: "Google Search", whatsapp: "Statut WhatsApp" } as const;
export type Platform = keyof typeof PLATFORMS;

export const variantSchema = z.object({
  angle: z.string().min(1).max(120),
  headline: z.string().min(1).max(120),
  primaryText: z.string().min(1).max(1200),
  cta: z.string().min(1).max(40),
});
export type Variant = z.infer<typeof variantSchema>;
export const variantsSchema = z.array(variantSchema).length(5);

export const generateInputSchema = z.object({
  campaignId: z.string().uuid(),
  platform: z.enum(Object.keys(PLATFORMS) as [Platform, ...Platform[]]),
  language: z.enum(["fr", "en"]),
  objective: z.string().max(300).default(""),
});

/** Interdits éthiques : aucune promesse de revenus. */
const BANNED = /(revenus?\s+garanti|gagne[rz]?\s+\d|argent\s+facile|devenir\s+riche|guaranteed\s+income|get\s+rich)/i;

export function parseVariants(text: string): Variant[] | null {
  const m = text.match(/\[[\s\S]*\]/);
  if (!m) return null;
  try {
    const r = variantsSchema.safeParse(JSON.parse(m[0]));
    if (!r.success) return null;
    if (r.data.some((v) => BANNED.test(`${v.headline} ${v.primaryText}`))) return null;
    return r.data;
  } catch { return null; }
}

export function remainingGenerations(used: number): number {
  return Math.max(0, CAMPAIGN_GENERATION_LIMIT - used);
}

export function directorSystem(language: "fr" | "en"): string {
  return `Tu es directeur de création publicitaire pour MLM Boost AI, un outil d'aide à la prospection et à la productivité. Écris en ${language === "fr" ? "français" : "anglais"}.
Règles strictes : aucune promesse de revenus ou de gains, aucun chiffre de gains, pas de spam, pas d'envoi automatique, ton honnête et premium. Mentionne seulement des fonctions réelles fournies dans le contexte.
Réponds uniquement par un tableau JSON de 5 objets {"angle","headline","primaryText","cta"}, angles tous différents.`;
}
