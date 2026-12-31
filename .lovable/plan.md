# Audit et plan — nouvelle politique tarifaire MLM Boost AI

**Statut : audit et planification uniquement.** Aucun changement de code, base, paiement, réglage ou publication n'est proposé pour exécution immédiate. La grille ci-dessous est une cible commerciale, pas la tarification active.

## 1. Sources et limites de l'audit

Lecture seule le 31 décembre 2026 : fichiers de plans, paiements, quotas, routes Accueil/Abonnement/Admin, webhook SasPay et migrations 0006–0011 ; types, policies, fonctions et agrégats anonymisés en base. Les coûts sont des **crédits demandés** du 2 au 31 décembre (jour courant partiel), pas des encaissements ni des factures.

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

Valeurs confirmées par le code et les fonctions SQL. `reserve_ai_generation` applique les quotas IA avec bonus de parrainage distincts ; les colonnes `subscriptions.limite_*` ne remplacent pas les contrôles SQL par plan. Aucun quota futur n'est supposé mesuré ou appliqué.

Renouvellement mensuel (`nextRenewalDate`), trois jours de grâce ; ni période trimestrielle/annuelle, ni version de prix, ni catalogue séparé des droits. Les enums SQL `plan_type` et `paid_plan` ne contiennent que les plans actuels.

## 3. Comparaison avec la grille validée

| Nouvelle offre | Cible mensuelle | Situation actuelle | Écart / décision |
|---|---:|---|---|
| FREE | 0 FCFA | Gratuit 0 | prix identique ; droits à conserver |
| STARTER | 2 500 FCFA | inexistant | nouvelle offre ; droits non définis |
| PRO | 6 000 FCFA | Pro 5 000 | +1 000 FCFA (+20 %) si même plan ; correspondance à confirmer |
| BUSINESS | 15 000 FCFA | Business 25 000 | −10 000 FCFA (−40 %) si même plan ; ne pas confondre avec Expert 12 000 |
| ENTERPRISE | sur devis | inexistant | parcours commercial manuel, pas de prix ni checkout automatique |

**Expert n'a pas de correspondant direct.** Le retirer des nouvelles ventes, le conserver comme offre historique ou le mapper à une nouvelle offre exige une décision explicite.

Remises envisagées, hors taxes/frais : STARTER trimestre 7 125 FCFA, année 25 500 ; PRO 17 100 / 61 200 ; BUSINESS 42 750 / 153 000. Formule : mensuel × mois × (1 − remise). FREE reste à 0, ENTERPRISE sur devis. Cumul, proration et date d'effet restent à décider.

## 4. Surface d'impact à préserver

- **Prix/droits :** `plans.ts`, `landing-content.ts` et leurs tests, `use-plan.ts`, `plan-gate.tsx`, `academy-video-rules.ts`.
- **Écrans :** `routes/index.tsx`, `_authenticated/abonnement.tsx`, `_authenticated/admin.tsx`, notifications.
- **Paiements :** `payments.functions.ts`, `saspay.server.ts`, `subscription.server.ts`, `payment-settings.functions.ts`, `api/public/saspay-webhook.ts`, `subscriptions`, `payment_requests`, `app_settings`, `payment-proofs`.
- **Quotas :** `effective_plan`, `feature_plan`, `reserve_ai_generation`, `enforce_prospect_limit`, `video_quota`, statuts, campagnes et parrainage. Le plafond Ad Studio de 20 textes/campagne, Academy, vidéothèque et budget vidéo restent indépendants.

Points de migration : `payment_requests.montant/devise` peuvent servir de snapshot, mais `syncSaspayRequest` compare au **prix courant** et la réutilisation de session ignore la version de prix : une ancienne session peut être bloquée après changement. La policy d'insertion manuelle ne vérifie pas seule la cohérence montant/plan. Aucune unicité sur `subscriptions.user_id` n'a été trouvée ; vérifier les doublons avant migration.

## 5. Rentabilité : mesures disponibles et données manquantes

Fenêtre enregistrée : 28,196892649 crédits demandés, dont 27,137 de développement. Fonctionnement : 1,059892649 (base 0,432773332 ; fonctions 0,413324 ; IA 0,176360 ; réseau 0,023237060 ; stockage 0,006198257 ; connecteurs 0,008000). Ce ne sont ni des déductions confirmées ni de la trésorerie.

