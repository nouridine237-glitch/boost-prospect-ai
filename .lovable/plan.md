# MLM Boost AI — Admin Ad Studio
## Mise à jour documentaire des décisions — 29 novembre 2026

**Intervention actuelle : documentation uniquement.** Le développement est suspendu. Aucun fichier applicatif, table, politique RLS ou migration n'est modifié dans cette intervention. Aucun appel d'analyse/génération facturé, test d'écriture, déploiement ou publication.

Ce document complète le plan approuvé archivé dans `.lovable/plan/mlm-boost-ai-admin-ad-studio-lot-2-2026-11-26.md`. Les décisions du propriétaire ci-dessous prévalent sur toute proposition antérieure. Continuer l'existant, ne pas reconstruire.

## 1. Questions ouvertes avant toute nouvelle intervention

| Question | Décisions désormais suffisantes | Validation ou preuve encore nécessaire |
|---|---|---|
| Connexion Firecrawl | Autorisée, existante, à réutiliser ; aucune reconnexion sans panne constatée | Vérification des garanties du transport avant son activation |
| Lecture publique sûre | Sans authentification ni cookies/secrets du visiteur ; blocage avant validation SSRF/DNS/redirections | Garanties documentées et tests couvrant destinations réellement contactées, adresses internes, redirections et rebinding |
| Analyse facturée | Estimation préalable et confirmation explicite du propriétaire obligatoires | Coût de l'opération/options réellement sélectionnées, puis accord pour cette opération |
| MFA | Obligatoire ; aucun contournement, opérations sensibles bloquées sans MFA vérifiée | Activation par le propriétaire et vérification de la session courante côté serveur |
| Accès | Administrateur principal exclusivement ; ne pas changer les règles admin générales | Tests réels principal avec MFA/autres utilisateurs et vérification RLS |
| Budget IA | Aucun plafond inventé ; générations payantes désactivées | Plafond maximal par campagne et règles de réservation/coûts à valider explicitement |
| Estimation IA | Afficher avant toute génération consommatrice de crédits/argent | Méthode vérifiable d'estimation, traitement de l'écart réel et blocage à épuisement |
| D4 relances | Automatique seulement si garantie explicite de non-double-facturation ; sinon manuelle confirmée | Garantie fournisseur et preuve testable ; une clé locale d'idempotence ne suffit pas |
| Conservation/corbeille | Préserver analyses/versions ; aucune durée ni purge arbitraire ; suppression définitive confirmée | Durée/politique applicable, procédure de suppression et éventuelles obligations légales |
| Activation du Lot 2 | Développement progressif futur, sans publication ni fournisseur supplémentaire non approuvé | Autorisation d'une prochaine tranche ; cette intervention n'autorise aucun développement |

**Aucune décision financière ou juridique n'est prise à la place du propriétaire.** Aucun nouveau plafond n'a été fourni : la question reste ouverte, ce n'est pas une autorisation de dépenser.

## 2. État réel observé

### Lot 1 — conservé
- La route `/admin/ad-studio`, le shell et les sept rubriques sont présents : Campagnes, Visuels, Vidéos, Voix off, Médiathèque, Suivi des coûts, Journal.
- Les rubriques futures restent désactivées et indiquées « À venir ».
- Le contrôle serveur du compte principal est prolongé par la vérification du rôle admin existant et de l'assurance MFA pour les opérations sensibles. Ce renforcement a été développé **avant** la demande documentaire actuelle.
- La navigation et l'accès restent réservés au propriétaire principal ; aucun accès aux abonnés n'est activé.
- La non-régression visuelle complète, les autres comptes administrateurs et le parcours mobile authentifié n'ont pas été vérifiés de bout en bout dans cette intervention.

