# Progression PWA Android et hors connexion — 1.5.19

Date de l'audit : 28 novembre 2026.

## État de départ

- HEAD audité : `1cf9ac9a4b8ef7fd50d5cf63401b6910aa279ae1`.
- Les workflows Quality Gate, validation et GitHub Pages étaient en succès sur ce HEAD.
- Aucune issue ouverte trouvée dans le dépôt.
- La PWA disposait d'un manifeste, d'un service worker versionné, d'un diagnostic de cache et d'icônes SVG. Le cache était vérifiable mais le manifeste n'offrait pas de PNG raster, ce qui réduit la compatibilité des invites d'installation Android selon les navigateurs.

## Tâche effectuée en 1.5.19

- Ajout des icônes PNG 192×192 et 512×512, avec l'icône 512 déclarée maskable.
- Conservation des SVG comme variantes de repli.
- Déclaration des PNG dans le manifeste, le cache du service worker et la liste du diagnostic PWA.
- Test automatisé du format PNG, dimensions, types et usages manifest.
- Ajout d'un test runtime isolé du service worker : installation/caching, rapport des ressources manquantes, nettoyage de l'ancien cache, cache-first, navigation offline, réponse 503 d'une ressource non cachée et non-interception des requêtes POST.
- Version/cache synchronisés sur 1.5.19.

## Fichiers

`manifest.webmanifest`, `sw.js`, `pwa.js`, `icons/icon-192.png`, `icons/icon-512.png`, `tests/validate_pwa.mjs`, `tests/validate_structure.mjs`, `tests/validate_sw_offline_runtime.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `README.md`, `index.html`.

## Validation

- Tests automatiques et syntaxe : exécutés par GitHub Actions dans Quality Gate / Validate.
- Déploiement : doit être vérifié après ce commit dans le workflow Pages.
- Test Android physique : non disponible dans l'environnement CI. À confirmer dans Chrome Android après le déploiement : installer depuis le menu ou l'invite, lancer l'app installée, attendre le cache complet dans le diagnostic, activer le mode avion, fermer puis rouvrir et vérifier les pages principales (Accueil, lettres, Abjad, profil, Astronomie, Lune).

## Risque / prochaine priorité

La compatibilité de l'installation Android est améliorée par les icônes PNG mais n'est pas garantie sur chaque appareil/navigateur. Le cache reste volontairement diagnostique et tolère les échecs de ressources ; le test Android réel doit confirmer qu'aucune ressource essentielle ne manque. Prochaine priorité : tester le parcours mobile hors ligne réel, puis corriger tout échec de cache observé avant d'élargir les fonctionnalités.
