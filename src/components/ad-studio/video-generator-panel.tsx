import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, CheckCircle2, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { listCampaigns, listCreatives } from "@/lib/creative-director.functions";
import { PLATFORMS, type Platform } from "@/lib/creative-director";
import { createVideoProject, listStoryboards, listVideoProjects, saveStoryboard, setVideoBudget, validateStoryboard } from "@/lib/video-ads.functions";
import { BUDGET_CURRENCIES, budgetState, costEstimate, MAX_SCENES, moveScene, prefillScenes, totalDuration, validationIssue, VIDEO_DURATIONS, VIDEO_FORMATS, type Scene } from "@/lib/video-ads";

const sel = "mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm";
const empty: Scene = { duration: 2, visual: "", onScreenText: "", narration: "", notes: "" };

export function VideoGeneratorPanel() {
  const qc = useQueryClient();
  const campaigns = useQuery({ queryKey: ["ad-studio", "campaigns"], queryFn: useServerFn(listCampaigns), retry: false });
  const fetchCreatives = useServerFn(listCreatives), fetchProjects = useServerFn(listVideoProjects), fetchBoards = useServerFn(listStoryboards);
  const create = useServerFn(createVideoProject), save = useServerFn(saveStoryboard), validate = useServerFn(validateStoryboard), budget = useServerFn(setVideoBudget);
  const [campId, setCampId] = useState<string | null>(null);
  const [projId, setProjId] = useState<string | null>(null);
  const [cfg, setCfg] = useState({ name: "", platform: "tiktok" as Platform, objective: "", language: "fr" as "fr" | "en", duration: 15 as 6 | 10 | 15 | 30, format: "9:16" as (typeof VIDEO_FORMATS)[number] });
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [variantKey, setVariantKey] = useState("");
  const [bAmount, setBAmount] = useState(""); const [bCur, setBCur] = useState<string>("XAF");
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [info, setInfo] = useState("");

  const creatives = useQuery({ queryKey: ["ad-studio", "creatives", campId], queryFn: () => fetchCreatives({ data: { campaignId: campId! } }), enabled: !!campId, retry: false });
  const projects = useQuery({ queryKey: ["ad-studio", "video-projects", campId], queryFn: () => fetchProjects({ data: { campaignId: campId! } }), enabled: !!campId, retry: false });
  const boards = useQuery({ queryKey: ["ad-studio", "storyboards", projId], queryFn: () => fetchBoards({ data: { projectId: projId! } }), enabled: !!projId, retry: false });
  const camp = campaigns.data?.rows.find((c) => c.id === campId);
  const proj = projects.data?.rows.find((p) => p.id === projId);
  const latest = boards.data?.rows[0];

  useEffect(() => { setScenes(latest ? latest.scenes : []); }, [latest?.id]);
  useEffect(() => { setBAmount(proj?.budget_amount ? String(proj.budget_amount) : ""); setBCur(proj?.budget_currency ?? "XAF"); }, [proj?.id]);

  async function act(fn: () => Promise<unknown>, ok = "") {
    setBusy(true); setError(""); setInfo("");
    try { await fn(); setInfo(ok); } catch (e) { setError(e instanceof Error ? e.message : "Erreur."); }
    finally { setBusy(false); await qc.invalidateQueries({ queryKey: ["ad-studio"] }); }
  }
  const upd = (i: number, patch: Partial<Scene>) => setScenes((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const locked = !!latest?.validated_at && JSON.stringify(scenes) === JSON.stringify(latest.scenes);
  const dirty = !latest || JSON.stringify(scenes) !== JSON.stringify(latest.scenes);
  const issue = proj ? validationIssue(scenes, proj.duration_seconds) : null;
  const variants = (creatives.data?.rows ?? []).flatMap((cr) => cr.variants.map((v, i) => ({ key: `${cr.id}:${i}`, label: `${PLATFORMS[cr.platform as Platform] ?? cr.platform} · ${v.headline}`, v })));

  return <div className="space-y-8">
    <section className="border-b border-border pb-6">
      <h2 className="text-xl font-semibold">Générateur vidéo — préparation</h2>
      <p className="mt-1 text-sm text-muted-foreground">Storyboard et budget uniquement. Aucune vidéo, voix ou musique n'est générée à cette étape.</p>
      <p className="mt-4 text-sm font-medium">Campagne</p>
      {campaigns.data?.rows.length === 0 && <p className="mt-2 text-sm text-muted-foreground">Créez d'abord une campagne dans l'AI Creative Director.</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {(campaigns.data?.rows ?? []).map((c) => <Button key={c.id} size="sm" variant={c.id === campId ? "default" : "outline"} onClick={() => { setCampId(c.id); setProjId(null); }}>{c.name}</Button>)}
      </div>
      {camp?.brief && <p className="mt-3 whitespace-pre-wrap break-words rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">{camp.brief}</p>}
    </section>

    {camp && <section className="space-y-4 border-b border-border pb-6">
      <h3 className="font-semibold">Nouveau projet vidéo</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div><label htmlFor="vg-name" className="text-sm font-medium">Nom</label><Input id="vg-name" className="mt-2 h-11" maxLength={120} value={cfg.name} onChange={(e) => setCfg({ ...cfg, name: e.target.value })} /></div>
        <div><label htmlFor="vg-platform" className="text-sm font-medium">Plateforme</label>
          <select id="vg-platform" className={sel} value={cfg.platform} onChange={(e) => setCfg({ ...cfg, platform: e.target.value as Platform })}>{Object.entries(PLATFORMS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label htmlFor="vg-obj" className="text-sm font-medium">Objectif</label><Input id="vg-obj" className="mt-2 h-11" maxLength={300} value={cfg.objective} onChange={(e) => setCfg({ ...cfg, objective: e.target.value })} /></div>
        <div><label htmlFor="vg-lang" className="text-sm font-medium">Langue</label>
          <select id="vg-lang" className={sel} value={cfg.language} onChange={(e) => setCfg({ ...cfg, language: e.target.value as "fr" | "en" })}><option value="fr">Français</option><option value="en">English</option></select></div>
        <div><label htmlFor="vg-dur" className="text-sm font-medium">Durée</label>
          <select id="vg-dur" className={sel} value={cfg.duration} onChange={(e) => setCfg({ ...cfg, duration: Number(e.target.value) as 6 })}>{VIDEO_DURATIONS.map((d) => <option key={d} value={d}>{d} s</option>)}</select></div>
        <div><label htmlFor="vg-fmt" className="text-sm font-medium">Format</label>
          <select id="vg-fmt" className={sel} value={cfg.format} onChange={(e) => setCfg({ ...cfg, format: e.target.value as "9:16" })}>{VIDEO_FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}</select></div>
      </div>
      <Button className="h-11" disabled={busy} onClick={() => act(async () => { const r = await create({ data: { campaignId: camp.id, ...cfg } }); setProjId(r.id); }, "Projet créé.")}><Plus />Créer le projet</Button>
      <div className="flex flex-wrap gap-2">
        {(projects.data?.rows ?? []).map((p) => <Button key={p.id} size="sm" variant={p.id === projId ? "default" : "outline"} onClick={() => setProjId(p.id)}>{p.name || "Sans nom"} · {p.duration_seconds} s · {p.format}</Button>)}
      </div>
    </section>}

    {proj && <section className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border p-4">
          <h3 className="font-semibold">Plafond budgétaire vidéo</h3>
          <p className="mt-1 text-sm">{budgetState(proj.budget_amount) === "a_configurer" ? <span className="text-amber-400">Budget à configurer — génération média bloquée.</span> : <span>Plafond : {proj.budget_amount} {proj.budget_currency}</span>}</p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <Input aria-label="Montant du plafond" inputMode="decimal" className="h-11" value={bAmount} onChange={(e) => setBAmount(e.target.value)} placeholder="Montant" />
            <select aria-label="Devise" className="h-11 rounded-md border border-input bg-background px-3 text-sm" value={bCur} onChange={(e) => setBCur(e.target.value)}>{BUDGET_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <Button variant="outline" className="mt-3 h-11" disabled={busy} onClick={() => act(() => {
            const n = bAmount.trim() === "" ? null : Number(bAmount.replace(",", "."));
            if (n !== null && !(n > 0)) throw new Error("Montant invalide.");
            return budget({ data: { projectId: proj.id, amount: n, currency: n === null ? null : (bCur as "XAF") } });
          }, "Plafond enregistré.")}>Enregistrer le plafond</Button>
          <p className="mt-2 text-xs text-muted-foreground">Distinct du compteur de 20 générations texte.</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <h3 className="font-semibold">Estimation et génération</h3>
          <p className="mt-1 text-sm text-muted-foreground">{costEstimate(scenes).reason}.</p>
          <Button disabled className="mt-3 h-11 w-full"><Lock />Génération vidéo indisponible</Button>
        </div>
      </div>

      <div className="rounded-lg border border-border p-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <h3 className="truncate font-semibold">Storyboard {latest ? `v${latest.version}` : "(nouveau)"}</h3>
          {latest?.validated_at && <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs text-primary"><CheckCircle2 className="size-3" />v{latest.version} validée</span>}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <select aria-label="Variante source" className="h-11 min-w-0 rounded-md border border-input bg-background px-3 text-sm" value={variantKey} onChange={(e) => setVariantKey(e.target.value)}>
            <option value="">Brief seul (sans variante)</option>{variants.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
          </select>
          <Button variant="outline" className="h-11" onClick={() => setScenes(prefillScenes(proj.duration_seconds, variants.find((x) => x.key === variantKey)?.v ?? null, camp?.brief ?? ""))}>Préremplir</Button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Durée : {totalDuration(scenes)} / {proj.duration_seconds} s · {scenes.length}/{MAX_SCENES} scènes</p>
        <ol className="mt-3 space-y-3">
          {scenes.map((s, i) => <li key={i} className="rounded-md bg-muted/30 p-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <p className="text-sm font-medium">Scène {i + 1}</p>
              <div className="flex shrink-0 gap-1">
                <Button size="icon" variant="ghost" aria-label="Monter" disabled={i === 0} onClick={() => setScenes(moveScene(scenes, i, i - 1))}><ArrowUp /></Button>
                <Button size="icon" variant="ghost" aria-label="Descendre" disabled={i === scenes.length - 1} onClick={() => setScenes(moveScene(scenes, i, i + 1))}><ArrowDown /></Button>
                <Button size="icon" variant="ghost" aria-label="Supprimer la scène" onClick={() => setScenes(scenes.filter((_, j) => j !== i))}><Trash2 /></Button>
              </div>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-[6rem_minmax(0,1fr)]">
              <Input aria-label={`Durée scène ${i + 1}`} type="number" min={1} max={30} className="h-11" value={s.duration} onChange={(e) => upd(i, { duration: Math.max(1, Math.min(30, Math.round(Number(e.target.value) || 1))) })} />
              <Input aria-label={`Texte à l'écran scène ${i + 1}`} placeholder="Texte à l'écran" maxLength={200} className="h-11" value={s.onScreenText} onChange={(e) => upd(i, { onScreenText: e.target.value })} />
            </div>
            <Textarea aria-label={`Description visuelle scène ${i + 1}`} placeholder="Description visuelle" maxLength={1000} className="mt-2" value={s.visual} onChange={(e) => upd(i, { visual: e.target.value })} />
            <Textarea aria-label={`Narration scène ${i + 1}`} placeholder="Narration" maxLength={600} className="mt-2" value={s.narration} onChange={(e) => upd(i, { narration: e.target.value })} />
            <Input aria-label={`Notes scène ${i + 1}`} placeholder="Notes" maxLength={500} className="mt-2 h-11" value={s.notes} onChange={(e) => upd(i, { notes: e.target.value })} />
          </li>)}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" className="h-11" disabled={scenes.length >= MAX_SCENES} onClick={() => setScenes([...scenes, empty])}><Plus />Ajouter une scène</Button>
          <Button className="h-11" disabled={busy || !dirty || scenes.length === 0} onClick={() => act(() => save({ data: { projectId: proj.id, baseVersion: latest?.version ?? 0, scenes } }), "Nouvelle version enregistrée.")}>
            {busy && <Loader2 className="animate-spin" />}Enregistrer une nouvelle version</Button>
          <Button variant="secondary" className="h-11" disabled={busy || dirty || !latest || !!latest.validated_at || !!issue} onClick={() => act(() => validate({ data: { storyboardId: latest!.id } }), "Storyboard validé.")}>Valider le storyboard</Button>
        </div>
        {issue && scenes.length > 0 && <p className="mt-2 text-sm text-muted-foreground">{issue}</p>}
        {locked && <p className="mt-2 text-xs text-muted-foreground">Version validée verrouillée : toute modification sera enregistrée comme nouvelle version.</p>}
        {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
        {info && <p className="mt-2 text-sm text-primary">{info}</p>}
        {(boards.data?.rows.length ?? 0) > 1 && <details className="mt-4 text-sm"><summary className="cursor-pointer">Historique des versions</summary>
          <ul className="mt-2 space-y-1 text-muted-foreground">{boards.data!.rows.map((b) => <li key={b.id}>v{b.version} · {new Date(b.created_at).toLocaleString("fr-FR")}{b.validated_at ? " · validée" : ""} · {b.scenes.length} scènes</li>)}</ul></details>}
      </div>
    </section>}
  </div>;
}