Base : 8 profils, 2 abonnements (Business jusqu'au 17 janvier 2027 ; Pro avec échéance passée mais statut `actif`). Demandes manuelles validées : 10 000 FCFA (2 Pro) ; aucune SasPay validée dans les agrégats. Le « revenu mensuel estimé » Admin additionne les prix des lignes `actif` : ce n'est ni un encaissement ni une marge.

`ai_usage_log` contient 36 générations au total, 2 sur 30 jours ; `credits_estimes` est une estimation applicative, pas un coût fournisseur. Le coût réel par action texte n'est pas ventilé. Aucun coût image/vidéo réel n'est établi et aucun fournisseur vidéo n'est actif.

Avant de fixer une marge, collecter par plan/pays/période : paiements réconciliés, renouvellements/résiliations, remboursements, frais de paiement, commissions, taxes, change, tokens et coût réel par action texte, coût image/vidéo, stockage, trafic, calcul, support et coûts fixes. Revenu net = prix hors taxes − frais − commissions − remboursements ; marge nette = (revenu net − coûts variables − quote-part de coûts fixes) / revenu net. La cible reste indéterminée.

## 6. Architecture cible et migration rétrocompatible

**Séparer l'offre commerciale du plan de droits.** Conserver `subscriptions.plan` et les règles actuelles ; ajouter un `offer_code` (`free`, `starter`, `pro`, `business`, `enterprise`) sans renommer les clés techniques. Ne pas étendre les enums tant que les droits de Starter/Enterprise ne sont pas décidés.

Après autorisation, colonnes additives/nullables : `subscriptions` → `offer_code`, `billing_period`, `price_version`, `price_amount`, `price_currency` ; `payment_requests` → `offer_code`, `billing_period`, `price_version`. `montant/devise` restent le snapshot attendu. Anciennes lignes `legacy`, sans recalcul ni changement de contrat ; Enterprise uniquement sur devis.

Le serveur calculera prix/période/remise, rejettera les montants clients non conformes et vérifiera SasPay contre le snapshot, pas le prix courant. Renouvellement 1/3/12 mois sans modifier les anciennes échéances ; paiements en attente inchangés. Tester le parrainage sans changer ses règles.

## 7. Multi-pays, devises et paiements africains

Préciser « FCFA » : XAF et XOF sont distincts. SasPay est actuellement fixé à XAF/Cameroun ; le manuel accepte FCFA/USD avec équivalents USD fixes et sans source de change. La couverture carte/Mobile Money hors Cameroun n'est pas vérifiée.

Établir une matrice pays/devise/prestataire/moyen/frais/taxes, validée par le prestataire et un conseil local. Ne rien annoncer dans un pays non confirmé. Conserver le manuel Cameroun ; traiter XOF, autres pays et conversion séparément. Enterprise reste sur devis/contrat.

## 8. Étapes de développement conditionnées à des validations humaines

1. **Cadrage :** valider mapping, sort d'Expert, droits/quotas, remises, taxes, devises, date d'effet et anciens contrats.
2. **Finances :** réconcilier paiements et coûts, construire les scénarios de marge ; aucun changement applicatif.
3. **Socle désactivé :** bibliothèque pure prix/périodes/remises et tests, sans activation ni appel payant.
4. **Schéma additif :** snapshots/périodes, RLS et tests transactionnels ; validation humaine avant application sur l'instance Cloud partagée.
5. **Paiements :** manuel puis SasPay, snapshots, idempotence, anciennes sessions et renouvellement 1/3/12 mois ; simulations seulement.
6. **Interfaces :** Accueil, Abonnement, Admin ; Enterprise sur devis, taxes/disponibilité claires, aucun faux bouton.
7. **Migration :** nouvelles offres pour nouveaux clients ; anciens inchangés sans consentement explicite.
8. **Pays :** activation pays/devise par pays/devise après vérification.
9. **Production :** revue humaine, activation contrôlée, retour arrière par désactivation des nouvelles offres ; publication séparée et autorisée.

## 9. Tests, risques et critères d'acceptation

Tests : calculs et arrondis, Enterprise sans prix, mapping legacy ; SQL en transaction annulée (RLS, doublons, périodes) ; intégration simulée (double clic, webhook répété, ancienne session, échec/timeout, paiement en attente) ; navigateur mobile/desktop. Non-régression : plans, parrainage, quotas IA, statuts, campagnes, Academy, vidéothèque et plafond Ad Studio 20.

Acceptation : aucun abonné existant ne change de prix, plan, droits ou échéance ; aucun ancien paiement n'est invalidé ; le serveur fixe les montants ; coûts/marges non sourcés non présentés comme réels ; aucun pays/moyen non confirmé annoncé ; aucune publication sans validation.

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
