import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { listUrlAnalyses } from "@/lib/ad-studio.functions";
import { createCampaign, generateCreatives, listCampaigns, listCreatives } from "@/lib/creative-director.functions";
import { CAMPAIGN_GENERATION_LIMIT, PLATFORMS, remainingGenerations, type Platform } from "@/lib/creative-director";

const sel = "mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm";

export function CreativeDirectorPanel() {
  const qc = useQueryClient();
  const campaigns = useQuery({ queryKey: ["ad-studio", "campaigns"], queryFn: useServerFn(listCampaigns), retry: false });
  const analyses = useQuery({ queryKey: ["ad-studio", "analyses"], queryFn: useServerFn(listUrlAnalyses), retry: false });
  const create = useServerFn(createCampaign);
  const gen = useServerFn(generateCreatives);
  const fetchCreatives = useServerFn(listCreatives);
  const [selected, setSelected] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", brief: "", analysisId: "" });
  const [platform, setPlatform] = useState<Platform>("facebook");
  const [language, setLanguage] = useState<"fr" | "en">("fr");
  const [objective, setObjective] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const creatives = useQuery({ queryKey: ["ad-studio", "creatives", selected], queryFn: () => fetchCreatives({ data: { campaignId: selected! } }), enabled: !!selected, retry: false });
  const camp = campaigns.data?.rows.find((c) => c.id === selected);
  const left = camp ? remainingGenerations(camp.generations_used) : 0;

  async function act(fn: () => Promise<unknown>) {
    setBusy(true); setError("");
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : "Erreur."); }
    finally { setBusy(false); await qc.invalidateQueries({ queryKey: ["ad-studio"] }); }
  }

  return <div className="space-y-8">
    <section className="border-b border-border pb-6">
      <h2 className="text-xl font-semibold">AI Creative Director</h2>
      <p className="mt-1 text-sm text-muted-foreground">5 variantes de textes publicitaires par génération. Budget : {CAMPAIGN_GENERATION_LIMIT} générations par campagne, puis blocage. Une génération qui échoue n'est pas décomptée.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="cd-name" className="text-sm font-medium">Nom de la campagne</label><Input id="cd-name" className="mt-2 h-11" value={form.name} maxLength={120} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label htmlFor="cd-analysis" className="text-sm font-medium">Analyse d'URL liée (facultatif)</label>
          <select id="cd-analysis" className={sel} value={form.analysisId} onChange={(e) => setForm({ ...form, analysisId: e.target.value })}>
            <option value="">Aucune</option>
            {(analyses.data?.rows ?? []).filter((a) => a.status === "termine").map((a) => <option key={a.id} value={a.id}>{a.url}</option>)}
          </select></div>
      </div>
      <label htmlFor="cd-brief" className="mt-3 block text-sm font-medium">Brief</label>
      <Textarea id="cd-brief" className="mt-2" rows={3} maxLength={4000} value={form.brief} onChange={(e) => setForm({ ...form, brief: e.target.value })} />
      <Button className="mt-3 h-11" disabled={busy || !form.name.trim()} onClick={() => act(async () => {
        const r = await create({ data: { name: form.name, brief: form.brief, analysisId: form.analysisId || null } });
        setForm({ name: "", brief: "", analysisId: "" }); setSelected(r.id);
      })}><Plus />Créer la campagne</Button>
    </section>

    <section>
      <h3 className="font-semibold">Campagnes</h3>
      {campaigns.data?.rows.length === 0 && <p className="mt-2 text-sm text-muted-foreground">Aucune campagne pour l'instant.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {(campaigns.data?.rows ?? []).map((c) => <Button key={c.id} variant={c.id === selected ? "default" : "outline"} size="sm" onClick={() => setSelected(c.id)}>{c.name} · {c.generations_used}/{CAMPAIGN_GENERATION_LIMIT}</Button>)}
      </div>
    </section>

    {camp && <section className="space-y-4 border-t border-border pt-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label htmlFor="cd-platform" className="text-sm font-medium">Plateforme</label>
          <select id="cd-platform" className={sel} value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
            {Object.entries(PLATFORMS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></div>
        <div><label htmlFor="cd-lang" className="text-sm font-medium">Langue</label>
          <select id="cd-lang" className={sel} value={language} onChange={(e) => setLanguage(e.target.value as "fr" | "en")}><option value="fr">Français</option><option value="en">English</option></select></div>
        <div><label htmlFor="cd-obj" className="text-sm font-medium">Objectif</label><Input id="cd-obj" className="mt-2 h-11" maxLength={300} value={objective} onChange={(e) => setObjective(e.target.value)} /></div>
      </div>
      <p className="text-sm text-muted-foreground">Générations restantes : {left} / {CAMPAIGN_GENERATION_LIMIT}</p>
      <Button className="h-11" disabled={busy || left === 0} onClick={() => act(() => gen({ data: { campaignId: camp.id, platform, language, objective } }))}>
        {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}{left === 0 ? "Budget atteint" : "Générer 5 variantes"}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {(creatives.data?.rows ?? []).map((cr) => <div key={cr.id} className="rounded-lg border border-border p-4">
        <p className="text-xs text-muted-foreground">{PLATFORMS[cr.platform as Platform] ?? cr.platform} · {cr.language.toUpperCase()} · {new Date(cr.created_at).toLocaleString("fr-FR")}</p>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {cr.variants.map((v, i) => <div key={i} className="min-w-0 rounded-md bg-muted/40 p-3">
            <p className="text-xs uppercase tracking-wide text-primary">{v.angle}</p>
            <p className="mt-1 font-semibold break-words">{v.headline}</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{v.primaryText}</p>
            <p className="mt-2 text-xs font-medium">CTA : {v.cta}</p>
          </div>)}
        </div>
      </div>)}
    </section>}
  </div>;
}
