# Roadmap
- [x] Correction sécurité (règles de stockage inutilisées)
- [x] Gestionnaire d'objections
- [x] Trames vocales guidées WhatsApp
- [x] Coach du jour V1 (missions, bilan, sans IA)
- [x] Coach V2 — priorisation, réglages, conseil IA au clic, objections
- [x] Coach V3 — séries, bilan de semaine, objectifs proposés
- [x] Templates par entreprise (Longrich) — accès dès le plan Pro
- [x] Simulateur de conversations — prospect virtuel IA, bilan structuré (quota IA partagé, sans stockage)
- [x] Planificateur de statuts V1 — calendrier hebdo, brouillons/prévu/publié, génération Post à la demande, rappel du jour (bibliothèque de scripts reportée)
- [x] Suivi des campagnes V1 — campagnes, statuts liés, attribution manuelle des prospects, indicateurs réels et recommandations (Gratuit : 1 campagne active)
- [x] Plan d'action 30 jours V1 — 4 semaines, suivi du jour, bilan et adaptation proposée, lié au Coach et au Centre de commande (plans payants)
- [x] Centre de commande — brief du jour + « Que voulez-vous faire ? » (routeur local, sans IA)
- [x] Conversion étape 1 — calculs purs + tests (sans interface)
- [x] Conversion étape 2 — carte Statistiques
- [x] Académie & Duplication phase 1 — progression en base, invitations d'équipe, vue leader agrégée
- [x] Phase 2 — parcours 7 jours + kits statiques payants, progression persistante et vérifications
- [x] Académie vidéo phase B — coach IA contextuel par leçon (quota partagé)
- [x] Académie vidéo — suivi de progression des leçons (reprise, % par cours et global)
- [x] Vidéothèque MLM V1 — import reprenable (Pro+), formations/modules/leçons, partage durable en équipe, lecture privée, modération
- [x] Vidéothèque — refonte visuelle : pastilles, jauge, partage, accès durable ; éditeur en parcours (modules repliables, barre Publier) ; envoi détaillé (Galerie/Fichiers, glisser-déposer, vitesse, temps restant) ; sommaire du lecteur ; mise en page ordinateur
- [ ] Vidéothèque — nombre d'invitations sur l'onglet « Formations reçues » (non demandé dans cette passe)
- [x] Vidéothèque P0 : taille exacte à la finalisation, reprise TUS liée à la vidéo, jeton rafraîchi avant chaque envoi
- [ ] Vidéothèque P1-4 historique des échecs — reporté (décision utilisateur)
- [ ] Vidéothèque P2-5 trafic — reporté ; décision : alerte uniquement, aucun ralentissement ni blocage
- [x] Partage vidéo : P1-B retrait 7 j depuis acceptation, P1-A version incomplète, P1-C repartage sans plan, P2 droits/écrans/modération par leçon/tests (+ correctif : le retrait d'une vidéo par un admin était bloqué)
- [x] Refonte de la page d'accueil (plan final du 15 nov.) : nouveau titre, 4 piliers avec forfaits, coach, duplication, transparence, comparaison des forfaits, FAQ
- [ ] Page d'accueil — vraies captures d'écran : attend un compte de démonstration avec contacts fictifs

## Duplication Hub P0
- [x] Lien public en base, règles, fonctions serveur
- [x] Page publique /d/… (leçon offerte, sommaire verrouillé, bouton selon les droits, retour après connexion)
- [x] Panneau « Lien public » dans l'éditeur de formation
- [ ] Test réel à 3 comptes (formateur Business, membre, visiteur) sur Android et ordinateur

## Performance & Team Intelligence Center
- [x] Audit en lecture seule (rapport approuvé)
- [x] Phase 0 : données de test nettoyées, panneau Lien public corrigé, historique prospects protégé
- [ ] Phase 0 : source des ventes validées — attend la décision du propriétaire
- [ ] Phase 1 : tableau d'équipe en lecture seule (un niveau) — attend les décisions ventes / membre actif / vue du leader
- [ ] Phases 2 à 5 : hiérarchie et délégation, objectifs et missions, alertes et rapports, IA et classements

## Admin Ad Studio
- [x] Reprise limitée : sécuriser le chargement des facteurs MFA et tester le parcours sans appel payant
- [x] Mise à jour documentaire du 29 novembre : décisions de sécurité/coûts/conservation et points ouverts ; développement suspendu
- [x] Lot 1 : page admin principale protégée (UUID serveur), états vides, modules « À venir »
- [ ] Lot 2A : URL Analyzer (analyse publique sécurisée, rapport, historique)
- [ ] Lot 2 : finaliser URL Analyzer et AI Creative Director sans reconstruire le Lot 1 ; vérifier MFA, persistance et sécurité
- [x] Lot 2 : connexion Firecrawl autorisée et établie, à réutiliser
- [ ] Lot 2 : valider sécurité Firecrawl et coût, puis obtenir confirmation avant toute analyse facturée
- [x] Exception MFA du compte principal (UUID + email vérifié, serveur et règles d'accès)
- [ ] Lot 2A : transport anti-DNS-rebinding impossible dans l'hébergement actuel — choisir une architecture (proxy sortant dédié ou Firecrawl après garanties écrites)
- [ ] Lot 2 : budget/réservation IA et conservation à valider avant activation

## Lot 3 — Générateur vidéo publicitaire
- [x] P1 : projets vidéo, storyboard versionné/validé, plafond vidéo « à configurer », estimation indisponible
- [ ] P2+ : fournisseur vidéo, devis, génération — attend validation du fournisseur et du montant du plafond

- [ ] P2 vidéo — en attente : choix d’un fournisseur vidéo (aucun à évaluer ni activer pour l’instant), montant et devise du plafond vidéo (aucune valeur par défaut), stockage privé des vidéos (aucun à créer pour l’instant)
- Règles P2 validées : ZÉRO relance automatique, sans exception (même si le fournisseur affirme l’erreur non facturée) ; toute nouvelle tentative exige une confirmation explicite de l’administrateur ; délai dépassé ou facturation incertaine → statut « inconnu », aucune relance auto ; aucun appel API ni génération réelle ; aucun webhook public, suivi par polling uniquement


## Politique tarifaire commerciale
- [x] Socle code : offres commerciales séparées des plans de droits, prix/quotas cibles et remises proposées testés
- [x] Règles pures de quota IA : succès seulement, cycle mensuel UTC, idempotence et blocage sans dépassement
- [x] SasPay : revérification d'une session contre son montant/devise enregistrés, sans utiliser le prix courant
- [ ] Migration additive et activation : snapshots d'offre/période/prix, quotas persistants et journal complet — attend une autorisation distincte, aucune modification de production
- [ ] STARTER : mapping des droits techniques et parcours de paiement à valider avant activation ; ENTERPRISE reste sur devis avec quota configurable
- [ ] Remises trimestrielles/annuelles : propositions calculées, non actives
