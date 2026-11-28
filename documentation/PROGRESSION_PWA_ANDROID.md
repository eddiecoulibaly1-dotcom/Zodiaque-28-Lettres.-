# Progression PWA Android et hors connexion — 1.5.21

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
