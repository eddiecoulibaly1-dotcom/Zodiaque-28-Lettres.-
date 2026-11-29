# Progression PWA Android, navigation mobile et hors connexion — 1.5.24

Date de l'audit : 28 novembre 2026.

## État de départ

- HEAD audité : `1cf9ac9a4b8ef7fd50d5cf63401b6910aa279ae1`.
- Quality Gate, validation et Pages étaient en succès sur le HEAD audité.
- Aucune issue ouverte trouvée.
- Les icônes PNG Android et le diagnostic cache ont été ajoutés en 1.5.19.
- La protection contre les mises à jour partielles a été ajoutée en 1.5.20.

## 1.5.21 — conformité de l'API Cache

Le test runtime strict a révélé une erreur de compatibilité : les objets `URL` étaient transmis à `Cache.put()` et `Cache.match()` pour le rapport d'installation. Ces méthodes attendent des `Request` (ou, pour `match`, un `RequestInfo`), pas des objets URL. Le rapport risquait de ne pas être écrit, ce qui pouvait empêcher l'installation du service worker et invalider la logique de protection du cache.

Correction :

- conversion du chemin du rapport en URL absolue ;
- création d'un objet `Request` pour le stockage et la lecture du rapport ;
- test runtime strict qui rejette les objets `URL` directement transmis à Cache API ;
- scénarios cache partiel (worker en attente, ancien cache préservé) et cache complet (activation et rotation) ;
- le faux CacheStorage du test renvoie des clones de Response, comme le navigateur, afin d'éviter de masquer un problème de consommation de body.

## Fichiers

`sw.js`, `tests/validate_pwa.mjs`, `tests/validate_sw_offline_runtime.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`.

## Validation et déploiement

- Test runtime local simulé avec API Cache stricte : succès, y compris mise à jour partielle, conservation du cache antérieur, navigation offline, 503 et cache complet.
- GitHub Actions commit `48127fc61750b17202324a56248aa998cf953687`: **Quality Gate #121 SUCCESS**, **Validate #162 SUCCESS**, et le job **Deploy #97 a terminé le step Deploy to GitHub Pages en SUCCESS**.
- Le build Pages automatique #258 a terminé son step Build en SUCCESS ; le déploiement auto était encore en attente lors du dernier contrôle.
- Le commit 1.5.20 précédent avait échoué uniquement dans le test runtime : le faux CacheStorage réutilisait une Response consommée. Le test a été corrigé en retournant `Response.clone()` comme Cache API le fait.

- Appareil Android réel : installation, cache complet, mode avion, fermeture/réouverture et parcours Accueil, Lettres, Abjad, Profil, Astronomie, Lune à confirmer.

## Risque restant

Le test runtime est une simulation Node du cycle Service Worker/CacheStorage ; il ne remplace pas un test réel de Chrome Android et ne vérifie pas les règles installabilité spécifiques de chaque navigateur. Le cache initial peut rester partiel si le réseau échoue ; le diagnostic PWA liste alors les ressources manquantes. Le navigateur Web direct n'est pas accessible depuis le connecteur de cette exécution, donc la réussite Pages est confirmée par Actions, pas par un chargement visuel du site.


## 1.5.23 — sélection numérique du cache PWA

### Audit

Le diagnostic hors connexion choisissait le cache via un tri lexical des noms. Cela peut sélectionner une version plus ancienne après les évolutions semver (par exemple, le nom 1.5.9 tri lexicalement après 1.5.21). L'affichage du diagnostic pouvait donc examiner le cache ancien et donner une conclusion trompeuse.

### Correction

- Comparaison des versions du cache par segments numériques, avec comparaison lexicale seulement comme départage.
- Sélection ignore les noms de cache non conformes au format versionné.
- Exposition d'un helper de diagnostic testable.
- Test dédié couvrant 1.5.9 vs 1.5.21, 1.5.23 vs 1.5.22, 1.10.0 vs 1.9.99, versions invalides et liste vide.
- Synchronisation version application/cache/manifest : **1.5.23**.

### Fichiers

`pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`, `sw.js`.

### Validation

