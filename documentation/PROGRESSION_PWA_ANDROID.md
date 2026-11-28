# Progression PWA Android et hors connexion — 1.5.20

Date de l'audit : 28 novembre 2026.

## État de départ

- HEAD audité : `1cf9ac9a4b8ef7fd50d5cf63401b6910aa279ae1`.
- Les workflows Quality Gate, validation et GitHub Pages étaient en succès sur ce HEAD.
- Aucune issue ouverte trouvée dans le dépôt.
- La PWA disposait d'un manifeste, d'un service worker versionné, d'un diagnostic de cache et d'icônes SVG. Le manifeste n'offrait pas de PNG raster, ce qui réduisait la compatibilité des invites d'installation Android selon les navigateurs.

## 1.5.19 — icônes Android et test hors connexion

- Ajout des icônes PNG 192×192 et 512×512, avec l'icône 512 déclarée maskable.
- Conservation des SVG comme variantes de repli.
- Déclaration des PNG dans le manifeste, le cache du service worker et la liste du diagnostic PWA.
- Test automatisé du format PNG, dimensions, types et usages manifest.
- Test runtime isolé du service worker : installation/caching, rapport des ressources manquantes, nettoyage de l'ancien cache, cache-first, navigation offline, réponse 503 d'une ressource non cachée et non-interception des requêtes POST.

## 1.5.20 — protection contre les mises à jour PWA partielles

- L'installation met à jour son cache et écrit un rapport détaillé.
- Si des ressources échouent, le nouveau service worker ne déclenche pas `skipWaiting()`; la mise à jour reste en attente et l'ancien cache n'est pas supprimé.
- À l'activation, le nettoyage des caches précédents n'est autorisé que si le rapport prouve que toutes les ressources ont été mises en cache.
- Le diagnostic explique désormais qu'une mise à jour partielle reste en attente et que le cache précédent est conservé.
- Le test runtime couvre un cache partiel (conservation) et un cache complet (rotation), ainsi que le fallback hors ligne.

## Fichiers

`manifest.webmanifest`, `sw.js`, `pwa.js`, `icons/icon-192.png`, `icons/icon-512.png`, `tests/validate_pwa.mjs`, `tests/validate_structure.mjs`, `tests/validate_sw_offline_runtime.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`.

## Validation et déploiement

- Le test runtime du service worker a été exécuté localement avec simulation d'une ressource en échec : il valide le cache partiel, le maintien de l'ancien cache, le shell offline et les 503.
- GitHub Actions Quality Gate, validation complète et Pages doivent être vérifiés sur le commit 1.5.20.
- Le test Android physique reste à effectuer dans Chrome Android après le déploiement : installer depuis le menu/invite, attendre le cache complet dans le diagnostic, activer le mode avion, fermer puis rouvrir, et tester Accueil, Lettres, Abjad, Profil, Astronomie et Lune.

## Risque / prochaine priorité

Les icônes PNG améliorent la compatibilité install Android. La mise à jour partielle ne peut plus effacer un cache antérieur. Le cache initial peut cependant rester incomplet si le réseau est interrompu lors de la première installation : le diagnostic l'affiche. La validation sur appareil réel demeure requise avant de déclarer Android/offline totalement confirmé.