### Lot 2A — partiel, analyse réelle désactivée
- Interface URL Analyzer, historique avec recherche/filtre, affichage de rapport source, notes stratégiques admin, autosauvegarde, liste des versions et aperçu/restauration sont présents dans le code.
- Les fonctions serveur de lecture/édition vérifient l'accès ; les rapports stockés sont validés avant affichage. Le rapport original reste distinct des notes admin.
- `runUrlAnalysis` refuse actuellement de lancer une nouvelle analyse : aucun appel web facturé n'est effectué par ce chemin. L'interface indique la suspension.
- Firecrawl est bien lié au projet, connexion gérée par Lovable ; aucune nouvelle connexion n'a été créée dans cette intervention.
- L'ancienne lecture HTTP directe existe encore dans un module serveur, mais n'est plus appelée par le lancement du studio examiné. Son contrôle DNS préalable ne prouve pas la sécurité de la connexion réelle : **ne pas la réactiver ni l'utiliser comme solution de repli**.
- Les garanties Firecrawl concernant SSRF/DNS/redirections/rebinding ne sont pas déclarées validées. La simple connexion du service n'en apporte pas la preuve.
- Preuve et disponibilité restent distinctes : « Confirmée par une source » confirme une déclaration publique, pas le fonctionnement réel ; « À vérifier », « À venir » explicite et « Introuvable ». Une annonce « en développement » ne doit pas être présentée comme opérationnelle ni fusionnée éditorialement avec une date future.
- Les états existants sont `en_cours`, `termine`, `echec`. L'attente/annulation, la preuve d'une tâche encore active et l'orchestration distante complète restent à réaliser. Une ligne historique « en cours » n'est pas une preuve qu'une tâche tourne encore.
- Les résultats/listes sont limités actuellement à 50 analyses et 100 versions par lecture. Pagination/recherche exhaustive restent à examiner dans une future tranche.
- Le parcours réel sauvegarde/rechargement/restauration avec session principale MFA n'a pas été testé de bout en bout. Ne pas déclarer le Lot 2A terminé.

### Lot 2B — interface préparée seulement
- Onglet AI Creative Director et état « génération indisponible » présents.
- Aucun moteur de génération textuelle Ad Studio n'est branché sur cet onglet ; pas de cinq variantes réelles, sauvegarde de concepts, storyboard généré ou contrôle de budget opérationnel.
- Les capacités futures de concepts, angles, accroches, messages, scripts, storyboards textuels, scènes, CTA et variantes restent au plan.
- Générations payantes désactivées tant que plafond et réservation ne sont pas validés. Aucun résultat simulé.
- Aucun moteur vidéo/audio, voix off, montage ou export média dans ce périmètre.

## 3. Vérifications de cette intervention, sans écriture métier
- Code actuel de la route et des fonctions Ad Studio consulté.
- Liste des connexions : Firecrawl présent, accessible et lié au projet.
- Lecture Cloud : **0 facteur MFA vérifié** pour l'administrateur principal au moment de cette vérification. Aucune session courante `aal2` du propriétaire n'a été exercée. L'activation doit se faire par le parcours prévu ; aucun contournement autorisé.
- Lecture Cloud : colonnes de notes et table des versions d'analyse présentes. La migration `0039_ad_studio_mfa_analysis_notes.sql` avait déjà été appliquée pendant le développement précédent ; **aucune migration nouvelle dans cette intervention**.
- Les 13 tests ciblés exécutés avant cette demande documentaire avaient réussi ; ils ne constituent pas un test réel MFA/RLS ni une validation du fournisseur. Aucun test n'est relancé ici.
- Les 164 tests historiques du Lot 1 ne sont pas présentés comme exécutés aujourd'hui.
- Solde workspace consulté : **4,52 crédits restants** lors de la vérification. Ce solde n'est ni un budget de campagne approuvé ni une estimation du coût futur. Aucun coût exact de cette mise à jour n'est promis. En cas de refus pour solde/limite insuffisants, arrêter et indiquer le refus constaté, sans contourner.

## 4. Règles consolidées pour les prochaines tranches