- Le test de sélection du cache est ajouté à `npm run validate`.
- **Quality Gate #125 : SUCCESS** et **Validate #166 : SUCCESS** sur le commit `972948d7a96ddec388d4698bd19dbe87055f468f`.
- **Deploy Zodiaque to GitHub Pages #101 : SUCCESS** (étape Deploy to GitHub Pages réussie).
- **pages build and deployment #262 : SUCCESS** (build, report-build-status et déploiement terminés).
- Installation et mode avion sur Android restent à confirmer physiquement. Le navigateur de cette session n'a pas pu charger l'URL Pages directement; la publication est donc confirmée par les workflows, pas par un rendu visuel direct.

### Priorité suivante

Après validation CI/Pages : tester les parcours d'installation et offline sur Android réel, puis auditer la cohérence du profil natal et les états d'erreur de modules chargés hors connexion.


### Correction de la première tentative 1.5.22

Le Quality Gate #123 a révélé que les expressions régulières du nouveau comparateur avaient été enregistrées avec un échappement supplémentaire : le test de version ne reconnaissait donc aucun cache et la validation échouait. Pages #99 a correctement interrompu la publication (étape Deploy skipped). Cette erreur est corrigée ici avec les regex exactes `\\d` et `\\.`, vérifiées dans le code et couvertes par le test unitaire. La version/cache est incrémentée à **1.5.23** pour garantir la mise à jour du service worker et de ses ressources.


### Correction du fixture runtime (1.5.23)

Le Quality Gate #124 / Validate #165 a ensuite échoué dans le scénario hors connexion, non dans le comparateur : le test runtime simulé conservait une constante de cache courant **1.5.21** et un cache précédent **1.5.20**, alors que le Service Worker de la version 1.5.23 utilisait la clé **1.5.23**. Le test cherchait donc le cache à un nom périmé. Le fixture est synchronisé sur 1.5.23 (courant) et 1.5.22 (ancien). Le log a été consulté; le test est corrigé, sans supprimer ni contourner la validation.


### Revue du dépôt et issues

- HEAD final de cette tâche : `972948d7a96ddec388d4698bd19dbe87055f468f`.
- La seule issue/PR ouverte observée est le brouillon `#1` « Firebase accounts and saved profiles ». Elle reste non fusionnée et n'est pas prise en charge dans ce chantier : elle nécessite Firebase, des règles de données et une validation de coûts/sécurité; aucun service payant, secret ou backend n'a été modifié.


## 1.5.24 — accessibilité du menu mobile (28 novembre 2026)

### Tâche
Le menu latéral mobile ne synchronisait pas son état CSS avec `aria-expanded`. Le bouton conservait un libellé « ouvrir » même lorsqu'il était ouvert; aucune fermeture Escape/clic extérieur n'était implémentée.

### Fichiers modifiés
- `app.js` — synchronisation état visuel/ARIA, libellés FR/AR/EN, fermeture à la navigation/Escape/clic extérieur et restitution du focus.
- `tests/validate_pwa_ui.mjs` — assertions sur le comportement accessible.
- `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`, `sw.js` — version et cache PWA 1.5.24.
- `tests/validate_sw_offline_runtime.mjs` — fixture cache courant/précédent synchronisée avec 1.5.24.

### CI et déploiement
- Commit initial `2c1718cb08a0e7f212f5ea813daab1c69a252fdc` : Quality Gate a échoué à cause du fixture de cache obsolète.
- Commit `e1bfcf60316e7a6dc033ea232f6626a889603abd` : courant mis à 1.5.24, ancien cache à 1.5.23; un second test a détecté une assertion de rotation restée à 1.5.22.
- Commit `662b09b59b92590e40edc3f0ba17a03bbc152e47` : assertion de cache précédent synchronisée à 1.5.23.
- Quality Gate **#129 SUCCESS** et Validate **#170 SUCCESS** sur `662b09b`.
- Deploy GitHub Pages **#105 SUCCESS** sur `662b09b`; artefact staged, upload et étape de déploiement réussis.
- Le navigateur de vérification ne peut pas charger l'URL Pages directement; le déploiement est attesté par GitHub Actions, pas par rendu visuel.

### Risques restant
- Test Android réel : installabilité Chrome, icône, menu tactile, lecteur d'écran, mode avion, relancement et modules Abjad/profil/astronomie/lune non confirmés.
- La simulation Node du Service Worker ne remplace pas une vraie session Chrome Android.
- Une tentative précédente de déploiement sur `2c1718c` a échoué car le fixture de test utilisait le cache 1.5.22; les tests ont été corrigés sans les contourner.

