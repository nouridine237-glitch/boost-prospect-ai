# Audit et plan — nouvelle politique tarifaire MLM Boost AI

**Statut : audit et planification uniquement.** Aucun changement de code, base, paiement, réglage ou publication n'est proposé pour exécution immédiate. La grille ci-dessous est une cible commerciale, pas la tarification active.

## 1. Sources et limites de l'audit

Vérifications effectuées en lecture seule le 31 décembre 2026 : `src/lib/plans.ts`, `landing-content.ts`, `payments.functions.ts`, `saspay.server.ts`, `subscription.server.ts`, `admin.functions.ts`, `ai.functions.ts`, `ai-usage.functions.ts`, `content-planner.ts`, `campaigns.ts`, `videotheque.ts`, les routes Accueil/Abonnement/Admin, le webhook SasPay et les migrations 0006–0011. La base a été interrogée pour les types, colonnes, policies, fonctions et des agrégats sans données personnelles. Les coûts sont des **crédits demandés** enregistrés du 2 au 31 décembre (jour courant partiel), pas des encaissements ni des factures.

Non vérifiable ici : frais et couverture réels de SasPay par pays, encaissements Mobile Money/bancaires, taxes, taux de change, coût fournisseur par action IA, coût image/vidéo, temps de support, commissions commerciales, remboursements et marge nette.

## 2. Cartographie de l'existant

| Règle | Gratuit | Pro | Expert | Business |
|---|---:|---:|---:|---:|
| Prix mensuel actuel | 0 FCFA | 5 000 FCFA | 12 000 FCFA | 25 000 FCFA |
| Équivalent affiché | 0 USD | 8 USD | 20 USD | 41 USD |
| Prospects | 10 | illimités | illimités | illimités |
| Générations IA/mois | 5 | 100 | 500 | 500 |
| Académie | niveaux 1–2 | 6 niveaux | 6 niveaux | 6 niveaux |
| CSV / modèles entreprise / duplication / plan 30 j | non | oui | oui | oui |
| Statistiques avancées | non | non | oui | oui |
| Formation/partage d'équipe | non | non | non | oui |
| Vidéothèque | 0 | 2 Go, 200 Mo/fichier, 10/j | 5 Go, 300 Mo, 20/j | 15 Go, 500 Mo, 40/j |
| Statuts planifiés/semaine | 7 | 60 | 60 | 60 |
| Campagnes actives | 1 | sans limite | sans limite | sans limite |

Ces valeurs sont confirmées par le code et les fonctions SQL. Les quotas IA sont réservés par `reserve_ai_generation`, avec bonus de parrainage distincts ; les limites `subscriptions.limite_*` sont synchronisées mais les contrôles SQL utilisent aussi le plan et des `CASE`. Il ne faut donc pas supposer qu'une future grille de quotas est déjà mesurée ou appliquée.

Le renouvellement est mensuel (`nextRenewalDate` ajoute un mois), avec trois jours de grâce. Il n'existe ni période trimestrielle/annuelle, ni version de prix, ni catalogue commercial séparé des droits. Les types SQL `plan_type` et `paid_plan` ne contiennent que les plans actuels.

## 3. Comparaison avec la grille validée

| Nouvelle offre | Cible mensuelle | Situation actuelle | Écart / décision |
|---|---:|---|---|
| FREE | 0 FCFA | Gratuit 0 | prix identique ; droits à conserver |
| STARTER | 2 500 FCFA | inexistant | nouvelle offre ; droits non définis |
| PRO | 6 000 FCFA | Pro 5 000 | +1 000 FCFA (+20 %) si même plan ; correspondance à confirmer |
| BUSINESS | 15 000 FCFA | Business 25 000 | −10 000 FCFA (−40 %) si même plan ; ne pas confondre avec Expert 12 000 |
| ENTERPRISE | sur devis | inexistant | parcours commercial manuel, pas de prix ni checkout automatique |

**Expert n'a pas de correspondant direct.** Le supprimer des nouvelles ventes, le conserver comme offre historique ou le faire correspondre à une nouvelle offre sont trois décisions différentes ; aucune ne doit être implicite.

Remises envisagées, hors taxes/frais et sans arrondi nécessaire en FCFA : STARTER trimestre 7 125 FCFA, année 25 500 FCFA ; PRO trimestre 17 100 FCFA, année 61 200 FCFA ; BUSINESS trimestre 42 750 FCFA, année 153 000 FCFA. Formule : prix mensuel × nombre de mois × (1 − remise). FREE reste à 0 ; ENTERPRISE reste sur devis. Cumul, proration et date d'effet restent à décider.

## 4. Surface d'impact à préserver