### Firecrawl et sécurité web
1. Réutiliser la connexion actuelle et son transport configuré ; clés serveur uniquement, aucune exposition publique.
2. Analyser uniquement des pages publiques sans authentification. Refuser les URL/destinations internes, IP privées, loopback, link-local, métadonnées, schémas non autorisés et ports non standards.
3. Vérifier DNS et chaque redirection ainsi que la destination réellement contactée. Traiter toutes les adresses résolues et les risques de rebinding ; aucune confiance dans un contrôle préalable isolé.
4. Documenter les garanties fournisseur et les limites de taille/temps/pages/profondeur, puis tester. En l'absence de preuve suffisante, rester bloqué.
5. Le contenu collecté est non fiable, jamais une instruction pour le système ; ne pas exécuter des scripts ni transmettre les secrets du projet.
6. Afficher l'estimation réelle de l'opération envisagée, puis obtenir confirmation du propriétaire avant tout appel susceptible d'être facturé, y compris un essai technique.

### MFA et permissions
1. Conserver le compte principal exclusivement et le rôle admin existant ; pas de rôle parallèle ni changement des accès admin généraux.
2. Le parcours d'activation peut s'afficher sans `aal2`, mais n'accorde aucun accès aux résultats ou opérations sensibles.
3. Contrôler la session vérifiée côté serveur à chaque opération sensible et maintenir les règles RLS cohérentes. Un facteur configuré seul ne remplace pas une session vérifiée.
4. Activation/vérification réelle à réaliser par le propriétaire. Refus si MFA absente, non vérifiée, session insuffisante ou rôle retiré.

### Budget, coûts et D4
1. Aucun changement des prix, quotas ou paiements existants. Aucune dépense autorisée implicitement par ce plan.
2. Avant activation : validation explicite du plafond par campagne, mécanisme de réservation, estimation, suivi de consommation, gestion des écarts et blocage.
3. Une réservation locale empêche certains doublons applicatifs, mais ne prouve pas l'absence de facturation distante en double.
4. Relance automatique seulement avec garantie explicite fournisseur vérifiable ; sinon relance manuelle avec estimation et confirmation. Jamais de relance automatique après timeout ambigu.
5. Conserver les informations minimales d'opération : identifiant, cible, état, dates, identifiant fournisseur si connu et résultat/coût connu ou incertain. Ne pas inventer une dépense ou un remboursement.
6. Afficher les erreurs et états réels ; ne pas annoncer réussite avant sauvegarde confirmée. Pas de fournisseur alternatif branché sans accord.

### Conservation et suppression
1. Préserver les analyses, rapports sources et versions existants.
2. Aucune durée choisie arbitrairement ; aucune purge automatique avant validation de la politique applicable.
3. Suppression définitive uniquement après confirmation explicite ; modalités et effets sur versions/références à valider avant activation.
4. Documenter finalités, minimisation, accès, droits, obligations éventuelles et procédure de conservation/suppression. Ne pas prétendre conformité juridique sans validation appropriée.

## 5. Prochaine intervention possible — non autorisée par cette mise à jour
Ordre recommandé, sans lancer ces travaux maintenant :
1. Faire activer la MFA par le propriétaire et vérifier le parcours réel d'accès.
2. Auditer/documenter les garanties de sécurité Firecrawl sans analyse facturée ; établir estimation et obtenir accord avant essai facturé.
3. Tester historique, notes, versions et refus d'accès réels ; traiter les anomalies uniquement sur autorisation de développement.
4. Finaliser puis valider budget/réservation avant tout branchement Creative Director payant.
5. Livrer progressivement les fonctionnalités textuelles, sans reconstruction du Lot 1 et sans moteur média.
6. Valider la politique de conservation avant corbeille/purge ; conserver l'interdiction de publication sans autorisation distincte.

**Conclusion :** Lot 1 conservé ; Lot 2A partiel et bloqué avant nouvelle analyse réelle ; Lot 2B préparé, génération désactivée. Conditions de sécurité, financières et juridiques ouvertes explicitement, aucune activation implicite.