### Prochaine priorité
Audit du profil natal : empêcher les coordonnées vides d'être converties silencieusement en 0° latitude/longitude, rendre les erreurs de fuseau/lieu explicites, et ajouter un test de régression. Puis test mobile réel et récupération de démarrage hors connexion.


## 1.5.25 — validation explicite du profil natal (28 novembre 2026)

### Audit et correction
- Le profil convertissait les champs latitude/longitude vides via `Number("")`, ce qui donne `0` et pouvait produire un thème à 0°/0° sans signaler que le lieu manquait.
- Ajout de `profil_natal_validation.js` : coordonnées obligatoires, valeurs numériques et bornes géographiques contrôlées; date/heure civile strictement validée (jour réel du calendrier); décalage UTC entier dans [-840, +840].
- Si un fuseau IANA est disponible, il reste prioritaire pour résoudre l'heure civile et son décalage est calculé sur l'instant résolu. Si aucun fuseau n'est disponible, un décalage explicite est requis. Si le moteur IANA est absent, le profil échoue explicitement au lieu de retomber silencieusement sur un offset.
- Les profils sauvegardés par cette version enregistrent `locationConfirmed:true`. Les anciens profils sont affichés avec un avertissement et ne sont plus recalculés automatiquement; leur lieu doit être vérifié avant recalcul.
- Version/cache PWA : **1.5.25**; le validateur est inclus dans index, pré-cache et diagnostic REQUIRED.

### Fichiers
`profil_natal_validation.js`, `profil_astronomique.js`, `index.html`, `sw.js`, `pwa.js`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `tests/validate_natal_input.mjs`, `tests/validate_astronomy_profile.mjs`, `tests/validate_structure.mjs`, `tests/validate_sw_offline_runtime.mjs`.

### Tests
- Régression dédiée : coordonnées vides/blanches rejetées; latitude/longitude zéro acceptées seulement lorsqu'elles sont explicitement saisies; bornes valides; NaN/infini/hors plage rejetés; dates calendaires invalides rejetées; UTC offset vide/fractionnaire/hors plage rejeté; date de février bissextile valide.
- Tests d'intégration statiques : script inclus, pré-cache PWA et diagnostic, confirmation sauvegardée, anciens profils non calculés automatiquement, fuseau IANA non ignoré si son moteur est absent.
- `npm run validate` incluant le test dédié et syntaxe du helper; validation CI finale enregistrée après correction du fixture : Quality Gate #132 SUCCESS, Validate #173 SUCCESS, Deploy GitHub Pages #108 SUCCESS, Pages build & deployment #269 SUCCESS. Vercel Preview signale également un status success; vérification visuelle directe reste indisponible dans cette session.

### Risques et prochaine priorité
- CI et Pages doivent être vérifiés après le commit. Le navigateur de cette exécution ne permet pas un rendu visuel direct; Android réel reste à confirmer.
- Le choix de maisons en signes entiers reste une convention déclarée. L'Ascendant dépend du lieu, de l'instant et de l'heure/fuseau correctement résolus.
- Priorité suivante : audit du traitement de l'heure civile/fuseau IANA du profil, puis validation mobile réelle (installation, offline, modules et menu tactile).


### CI fixture follow-up — 1.5.25
The first CI run on commit `a748661` passed the new natal-input tests, profile integration checks, PWA manifest/cache checks, and earlier validation modules. It then failed in `validate_sw_offline_runtime.mjs`: the test cache was updated to old-cache `1.5.24`, but two preservation/rotation assertions still referenced `1.5.23`. This is a test-fixture version mismatch; no application failure was observed in those earlier steps. Both assertions are aligned to the previous cache `1.5.24`, while the current cache remains `1.5.25`. Re-run CI before considering the release validated.


### Résultat final de l'exécution
- HEAD de validation : `ef2dd18e51ef164d8bcb998afc0b380225173836`.
- Quality Gate #132 et Validate #173 : **SUCCESS**; le test dédié `validate_natal_input.mjs` a passé. Le premier run avait échoué uniquement sur deux assertions de cache ancien restées à 1.5.23; elles ont été mises à jour à 1.5.24, puis les workflows complets ont réussi.
- Deploy GitHub Pages #108 : **SUCCESS**. Pages build & deployment #269 : build, report-build-status et deploy **SUCCESS**.
- Status check Vercel Preview : **success** (target disponible via check). Les navigateurs de contrôle ne peuvent pas ouvrir directement l'URL Pages ni l'URL Preview; publication confirmée par Actions et status checks, sans inspection visuelle.
- Commit de correction fixture : `ef2dd18e51ef164d8bcb998afc0b380225173836`.


