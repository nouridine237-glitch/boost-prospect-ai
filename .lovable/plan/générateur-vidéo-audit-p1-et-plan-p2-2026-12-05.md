# Générateur vidéo — Audit P1 et plan P2

Plan uniquement. Aucun fichier applicatif, migration, secret, fournisseur ou génération modifié.

## A. Inventaire P1 (commit 5d33bf2, vérifié)
- `src/lib/video-ads.ts` (74 l.) : schémas Zod projet/scènes/budget, préremplissage déterministe, `validationIssue`.
- `src/lib/video-ads.functions.ts` (82 l.) : `listVideoProjects`, `createVideoProject`, `setVideoBudget`, `listStoryboards`, `saveStoryboard`, `validateStoryboard`, toutes derrière `requireSupabaseAuth` + `assertStudioAccess`.
- `src/lib/video-ads.test.ts` (6 tests), `src/components/ad-studio/video-generator-panel.tsx` (151 l.), onglet dans `admin_.ad-studio.tsx`.
- Migration `0042_ad_studio_video_storyboards.sql` :
  - `ad_studio_video_projects` (plateforme, langue fr/en, durée 6/10/15/30, format, `budget_amount`/`budget_currency` nullable, XAF/USD/EUR).
  - `ad_studio_storyboards` (version unique par projet, 1–12 scènes JSON, `validated_at`).
  - RLS SELECT/INSERT/UPDATE `owner_id = auth.uid() AND _ad_studio_owner_ok()`, pas de DELETE.
  - Triggers : champs projet immuables ; version = max+1 sous verrou ; version validée immuable, validation à sens unique.

## B. Opérationnel vs UI, lacunes
Opérationnel : projets, storyboards versionnés, validation, saisie de plafond. Uniquement UI : estimation (« indisponible »), génération (bloquée).
Lacunes à corriger en début de P2 :
1. Validation contournable : l'UPDATE direct autorisé par RLS valide sans le contrôle de durée serveur (le trigger ne vérifie pas la somme des durées).
2. Plafond modifiable directement par RLS, sans confirmation ni contrôle « plafond ≥ dépensé ».
3. Forme JSON des scènes non vérifiée en base (seulement tableau 1–12).
4. Tests RLS autre compte et verrou de version validée non exécutés jusqu'au bout en P1.
5. `budget_amount` dans le projet : à figer dans un enregistrement de configuration auditable avant toute dépense.

## C. Architecture P2
```text
UI (panneau) ─► server fn (assertStudioAccess, MFA)
                 ├─ quote(scene)        → adaptateur.estimate() | "indisponible"
                 ├─ confirmRender(key)  → reserve_video_spend() [SQL, verrou, plafond]
                 │                        → adaptateur.submit()  (1 seul appel)
                 │                        → job 'submitted' + provider_task_id
                 ├─ pollRender(job)     → adaptateur.status() (lecture, gratuite)
                 └─ webhook /api/public/video/<provider> (signature vérifiée,
                                          déclenche seulement un re-poll)
          settle_video_spend() : coût réel ← réponse fournisseur ; échec net → libération
          résultat ambigu (timeout) → 'unknown', AUCUN retry, action manuelle
```
- Adaptateurs dans `src/lib/video-providers/` : interface `{ id, capabilities (durées, formats, audio), pricing: verifié|inconnu, estimate, submit, status, fetchResult }` ; un fichier par fournisseur, `*.server.ts`, secrets via `process.env`.
- Registre : aucun fournisseur actif par défaut ; activation = ligne de config admin + secret présent + plafond confirmé.
- Une scène à la fois, uniquement depuis une version `validated_at IS NOT NULL` ; le rendu référence `storyboard_id`, `scene_index`, empreinte du contenu de scène.
- Régénération = nouveau job pour la même scène ; anciens rendus conservés ; « rendu retenu » par scène dans une table de sélection, jamais d'écrasement.
- Médias : bucket privé dédié `ad-studio-media` créé seulement à l'étape 5, chemins `owner/projet/job`, URL signées courtes ; contrôle MIME/taille/durée au téléchargement serveur depuis l'URL fournisseur (domaines allowlistés par adaptateur).

