# Lot 3 — Générateur de vidéos publicitaires (Admin Ad Studio) — Plan/Audit

Statut : plan uniquement. Aucun code, migration, appel payant ni publication. Développement soumis à validation séparée du plan ET du budget.

## 1. Audit de l'existant (vérifié dans le dépôt)

| Élément | Fichiers | Réutilisable ? |
|---|---|---|
| Accès propriétaire (UUID + admin + aal2 / exception e-mail vérifié) | src/lib/ad-studio.ts, ad-studio-access.server.ts, SQL `_ad_studio_owner_ok()` | Oui, tel quel, pour tout serveur et RLS du lot |
| Shell de l'atelier, modules "Vidéos", "Voix off", "Médiathèque", "Suivi des coûts", "Journal" en `a_venir` | src/routes/_authenticated/admin_.ad-studio.tsx (84 l.), AD_STUDIO_MODULES | Oui : activer "Vidéos" ; les autres restent désactivés tant que non livrés |
| Campagnes Ad Studio (`ad_studio_campaigns`, brief, analyse liée) | creative-director.functions.ts (listCampaigns, createCampaign) | Oui en lecture ; aucune modification de table |
| Textes validés (`ad_studio_creatives.variants`, 5 variantes) | creative-director.ts / .functions.ts | Oui comme source du script, lecture seule |
| Plafond texte 20 (`generations_used/generation_limit`, reserve/settle) | migration 0041 | NON réutilisé ni modifié — budget vidéo distinct |
| URL Analyzer (Firecrawl) | url-analyzer*.ts | Oui en lecture (rapport comme contexte) |
| Vidéothèque Academy (`user_videos`, bucket `user-videos`, `video_quota`, guard Pro+) | src/lib/videotheque*, 0028–0034 | NON : quotas et guard liés aux plans abonnés ; réutiliser seulement les *patterns* (upload TUS, URL signées 1 h, validation MIME) |
| Mesures IA abonnés (`reserve_ai_generation`, ai_usage_log) | — | NON : ne pas consommer le quota MLM |

Non vérifié : liste des connecteurs disponibles (vidéo/voix) dans cet espace, tarifs actuels des fournisseurs, modèles vidéo exposés par l'AI Gateway.

## 2. Parcours cible
1. Choisir une campagne Ad Studio existante (ou en créer une via l'existant) → plateforme, objectif, langue, durée (6/10/15/30 s), format (9:16, 1:1, 16:9).
2. Préparation créative : génération TEXTE d'un script + storyboard (scènes : n°, durée, plan visuel, texte à l'écran, narration) à partir du brief + variante choisie. Édition libre, puis bouton « Valider le storyboard » (verrouille une version).
3. Devis : coût estimé par scène et total, comparé au plafond restant de la campagne → modale « Confirmer et dépenser X ».
4. Génération par scène, suivi d'état (en_file / en_cours / pret / echec / ambigu), régénération d'une seule scène (nouveau devis + confirmation).
5. Voix off / musique optionnelles (phase 3).
6. Montage + export (phase 4), aperçu, versions, médiathèque privée, journal.

## 3. Architecture

```text
Navigateur (owner) ──server fn──> Ad Studio server (contrôle owner)
                                   │ reserve_video_spend (SQL, idempotent)
                                   ├──> Fournisseur vidéo (clé serveur / connecteur)
                                   │       └─ webhook ou polling → settle
                                   ├──> bucket privé ad-studio-media (URL signées courtes)
                                   └──> Worker FFmpeg externe (phase 4, appel signé)
```

- Adaptateurs fournisseurs : interface `VideoProvider { quote(scene), submit(scene, idemKey), status(jobId), fetch(jobId) }`, un fichier par fournisseur, modèle choisi explicitement par l'utilisateur, aucun repli automatique.
- Script/storyboard : AI Gateway (modèle texte par défaut). Coût couvert par un compteur séparé « storyboards » ou le budget vidéo — à arbitrer (Q3).
- Aucun retry payant : un échec franc → remboursement de la réservation ; un résultat ambigu (timeout) → état `ambigu`, réservation conservée, vérification manuelle via `status(jobId)` ; jamais de resoumission automatique.
- Clé d'idempotence par (scène, version, tentative confirmée) transmise au fournisseur quand il la supporte.