## 1.5.26 — confirmation explicite des profils natals hérités

La revue de sécurité fonctionnelle après 1.5.25 a identifié une limite de migration : un profil ancien dont les champs vides avaient déjà été enregistrés comme `0` pouvait encore être recalculé manuellement après l'avertissement. Pour éviter que l'ancien `0/0` soit interprété comme intentionnel sans confirmation, une case dédiée est maintenant affichée. Le calcul et l'enregistrement de profils hérités sont bloqués tant que l'utilisateur n'a pas coché cette confirmation; les coordonnées restent ensuite soumises à validation numérique et bornes. Une sauvegarde validée ajoute `locationConfirmed:true` et les prochains calculs automatiques peuvent reprendre. Cache PWA/version synchronisés à **1.5.26**; fixture offline courant/précédent mise à jour.


### CI et publication — 1.5.26
- Commit fonctionnel : `7e9f85e27c850562b03656a4a503c1da918adae9`.
- Quality Gate **#134 SUCCESS**, Validate **#175 SUCCESS**, Deploy GitHub Pages **#110 SUCCESS**.
- Pages build & deployment **#271 SUCCESS** (build, status report et deploy).
- Vercel Preview status **SUCCESS**. Le navigateur de contrôle n'a pas pu ouvrir directement le site Pages ni la Preview; confirmation basée sur workflows/status checks, pas sur rendu visuel.
- Risque restant : test Android réel non effectué. Priorité suivante : audit DST/heures ambiguës et test appareil (install, offline, relancement, modules). Firebase PR #1 reste ouverte et non fusionnée; aucun backend, secret ou service payant touché.


## Audit DST et fuseaux IANA — 28 novembre 2026

### État observé
- HEAD avant ce chantier : `94d6ef66a7a0f563350da2c1f5530442442157dc` (v1.5.26).
- Une seule PR ouverte observée : #1, brouillon Firebase; non fusionnée et non touchée.
- Quality Gate #135, Validate #176, Deploy #111 et Pages #272 étaient SUCCESS sur le HEAD précédent.

### Tâche
L'audit du parseur de temps civil a confirmé que `timezone.js` rejette les heures DST inexistantes et ambiguës. La couverture antérieure ne testait que les décalages hivernaux/estivaux, sans exécuter directement `parseCivil` sur les transitions.

### Modification
- `tests/validate_timezone_birth.mjs` exécute le runtime `timezone.js` en VM isolée avec Intl/Date.
- Régressions : New York printemps (heure inexistante) et automne (heure ambiguë), Paris gap/fold, heure valide avant/après transition, Abidjan UTC, Katmandou UTC+05:45.
- Aucun code applicatif, secret, backend ou coût n'a été modifié; version applicative reste 1.5.26 (test/doc seulement).

### CI du commit test `fa529976b9c35cee5267e37a5641e605957c44b9`
- Quality Gate #136 : SUCCESS.
- Validate #177 : SUCCESS.
- Deploy #112 : la validation et staging ont réussi; le déploiement était en cours au dernier contrôle.
- Pages Build #273 : en cours au dernier contrôle.
- Les tests exécutés dans CI comprennent les cas DST réels du parseur. Aucun échec de test n'a été constaté sur ce commit.

### Risques / limites
- Les règles IANA sont celles de la base intégrée au navigateur/runtime; des changements politiques futurs et certains historiques locaux peuvent varier selon l'environnement.
- Le test automatisé Node ne remplace pas une validation sur Chrome Android, notamment mode avion et profil natal complet.
- Aucun rendu visuel Pages n'a été effectué par navigateur dans cette exécution; publication à vérifier via Actions.

### Prochaine priorité
Audit des données et de l'UX de fuseau dans le parcours mobile (sélection/confirmation du fuseau IANA, cohérence lieu-coordonnées, erreurs clairement affichées), puis test physique Android installation/offline. Firebase PR #1 demeure bloquée en draft par les validations sécurité/règles/coûts; ne pas activer sans contrôle.


## 1.5.27 — Affichage exact des décalages UTC (28 novembre 2026)

### Audit et correction
Le panneau localisation affichait les décalages UTC sous forme d'heures décimales avec une décimale (par ex. UTC+5.8). Pour les zones à décalage de 45 minutes, cette présentation arrondissait et affichait une valeur incorrecte. Le calcul interne conservait les minutes, mais l'affichage pouvait induire en erreur.

