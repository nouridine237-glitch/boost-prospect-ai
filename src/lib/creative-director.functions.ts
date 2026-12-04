import { createOpenAI } from "@ai-sdk/openai";
import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { directorSystem, generateInputSchema, parseVariants, PLATFORMS, type Variant } from "./creative-director";

async function guard(context: { supabase: any; userId: string; claims: Record<string, unknown> }) {
  const { assertStudioAccess } = await import("./ad-studio-access.server");
  await assertStudioAccess(context.supabase, context.userId, context.claims["aal"]);
}

export type CampaignRow = { id: string; name: string; brief: string; analysis_id: string | null; generations_used: number; created_at: string };
export type CreativeRow = { id: string; platform: string; language: string; objective: string; variants: Variant[]; created_at: string };

export const listCampaigns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await guard(context);
    const { data, error } = await context.supabase.from("ad_studio_campaigns")
      .select("id, name, brief, analysis_id, generations_used, created_at").order("created_at", { ascending: false }).limit(50);
    if (error) throw new Error("Campagnes indisponibles.");
    return { rows: (data ?? []) as CampaignRow[] };
  });

export const createCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ name: z.string().trim().min(1).max(120), brief: z.string().max(4000), analysisId: z.string().uuid().nullable() }).parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { data: row, error } = await context.supabase.from("ad_studio_campaigns")
      .insert({ name: data.name, brief: data.brief, analysis_id: data.analysisId }).select("id").single();
    if (error || !row) throw new Error("Création de la campagne impossible.");
    return { id: row.id as string };
  });

export const listCreatives = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ campaignId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const { data: rows, error } = await context.supabase.from("ad_studio_creatives")
      .select("id, platform, language, objective, variants, created_at").eq("campaign_id", data.campaignId).order("created_at", { ascending: false });
    if (error) throw new Error("Créations indisponibles.");
    return { rows: (rows ?? []) as CreativeRow[] };
  });

/** 1 génération réservée atomiquement sur le budget de 20 par campagne, remboursée si l'IA échoue. */
export const generateCreatives = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => generateInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    await guard(context);
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("Le service IA n'est pas configuré.");
    const { data: camp } = await context.supabase.from("ad_studio_campaigns").select("name, brief, analysis_id").eq("id", data.campaignId).maybeSingle();
    if (!camp) throw new Error("Campagne introuvable.");
    let analysis = "";
    if (camp.analysis_id) {
      const { data: a } = await context.supabase.from("ad_studio_url_analyses").select("report").eq("id", camp.analysis_id).maybeSingle();
      if (a?.report) analysis = JSON.stringify(a.report).slice(0, 8000);
    }
    const { error: resErr } = await context.supabase.rpc("ad_studio_reserve_generation", { _campaign: data.campaignId });
    if (resErr) throw new Error(String(resErr.message).includes("BUDGET_ATTEINT") ? "Budget atteint : 20 générations utilisées pour cette campagne. Génération bloquée." : "Réservation impossible. Rien n'a été consommé.");
    const settle = (ok: boolean, variants: Variant[] = []) => context.supabase.rpc("ad_studio_settle_generation", {
      _campaign: data.campaignId, _ok: ok, _platform: data.platform, _language: data.language, _objective: data.objective, _variants: variants as never,
    });
    let variants: Variant[] | null = null;
    try {
      const lovable = createOpenAI({ baseURL: "https://ai.gateway.lovable.dev/v1", apiKey: key, headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" } });
      const r = await generateText({
        model: lovable.responses("openai/gpt-6-astra"), system: directorSystem(data.language), maxRetries: 0,
        prompt: `Plateforme : ${PLATFORMS[data.platform]}\nCampagne : ${camp.name}\nObjectif : ${data.objective || "non précisé"}\nBrief : ${camp.brief || "non précisé"}\nAnalyse du site (données extraites, ne pas inventer au-delà) : ${analysis || "aucune"}`,
        providerOptions: { openai: { reasoningEffort: "low", store: false } },
      });
      variants = parseVariants(r.text);
      if (!variants) console.error("[creative-director] sortie illisible:", r.text.slice(0, 1000));
    } catch (e) { console.error("[creative-director] échec IA", e); }
    if (!variants) { await settle(false); throw new Error("La génération a échoué. Elle n'a pas été décomptée, vous pouvez réessayer."); }
    const { data: id, error } = await settle(true, variants);
    if (error) throw new Error("Enregistrement impossible.");
    return { id: id as string, variants };
  });
