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