- Nouveau formateur strict `formatUtcOffset` : `UTC+05:45`, `UTC-05:30`, `UTC+00:00`.
- Rejet de l'affichage comme valide si l'offset n'est pas entier ou dépasse ±14 h.
- Test runtime VM sur `localisation.js`, avec offsets 0, +60, +345, -330, ±840, +841 et fractionnaire.
- Version et cache PWA synchronisés à **1.5.27**; cache précédent **1.5.26**.

### Fichiers
`localisation.js`, `tests/validate_localisation.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`, `sw.js`, `tests/validate_sw_offline_runtime.mjs`, ce rapport.

### État de validation
- Audit HEAD `bf03531680ea476b2a7b2dd6b1db3997f7318507`: Quality Gate #138, Validate #179, Deploy #114, Pages #275 SUCCESS; Vercel status success. PR #1 (Firebase saved profiles) reste ouverte, draft et non fusionnée.
- La correction est proposée dans une PR dédiée. CI/Pages à confirmer avant merge; tests Android réels restent non réalisés. Le navigateur de contrôle n'a pas rendu le site visuellement.

### Prochaine priorité
Tester la synchronisation de sélection du catalogue de lieux vers les champs du profil natal en runtime, puis vérifier les erreurs de fuseau et l'installation/offline Android sur appareil réel.


