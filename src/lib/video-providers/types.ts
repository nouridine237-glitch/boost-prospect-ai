/** Contrat commun des fournisseurs vidéo (P2). Aucun fournisseur n'est actif par défaut. */
export type VideoFormat = "9:16" | "1:1" | "16:9";
export type Pricing = { kind: "verified"; currency: string; perSecond: number; source: string } | { kind: "unknown" };
export type Capabilities = { clipSeconds: number[]; formats: VideoFormat[]; nativeAudio: boolean; webhook: boolean; idempotencyKey: boolean };
export type SceneRequest = { prompt: string; seconds: number; format: VideoFormat; idempotencyKey: string };
export type ProviderStatus = { state: "submitted" | "processing" | "succeeded" | "failed" | "unknown"; actualCost?: number; mediaUrl?: string; error?: string };
export interface VideoProviderAdapter {
  id: string;
  label: string;
  capabilities: Capabilities;
  pricing: Pricing;
  /** Nom de la variable d'environnement serveur contenant le secret. */
  secretName: string;
  submit(req: SceneRequest): Promise<{ taskId: string }>;
  status(taskId: string): Promise<ProviderStatus>;
}