- **Prix et droits :** `src/lib/plans.ts`, `landing-content.ts`, `plans.test.ts`, `landing-content.test.ts`, `hooks/use-plan.ts`, `components/plan-gate.tsx`, `academy-video-rules.ts`.
- **Écrans :** `src/routes/index.tsx`, `_authenticated/abonnement.tsx`, `_authenticated/admin.tsx`, notifications de paiement.
- **Paiements :** `payments.functions.ts`, `saspay.server.ts`, `subscription.server.ts`, `payment-settings.functions.ts`, `routes/api/public/saspay-webhook.ts`, tables `subscriptions`, `payment_requests`, `app_settings`, bucket `payment-proofs`.
- **Quotas et fonctions liées :** `effective_plan`, `feature_plan`, `reserve_ai_generation`, `enforce_prospect_limit`, `video_quota`, limites de statuts/campagnes, parrainage (`pro_trial`, bonus IA, extensions).
- **À ne pas mélanger :** le plafond Ad Studio de 20 générations textuelles par campagne, les quotas Academy/vidéothèque et le futur budget vidéo restent indépendants.

Constats de migration : `payment_requests.montant/devise` peuvent servir de snapshot, mais `syncSaspayRequest` compare actuellement le paiement au **prix courant** ; un changement de prix peut donc bloquer une ancienne session. La réutilisation d'une session SasPay ne distingue pas non plus une version de prix. La policy d'insertion manuelle ne vérifie pas à elle seule la cohérence montant/plan. Enfin, aucune contrainte d'unicité sur `subscriptions.user_id` n'a été trouvée : l'hypothèse « un abonnement par utilisateur » doit être vérifiée avant toute migration.

## 5. Rentabilité : mesures disponibles et données manquantes

Sur la fenêtre enregistrée : 28,196892649 crédits demandés au total, dont 27,137 de développement. Le fonctionnement représente 1,059892649 crédits demandés : base 0,432773332, fonctions 0,413324, IA Gateway 0,176360, réseau 0,023237060, stockage 0,006198257, connecteurs 0,008000. Ces montants ne sont ni des déductions confirmées ni de la trésorerie.

La base contient 8 profils et 2 lignes d'abonnement : une Business active jusqu'au 17 janvier 2027 et une Pro dont la date de renouvellement est passée malgré le statut `actif`. Les demandes manuelles validées totalisent 10 000 FCFA (2 Pro) ; aucune demande SasPay validée n'apparaît dans les agrégats. Le « revenu mensuel estimé » Admin additionne les prix des lignes `actif` et ne doit pas être utilisé comme revenu encaissé ni comme marge.

L'usage IA interne contient 36 générations au total et 2 sur les 30 derniers jours ; `credits_estimes` est une estimation applicative, pas un coût fournisseur. Le coût réel par type d'action texte n'est pas ventilé avec les données retournées. Aucun coût image/vidéo réel n'est établi ; aucun fournisseur vidéo n'est actif.

Avant toute fixation de marge, collecter par plan/pays/période : utilisateurs payants réellement réconciliés, renouvellements et résiliations, remboursements, frais SasPay/Mobile Money/carte, commissions, taxes, taux de change, tokens et coût réel par action texte, coût image/vidéo par seconde/scène, stockage Go-mois, trafic, calcul, support et coûts fixes. Formules : revenu net = prix hors taxes − frais − commissions − remboursements ; marge de contribution = revenu net − coûts variables ; marge nette = (revenu net − coûts variables − quote-part de coûts fixes) / revenu net. La cible de marge reste à déterminer après cet audit.

## 6. Architecture cible et migration rétrocompatible

**Principe recommandé : séparer l'offre commerciale du plan de droits.** Conserver `subscriptions.plan` et les règles actuelles pour les comptes existants ; introduire un `offer_code` commercial (`free`, `starter`, `pro`, `business`, `enterprise`) sans renommer les clés techniques. Ne pas ajouter de valeurs aux enums tant que les droits de Starter/Enterprise ne sont pas décidés.

Lors d'une phase autorisée, prévoir des colonnes additives et nullables : sur `subscriptions`, `offer_code`, `billing_period`, `price_version`, `price_amount`, `price_currency` ; sur `payment_requests`, `offer_code`, `billing_period`, `price_version`. `montant/devise` restent le montant et la devise attendus du paiement. Les anciennes lignes restent `legacy`, sans prix recalculé ni changement de contrat. Enterprise n'a pas de prix par défaut et passe par un devis validé.

Le serveur devra calculer prix, période et remise, rejeter tout montant client non conforme, et vérifier SasPay contre le snapshot de la demande plutôt que contre le prix courant. Le renouvellement devra ajouter 1, 3 ou 12 mois selon la période, sans modifier les anciennes échéances. Les paiements en attente conservent leur plan, montant, devise et version. Le parrainage et les bonus devront être testés contre les nouvelles périodes sans changer leurs règles.