### CI follow-up — assertion d'API profil
Le premier run PR (#139/#180) a échoué au test `validate_astronomy_profile.mjs` : l'assertion statique attendait exactement l'ancien export `Z28Location` sans le nouveau formatter. Le code du profil n'était pas cassé; l'assertion de contrat d'API devait être élargie. Mise à jour vers l'export `load, offsetFor, formatUtcOffset, render`. Relance CI requise avant merge.


### CI follow-up — fixture cache précédent
Le second run (#141/#182) a passé les tests de localisation (y compris le nouveau formateur), mais échoué dans `validate_sw_offline_runtime.mjs` : une assertion de conservation du cache précédent restait à **1.5.25**, malgré le cache courant 1.5.27 et l'ancien cache attendu 1.5.26. Toutes les occurrences du fixture/assertion sont maintenant synchronisées à 1.5.26. Le test est relancé; aucun test n'est supprimé ni contourné.


### Résultats finaux — PR #2 / version 1.5.27
- PR #2 fusionnée par squash : commit main `b084378bda6910da67016a488a0c2f062401887d`.
- CI de la PR, après corrections des assertions/fixtures : Quality Gate #142 **SUCCESS**, Validate #183 **SUCCESS**.
- CI post-merge main : Quality Gate #143 **SUCCESS**, Validate #184 **SUCCESS**.
- Deploy GitHub Pages #115 **SUCCESS**; Pages build/deployment #276 **SUCCESS** (build, status-report et deploy).
- Vercel Preview status **SUCCESS** sur le commit main.
- Les deux échecs de CI intermédiaires ont été diagnostiqués et corrigés : assertion d'export Z28Location mise à jour; toutes les assertions du cache précédent alignées sur 1.5.26. Aucun test n'a été contourné.
- L'app est publiée en 1.5.27. La vérification visuelle navigateur et les tests physiques Android restent hors de portée de cette exécution.


## 1.5.28 — Affichage UTC exact dans le profil natal (28 novembre 2026)

### Audit et correction
Le panneau de localisation utilisait déjà le formateur UTC exact, mais le panneau du thème natal affichait encore les offsets en heures décimales à une décimale (ex. UTC+5.8). Cette présentation est fausse pour les fuseaux à 45 minutes et peut induire en erreur sur l'instant utilisé pour le thème.

- Réutilisation du formateur `Z28Location.formatUtcOffset` pour afficher UTC±HH:MM dans le profil.
- Fallback local strict en cas d'absence de l'API de localisation; offsets invalides affichés UTC—.
- Champ offset natal avec `step=1` afin d'accepter les offsets en minutes, y compris les zones à 45 minutes et les offsets historiques.
- Test d'intégration profil vérifiant l'appel au formateur et le pas du champ; le test runtime de localisation couvre les valeurs +05:45, -05:30, ±14:00 et les offsets invalides.
- Synchronisation version/cache PWA à **1.5.28**, cache précédent **1.5.27**.

### Fichiers
`profil_astronomique.js`, `tests/validate_astronomy_profile.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`, `sw.js`, `tests/validate_sw_offline_runtime.mjs`, ce rapport.

### Validation
- Validation locale via GitHub Actions requise avant merge (outillage de cette exécution ne dispose pas d'un clone local exécutable du dépôt).
- PR de correction dédiée; les workflows Quality Gate, Validate et Pages doivent tous réussir. Le test Android réel demeure à confirmer.

### Prochaine priorité
- Audit runtime de la sélection du catalogue de lieux et confirmation de la synchronisation ville/coordonnées/altitude/fuseau vers le profil; en parallèle, test physique Android installation et mode avion.


### Résultats finaux — PR #3 / 1.5.28
- PR #3 fusionnée par squash : commit main `7b904670b60156454c2b18120f622dce886b84a3`.
- CI PR : Quality Gate **#145 SUCCESS**, Validate **#186 SUCCESS** (validation application complète).
- CI post-merge : Quality Gate **#146 SUCCESS**, Validate **#187 SUCCESS**.
- Deploy GitHub Pages **#117 SUCCESS** (validation, staging, upload et Deploy to GitHub Pages réussis).
- Pages Build & Deployment **#278** : Build with Jekyll et Upload artifact **SUCCESS**; run en cours de finalisation au dernier contrôle.
- Vercel Preview status **SUCCESS** sur le commit de merge.
- Version/cache publiée **1.5.28**, cache précédent **1.5.27**. La vérification visuelle directe et le test physique Android restent non réalisés.
- Aucune erreur CI n'a été rencontrée dans ce chantier; aucune validation n'a été contournée.

### Priorité suivante
- Ajouter une vraie validation runtime du parcours de sélection local du catalogue vers le profil (ville, coordonnées, altitude, fuseau), en examinant notamment les valeurs héritées et les erreurs; ensuite, poursuivre le test physique Android install/offline.


## 1.5.29 — Remplacement de la table « Correspondance traditionnelle »

### Demande
Remplacer la table UI existante par la table utilisateur complète à 28 lettres et 9 colonnes, avec demeures, secteurs zodiacaux, planète classique/jour, statut linguistique, signe et planète configurés.

### Modifications
- `referentiel/correspondances_traditionnelles.json`: ajout `traditional_table_rows` (28 lignes), données configurées conservées telles que fournies, notes de chevauchement.
- `app.js`: `viewCorrespondences()` rend cette nouvelle table; les champs configurés ne sont plus dérivés du référentiel astrologique générique.
- `tests/validate_traditional_table.mjs`: validation des 28 lettres uniques, colonnes requises, Abjad, éléments, statuts et champs configurés.
- Version/cache PWA synchronisés en 1.5.29.
- README et documentation de correspondances actualisés.

### Tests/CI
Test dédié ajouté à `npm run validate`; syntaxe app.js et cohérence version/cache vérifiées via CI. La table est explicitement étiquetée comme données fournies par l'utilisateur, traditionnelles/configurées, symboliques et non scientifiques. Aucun calcul astronomique ou référentiel Abjad fondamental modifié.

### Risques / points de revue
Les valeurs de secteur zodiacal et certains placements configurés sont reproduits fidèlement, sans audit historique/astronomique indépendant. Une revue ultérieure peut être demandée pour valider la cohérence des limites de mansions, sans écraser cette configuration.

### Prochaine priorité
Après CI et Preview: vérifier le tableau en viewport mobile (scroll horizontal, RTL des glyphes arabes, lisibilité des cellules) et poursuivre l'audit de synchronisation lieu/fuseau/profil natal.


### Correction CI — fixture runtime 1.5.29

Les premières exécutions Quality/Validate ont échoué dans le test runtime Service Worker : la fixture cherchait encore le cache courant 1.5.28, alors que la version/cache du chantier est 1.5.29. Le test tentait donc de lire le cache non créé et provoquait une erreur `undefined.match`. Le fixture est synchronisé sur le cache courant 1.5.29 et l'ancien cache 1.5.28. Aucun test n'a été désactivé; CI est relancée par ce commit.


## 1.5.30 — Accessibilité mobile du tableau traditionnel

- Zone du tableau exposée comme région accessible avec nom explicite et focus clavier (`role=region`, `aria-label`, `tabindex=0`).
- Défilement horizontal conservé sur petit écran; indicateur de focus visible pour la navigation clavier.
- Test `validate_traditional_table.mjs` étendu: markup accessible, scroll overflow et focus visible.
- Version PWA synchronisée: `VERSION`, `package.json`, `FINAL_MANIFEST.json`, pied de page, README et cache Service Worker `1.5.30`; fixture runtime passe de cache courant 1.5.29 à 1.5.30.
- Validation locale complète impossible dans cet environnement (accès réseau GitHub/npm absent); CI Quality/Validate est requise avant merge. Aucun calcul, correspondance, donnée Abjad ni backend n'est modifié.
- Risque restant: vérifier le rendu/lecture assistée en viewport mobile et RTL sur appareil réel. Prochaine priorité: parcours de localisation → coordonnées → fuseau → thème natal, puis test Android hors connexion.


## 1.5.31 — Validation stricte des coordonnées au transfert vers le profil (28 novembre 2026)

### Audit et correction
- Le bouton « Appliquer au profil » utilisait `Number(champ)`; en JavaScript, `Number("")` et `Number("   ")` valent `0`. Des coordonnées laissées vides pouvaient donc être acceptées comme latitude/longitude 0°, contrairement à la validation stricte du thème natal.
- Les champs bruts sont désormais validés via le helper natif `Z28NatalInput.parseCoordinates` (avec fallback strict si le helper n'est pas chargé). La latitude/longitude vide ou blanche est rejetée, mais 0 explicite reste valide.
- L'altitude vide reste facultative (0 m); une valeur négative ou non numérique est rejetée avec un message localisé FR/AR/EN.
- Test runtime ajouté au contrôle localisation/fuseau pour valider les champs vides, limites, zéros explicites et altitude, avec et sans helper partagé.
- Version et cache PWA synchronisés **1.5.31**, fixture offline courant/précédent **1.5.31 / 1.5.30**.

### Fichiers
`localisation.js`, `tests/validate_timezone_location_sync.mjs`, `tests/validate_astronomy_profile.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `index.html`, `sw.js`, `tests/validate_sw_offline_runtime.mjs`, `README.md`.

### Validation / déploiement
- Audit statique et test runtime des parseurs: **Validate #196 SUCCESS** et **Quality Gate #155 SUCCESS** sur le head PR `406fd124b72b10a8e740924b134ac6c84b9ab28d`.
- Preview PR READY. Après merge, Vercel sur le commit main `9c6bc30b29fb44f520dd46b2d06c62a852d8109e` est **READY / status SUCCESS**. Les runs Actions post-merge ne sont pas exposés séparément par le connecteur; la CI PR complète est confirmée. Aucun test n'a été contourné.
- Aucun référentiel astronomique/Abjad, secret, paiement ou backend n'est modifié.

### Risque et prochaine priorité
Le test runtime du helper ne simule pas encore l'intégralité du clic « Appliquer » avec DOM réel. Vérifier la cohérence catalogue → champs de localisation → profil, puis poursuivre l'essai Chrome Android installation et mode avion.


## 1.5.32 — transfert catalogue → profil natal : validation runtime et erreurs visibles (29 novembre 2026)

### Audit de départ
- HEAD main observé : `14f5bce41d7e64fb23fa2b1ab71887064b8376f0` (documentation de validation 1.5.31).
- Version de base : **1.5.31**; Vercel status check success sur le commit fonctionnel `9c6bc30b29fb44f520dd46b2d06c62a852d8109e`; les Actions post-merge ne sont pas exposées via le connecteur pour ce commit.
- Aucune issue ouverte. PR #1 « Firebase accounts and saved profiles » demeure draft; non fusionnée et non touchée.

### Tâche et correction
Le test runtime précédent contrôlait uniquement les parseurs, pas le bouton « Appliquer au profil ». Le handler UI exécutait la validation des coordonnées et altitude avant tout `try/catch` : une saisie invalide pouvait déclencher une exception non capturée et laisser l'utilisateur sans message d'état. Le transfert de sélection catalogue n'était pas vérifié de bout en bout.
- Refactor du handler vers `applyToProfile()`, validation/conversion enveloppée et erreurs reportées dans les statuts localisation et profil; échec ne modifie pas les champs du profil ni ne sauvegarde.
- API de test expose le handler et `updateOffset` via `Z28Location`; le module catalogue expose `select` (sans réseau, géocodage ou source externe).
- Test runtime VM étendu : sélection Abidjan, ville/pays/coordonnées/altitude/fuseau synchronisés, UTC; application/sauvegarde; latitude/longitude vides ou blanches, altitude négative, fuseau invalide, heure DST inexistante/ambiguë; Paris UTC+01 en hiver / UTC+02 en été; 0°/0° explicites et altitude vide.
- Tests en mode validateur partagé et fallback strict.

### Fichiers
`localisation.js`, `localisation_lieux.js`, `tests/validate_timezone_location_sync.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`, `sw.js`, `tests/validate_sw_offline_runtime.mjs`, ce rapport.

### Version/cache
Version et cache PWA synchronisés **1.5.32**; fixture runtime Service Worker courant/précédent **1.5.32 / 1.5.31**. La PR est sur branche `fix/location-apply-runtime-sync-v1.5.32`; commits intermédiaires ont été créés sur cette branche via l'API Contents.

### CI, Preview, risques
- Tests locaux complets non exécutables dans cette session faute de clone/installation npm locale; les nouveaux tests sont intégrés à `npm run validate` et CI GitHub est requise.
- Aucun déploiement Preview de cette branche n'est encore confirmé; aucune production/backend/secrets/paiement n'a été touché.
- Risque : le test VM utilise des mocks DOM et ne remplace pas une session Chrome Android réelle. L'application utilise le catalogue de centres-villes, pas une géolocalisation d'adresse exacte.

### Prochaine priorité
CI Quality Gate et Validate de PR, diagnostique/correction de tout échec puis Preview READY; ensuite validation Android install/offline et test réel du parcours profil.


### CI follow-up — corrections d'assertions et harness runtime (PR #7)
- Run Validate #200 / Quality Gate #159 : échec initial sur le contrat statique de l'API `Z28Location`, qui attendait l'ancienne liste d'exports. Assertion mise à jour pour le handler `applyToProfile` et `updateOffset`.
- Run Validate #200 après cette correction : les validations précédentes ont passé jusqu'au nouveau test runtime; celui-ci échouait parce que le DOM simulé ne pré-créait pas les champs utilisés par la sélection du catalogue. Le harness initialise maintenant tous les sélecteurs nécessaires et modélise `input.value` comme une chaîne, comme un vrai navigateur.
- Ces échecs étaient des contrats/fixtures de test, pas des tests supprimés. CI est relancée sur le commit suivant; ne pas fusionner avant Quality Gate et Validate SUCCESS.


### Résultats finaux — PR #7 / Version 1.5.32 (29 novembre 2026)
- PR #7 **MERGED** (squash) : commit main `5c2a3130b72fc5de9f847615b9accdb451820aa1`.
- **Quality Gate #161 SUCCESS** et **Validate #202 SUCCESS** sur le head PR `a41c00187e5437ce94a755b6191b69c78f8fdd6f`; toutes les validations npm ont passé, y compris le test runtime catalogue→Apply→profil. Aucun test contourné.
- Vercel Preview de la branche **READY**; Vercel main **READY**, check status **SUCCESS** sur le commit de merge. Projet Vercel dédié `zodiaque-28-lettres-preview`; alias public `https://zodiaque-28-lettres-preview.vercel.app/`. Le target « production » est celui du projet Preview dédié, pas une autre application/backend de production.
- GitHub Pages : le workflow `pages.yml` déclenché par push main n'est pas consultable via le connecteur Actions disponible (il ne liste ici que les runs PR). La tentative d'ouverture du site Pages par navigateur échoue également. **Publication Pages non confirmée visuellement ni par run ID**; ne pas la déclarer validée.
- Les deux échecs CI ont été corrigés : assertion d'API de localisation mise à jour; harness DOM runtime a initialisé les champs et simulé `input.value` comme chaînes. Le run final Quality/Validate a réussi.
- Risques restants : test runtime VM, pas navigateur physique; Android Chrome install/offline, relancement, lecteur d'écran et vérification Pages visuelle restent à effectuer. Aucune donnée backend, secret, paiement, compte, service payant ou correspondance Abjad/astronomique n'a été modifiée.

### Priorité suivante
Test physique Android (installation PWA, icône, cache complet, mode avion, fermeture/réouverture, parcours Profil/Abjad/Astronomie/Lune), puis audit runtime des erreurs de modules hors connexion. Vérifier GitHub Pages lorsqu'un accès aux runs/deployment ou navigateur est disponible.