## D. Schéma proposé (migrations additives 0043+)
- `ad_studio_video_providers_config` : provider_id, enabled (false), model_id, confirmed_by, confirmed_at. Écriture via SECURITY DEFINER uniquement.
- `ad_studio_video_budgets` : project_id, amount, currency, confirmed_at, version ; insert-only (nouvelle ligne pour changer), refus si < dépense engagée. Remplace l'usage de `budget_amount` (colonne P1 conservée, lecture seule par trigger).
- `ad_studio_render_jobs` : id, project_id, storyboard_id, scene_index, scene_hash, provider_id, model_id, idempotency_key UNIQUE, status, provider_task_id, estimated_cost, reserved_cost, actual_cost, currency, error_code, error_message, attempts, submitted_at, completed_at, duration_ms, media_path.
  - États : `quoted → reserved → submitting → submitted → processing → succeeded | failed | unknown | cancelled`. Transitions contrôlées par trigger ; `unknown` ne repasse qu'à la main.
- `ad_studio_video_ledger` append-only : reserve / settle / release, montant, devise, job_id ; solde = somme, jamais saisie.
- `ad_studio_scene_selection` : storyboard_id, scene_index, job_id retenu.
- Fonctions SECURITY DEFINER service-role : `video_reserve_spend` (verrou projet, plafond − engagé ≥ réservation, sinon refus), `video_settle_spend`, `video_release_spend`. Authenticated : SELECT seulement sur jobs/ledger.
- Correctifs P1 : trigger de validation contrôlant durée totale et forme des scènes ; révocation UPDATE direct des colonnes budget/`validated_at` au profit de fonctions serveur.
- Idempotence : clé = hash(job intent + clic de confirmation) envoyée aussi au fournisseur si supporté ; double clic → même ligne. Retry borné uniquement pour erreurs garanties non facturées (refus avant création de tâche) ; max 2, sinon manuel.
- Devise : coût fournisseur en devise d'origine ; pas de conversion inventée — plafond et coûts doivent partager la devise, sinon blocage.

## E. Fournisseurs (non vérifiés dans ce tour)
Aucun appel ni tarif consulté. Candidats à évaluer : Google Veo (Vertex/Gemini API), Runway Gen-4, Luma Ray, Kling, Pika, MiniMax Hailuo, ou modèles vidéo via Lovable AI Gateway si disponibles. Pour chacun il faut vérifier : durées par clip, formats 9:16/1:1/16:9, audio natif, API asynchrone + webhook, clé d'idempotence, tarif public par seconde, conditions commerciales (publicité). Tout tarif non documenté → « estimation indisponible ». Recommandation : commencer par un seul adaptateur choisi par vous, l'interface restant multi-fournisseurs.

## F. Étapes testables
1. Correctifs P1 (migration 0043, tests SQL autre compte/verrou/durée). Accept : validation et budget impossibles hors serveur.
2. Interface adaptateur + registre + adaptateur « simulé » (tests uniquement, jamais exposé en production). Fichiers `src/lib/video-providers/*`. Accept : 0 fournisseur actif, génération bloquée.
3. Tables jobs/ledger/budget/config + fonctions reserve/settle/release (0044). Tests : double clic, plafond dépassé, devises différentes, accès autre admin, appel direct refusé.
4. Server fns quote/confirm/poll/select + webhook signé ; UI config fournisseur, plafond confirmé, statut par scène, régénération. Tests machine d'états, timeout → unknown sans retry.
5. Stockage médias privé + lecture signée (après approbation fournisseur). Tests MIME/taille/durée, URL non allowlistée refusée.
6. Adaptateur réel du fournisseur approuvé, testé hors appel payant (contrats/mocks) ; premier appel réel seulement sur votre confirmation explicite.
Non-régression à chaque étape : Lots 1/2A/2B, compteur 20, `user_videos`/`user-videos` intacts, aucune publication.

Risques : tarifs fluctuants, résultats ambigus facturés, coûts de stockage vidéo, limites de temps Workers (d'où asynchrone + polling), cohérence visuelle entre scènes non garantie.

## G. Crédits Lovable
Non vérifiable précisément. Ordre de grandeur indicatif : étapes 1–4 plusieurs interventions de taille moyenne ; étape 5–6 dépend du fournisseur.

## Décisions requises avant code
1. Fournisseur et modèle initiaux (ou d'abord étapes 1–4 sans fournisseur).
2. Montant et devise du plafond vidéo par campagne, et devise si le fournisseur facture en USD.
3. Politique de retry : 0 automatique, ou max 2 pour erreurs non facturées garanties.
4. Autorisation de la migration corrective P1 (retrait UPDATE direct budget/validation).
5. Création du bucket privé médias à l'étape 5 et durée de conservation (aucune purge sans votre décision).
6. Webhook public signé ou polling seul.