## 7. Multi-pays, devises et paiements africains

La cible « FCFA » doit être précisée : XAF et XOF sont des devises distinctes. Le paiement en ligne actuel est fixé à XAF et au pays Cameroun ; le manuel accepte FCFA/USD, avec des équivalents USD fixes et sans taux de change documenté. La couverture réelle des cartes et Mobile Money hors Cameroun n'est pas vérifiée.

Commencer par une matrice pays/devise/prestataire/moyen/frais/taxes, validée par les documents du prestataire et un conseil local. Ne pas annoncer un moyen de paiement dans un pays non confirmé. Conserver le manuel Cameroun comme chemin existant ; traiter l'extension XOF, d'autres pays, les devises et la conversion comme une phase séparée. Enterprise peut rester manuel sur devis, avec contrat et facture validés.

## 8. Étapes de développement conditionnées à des validations humaines

1. **Cadrage bloquant :** valider correspondances, sort d'Expert, droits/quotas de chaque nouvelle offre, remises, taxes, devises, date d'effet et traitement des anciens contrats.
2. **Modèle financier :** obtenir les données manquantes, réconcilier les paiements et produire des scénarios par plan ; aucune modification applicative.
3. **Socle tarifaire désactivé :** bibliothèque pure de prix/périodes/remises et tests ; aucune activation ni appel payant.
4. **Schéma additif :** snapshots et périodes, RLS et tests transactionnels ; validation humaine avant application, compte tenu de l'instance Cloud partagée preview/publication.
5. **Paiements :** manuel puis SasPay avec snapshots, idempotence, anciennes sessions et renouvellement 1/3/12 mois ; tests simulés uniquement sans autorisation de paiement réel.
6. **Interfaces :** Accueil, Abonnement, Admin et messages ; Enterprise « sur devis », disponibilité et taxes clairement affichées, sans faux bouton.
7. **Migration commerciale :** nouvelles offres pour nouveaux clients seulement ; anciens abonnés inchangés sauf consentement explicite ; aucun changement automatique de contrat.
8. **Extension pays :** activer pays/devises un par un après vérification des prestataires, frais, taxes et support.
9. **Mise en production :** revue humaine, sauvegarde des règles, activation contrôlée, surveillance et possibilité de désactiver les nouvelles offres sans toucher aux anciennes. Publication séparée et expressément autorisée.

## 9. Tests, risques et critères d'acceptation

Tests unitaires : calcul mensuel/trimestriel/annuel, arrondis, Enterprise sans prix, mapping legacy, quotas inchangés. Tests SQL en transaction annulée : RLS, accès admin/propriétaire, absence de doublon, périodes et transitions. Tests d'intégration simulés : double clic, webhook répété, ancienne session après changement de prix, échec/timeout, paiement en attente, remboursement éventuel. Tests navigateur mobile/desktop : Accueil, Abonnement, Admin, devis Enterprise. Non-régression : plans actuels, parrainage, quotas IA, statuts, campagnes, Academy, vidéothèque et plafond Ad Studio 20.

Critères : aucun abonné existant ne change de prix, plan, droits ou échéance ; aucun paiement ancien n'est invalidé par la nouvelle grille ; le serveur fixe les montants ; les coûts et marges ne sont jamais présentés comme réels sans source ; aucun pays ou moyen de paiement non confirmé n'est annoncé ; aucune publication n'a lieu sans validation.

Risques principaux : correspondance Pro/Business/Expert mal choisie, anciennes sessions SasPay bloquées, remise appliquée aux anciens contrats, confusion XAF/XOF, revenu Admin confondu avec encaissements, coûts IA sous-estimés, doublons d'abonnements et divergence entre prix affichés et règles SQL.

## 10. Décisions nécessaires avant le premier changement

1. Mapping exact des offres vers les droits, et sort d'Expert.
2. Quotas et fonctionnalités de STARTER, PRO, BUSINESS et ENTERPRISE.
3. Remises : date d'effet, cumul, proration, renouvellement et traitement fiscal.
4. XAF/XOF, pays couverts, avenir de l'USD et source de conversion.
5. Prestataires et moyens de paiement par pays, avec frais et commissions.
6. Règle de conservation des anciens tarifs et consentement pour toute migration.
7. Parcours devis/contrat Enterprise.
8. Cible de marge et méthode d'allocation des coûts fixes après collecte des données.

Tant que ces points ne sont pas validés, aucune modification de tarification, quota, paiement ou base ne doit être exécutée.
