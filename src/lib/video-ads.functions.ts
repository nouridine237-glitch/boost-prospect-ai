import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { budgetInputSchema, projectInputSchema, scenesSchema, validationIssue, type Scene } from "./video-ads";

async function guard(context: { supabase: any; userId: string; claims: Record<string, unknown> }) {
  const { assertStudioAccess } = await import("./ad-studio-access.server");
  await assertStudioAccess(context.supabase, context.userId, context.claims["aal"]);
}

export type VideoProjectRow = { id: string; campaign_id: string; name: string; platform: string; objective: string; language: string; duration_seconds: number; format: string; budget_amount: number | null; budget_currency: string | null; created_at: string };
export type StoryboardRow = { id: string; version: number; scenes: Scene[]; validated_at: string | null; created_at: string };

export const listVideoProjects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ campaignId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { data: rows, error } = await context.supabase.from("ad_studio_video_projects").select("*").eq("campaign_id", data.campaignId).order("created_at", { ascending: false });
    if (error) throw new Error("Projets vidéo indisponibles.");
    return { rows: (rows ?? []) as VideoProjectRow[] };
  });

export const createVideoProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => projectInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { data: row, error } = await context.supabase.from("ad_studio_video_projects").insert({
      campaign_id: data.campaignId, name: data.name, platform: data.platform, objective: data.objective,
      language: data.language, duration_seconds: data.duration, format: data.format,
    }).select("id").single();
    if (error || !row) throw new Error("Création du projet vidéo impossible.");
    return { id: row.id as string };
  });

export const setVideoBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => budgetInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { error } = await context.supabase.from("ad_studio_video_projects").update({ budget_amount: data.amount, budget_currency: data.currency }).eq("id", data.projectId);
    if (error) throw new Error("Enregistrement du plafond impossible.");
    return { ok: true };
  });

export const listStoryboards = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { data: rows, error } = await context.supabase.from("ad_studio_storyboards").select("id, version, scenes, validated_at, created_at").eq("project_id", data.projectId).order("version", { ascending: false });
    if (error) throw new Error("Storyboards indisponibles.");
    return { rows: (rows ?? []) as StoryboardRow[] };
  });

/** Chaque enregistrement crée une nouvelle version ; baseVersion périmée → conflit (pas d'écrasement silencieux). */
export const saveStoryboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid(), baseVersion: z.number().int().min(0), scenes: scenesSchema }).parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { error } = await context.supabase.from("ad_studio_storyboards").insert({ project_id: data.projectId, version: data.baseVersion + 1, scenes: data.scenes as never });
    if (error) throw new Error(/CONFLIT_VERSION|duplicate/.test(String(error.message)) ? "Une version plus récente existe déjà. Rechargez avant d'enregistrer." : "Enregistrement impossible.");
    return { version: data.baseVersion + 1 };
  });

export const validateStoryboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ storyboardId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { data: sb } = await context.supabase.from("ad_studio_storyboards").select("scenes, validated_at, project_id").eq("id", data.storyboardId).maybeSingle();
    if (!sb) throw new Error("Version introuvable.");
    if (sb.validated_at) throw new Error("Cette version est déjà validée.");
    const { data: p } = await context.supabase.from("ad_studio_video_projects").select("duration_seconds").eq("id", sb.project_id).maybeSingle();
    const issue = validationIssue(scenesSchema.parse(sb.scenes), p?.duration_seconds ?? 0);
    if (issue) throw new Error(issue);
    const { error } = await context.supabase.from("ad_studio_storyboards").update({ validated_at: new Date().toISOString() }).eq("id", data.storyboardId).is("validated_at", null);
    if (error) throw new Error("Validation impossible.");
    return { ok: true };
  });