## 4. Migrations nécessaires (additives, à valider)
- `ad_studio_video_projects` (campagne, plateforme, objectif, langue, durée, format, statut).
- `ad_studio_storyboards` (versions immuables, validated_at).
- `ad_studio_video_scenes` (storyboard, ordre, prompt, durée, statut, provider, model, job_id, coût estimé/réel, media_path).
- `ad_studio_video_budgets` (campagne → plafond en USD/FCFA, réservé, consommé) — distinct de `generation_limit`.
- `ad_studio_spend_ledger` append-only (réservation, règlement, remboursement, idem_key unique).
- Fonctions SECURITY DEFINER `ad_studio_reserve_video_spend` / `ad_studio_settle_video_spend` gardées par `_ad_studio_owner_ok()` ; RLS owner-only ; refund appelable seulement par service_role (corrige la limite signalée au Lot 2B pour ce lot).
- Bucket privé `ad-studio-media` (owner-folder, MIME vidéo/audio/image allowlistés, taille max).

## 5. Fournisseurs (à choisir, aucun n'est branché)
- Vidéo : candidats via AI Gateway si modèles vidéo disponibles (non vérifié), sinon API officielle d'un fournisseur (ex. Runway, Luma, Kling, Google Veo) — accord explicite requis avant tout branchement.
- Voix : ElevenLabs (connecteur Lovable à vérifier) ou TTS d'un fournisseur ; musique : bibliothèque libre de droits ou génération — non vérifié.
- Montage : FFmpeg ne tourne pas dans le runtime serveur actuel (Workers : pas de binaire, limites CPU/durée). Options : (A) worker FFmpeg indépendant (Cloud Run/Fly/Render, conteneur, appel signé HMAC, lit/écrit par URL signées) ; (B) service de rendu (Shotstack, Creatomate) payant à l'usage. Recommandation : B pour le MVP montage, A si volume.

## 6. Coûts
Connus : aucun tarif vérifié à ce jour. Ordres de grandeur publics à confirmer : vidéo IA ~0,05–0,50 USD/seconde selon modèle ; voix ~0,1–0,3 USD/min ; rendu ~0,1–0,5 USD/min ; stockage et bande passante en plus. Inconnus : tarif exact du modèle choisi, coût d'échec facturé ou non, frais de l'hébergement worker. Le plafond par campagne doit être fixé par vous (Q1).

## 7. Sécurité
Contrôle owner sur chaque fonction serveur et RLS ; secrets uniquement serveur ; médias privés, URL signées ≤ 10 min ; téléchargement des sorties fournisseur côté serveur avec allowlist d'hôtes, vérification MIME/taille/durée (ffprobe côté worker) ; limites de débit (ex. N soumissions/heure) ; webhooks vérifiés par signature ; journal append-only.

## 8. Tests
Non-owner / autre admin / anon / appel direct RPC refusés ; double clic → une seule réservation (idem_key) ; dépassement plafond bloqué serveur ; échec → remboursement ; timeout → `ambigu` sans resoumission ; formats/durées hors liste rejetés ; upload MIME/taille invalides rejetés ; lecture via URL signée expirée refusée ; suppression → corbeille sans purge arbitraire ; non-régression Lots 1/2A/2B, plafond 20, vidéothèque, quotas abonnés.

## 9. Phasage
- P1 (MVP sans coût média) : tables, budget, storyboard texte éditable/validable, devis, UI désactivée côté génération.
- P2 : un fournisseur vidéo, génération par scène, régénération, suivi d'état, médiathèque privée.
- P3 : voix off + musique (optionnel).
- P4 : montage/export 9:16 / 1:1 / 16:9 via service ou worker.
- P5 : versions avancées, coûts consolidés, journal complet.

## 10. Risques
Coûts fournisseurs volatils ; résultats non conformes (promesses de revenus, marques) → revue humaine obligatoire ; droits d'image/voix ; fournisseur qui facture les échecs ; latence longue (minutes) ; dépendance à un hébergement externe pour FFmpeg.

## 11. Décisions requises avant développement
- Q1 Plafond de dépense vidéo par campagne (montant et devise).
- Q2 Fournisseur et modèle vidéo à brancher en P2.
- Q3 Le storyboard texte consomme-t-il le budget vidéo ou un compteur dédié ?
- Q4 Montage : service de rendu (B) ou worker FFmpeg (A).
- Q5 Voix off incluse au MVP ou non.
