import { z } from "zod";
import { PLATFORMS, type Platform, type Variant } from "./creative-director";

export const VIDEO_DURATIONS = [6, 10, 15, 30] as const;
export const VIDEO_FORMATS = ["9:16", "1:1", "16:9"] as const;
export const BUDGET_CURRENCIES = ["XAF", "USD", "EUR"] as const;
export const MAX_SCENES = 12;

export const sceneSchema = z.object({
  duration: z.number().int().min(1).max(30),
  visual: z.string().max(1000),
  onScreenText: z.string().max(200),
  narration: z.string().max(600),
  notes: z.string().max(500),
});
export type Scene = z.infer<typeof sceneSchema>;
export const scenesSchema = z.array(sceneSchema).min(1).max(MAX_SCENES);

export const projectInputSchema = z.object({
  campaignId: z.string().uuid(),
  name: z.string().trim().max(120).default(""),
  platform: z.enum(Object.keys(PLATFORMS) as [Platform, ...Platform[]]),
  objective: z.string().max(300).default(""),
  language: z.enum(["fr", "en"]),
  duration: z.union([z.literal(6), z.literal(10), z.literal(15), z.literal(30)]),
  format: z.enum(VIDEO_FORMATS),
});

export const budgetInputSchema = z.object({
  projectId: z.string().uuid(),
  amount: z.number().positive().max(10_000_000).nullable(),
  currency: z.enum(BUDGET_CURRENCIES).nullable(),
}).refine((b) => (b.amount === null) === (b.currency === null), "Montant et devise vont ensemble.");

export const totalDuration = (scenes: Scene[]) => scenes.reduce((s, x) => s + x.duration, 0);

/** Validation humaine possible seulement si la somme des scènes égale la durée cible. */
export function validationIssue(scenes: Scene[], target: number): string | null {
  if (scenes.length === 0) return "Ajoutez au moins une scène.";
  const t = totalDuration(scenes);
  if (t !== target) return `Durée totale ${t} s ≠ durée cible ${target} s.`;
  if (scenes.some((s) => !s.visual.trim())) return "Chaque scène doit avoir une description visuelle.";
  return null;
}

export function moveScene(scenes: Scene[], from: number, to: number): Scene[] {
  if (to < 0 || to >= scenes.length || from === to) return scenes;
  const next = [...scenes];
  const [s] = next.splice(from, 1);
  next.splice(to, 0, s!);
  return next;
}

/** Préremplissage déterministe (sans IA) : accroche / message / appel à l'action. */
export function prefillScenes(duration: number, variant: Variant | null, brief: string): Scene[] {
  const hook = Math.max(1, Math.round(duration * 0.3));
  const cta = Math.max(1, Math.round(duration * 0.2));
  const body = duration - hook - cta;
  const parts: Scene[] = [
    { duration: hook, visual: "Plan d'accroche", onScreenText: variant?.headline ?? "", narration: variant?.angle ?? "", notes: "" },
    { duration: body, visual: "Présentation", onScreenText: "", narration: (variant?.primaryText ?? brief).slice(0, 600), notes: "" },
    { duration: cta, visual: "Plan final avec logo", onScreenText: variant?.cta ?? "", narration: variant?.cta ?? "", notes: "" },
  ];
  return parts.filter((p) => p.duration > 0);
}

export type BudgetState = "a_configurer" | "configure";
export const budgetState = (amount: number | null): BudgetState => (amount && amount > 0 ? "configure" : "a_configurer");

/** P1 : aucun fournisseur → aucune estimation, génération média toujours bloquée. */
export function costEstimate(_scenes: Scene[]): { available: false; reason: string } {
  return { available: false, reason: "Estimation indisponible — fournisseur non configuré" };
}
export const mediaGenerationAllowed = (): false => false;
