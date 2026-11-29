# Progression 1.5.35 — validation stricte à l’activation du Service Worker

- **Audit initial :** sur la branche main `1.5.34`, le handler activate décidait de supprimer les caches précédents dès qu’un rapport existait et que `failed` était un tableau vide. Il ne vérifiait ni la version du rapport, ni `total`, ni `cached` par rapport à l’inventaire ASSETS.
- **Risque :** rapport périmé, mal formé ou incohérent pouvait entraîner la suppression du cache de repli.
- **Correction :** activation certifiée uniquement si `report.version === CACHE`, `report.total === ASSETS.length`, `report.cached === ASSETS.length`, `report.failed` est un tableau vide. Sinon, les anciens caches restent conservés.
- **Tests :** test runtime falsifie total, cached, version et failed et contrôle la conservation du cache précédent; validateur statique vérifie les critères d’activation.
- **Fichiers :** `sw.js`, `tests/validate_sw_offline_runtime.mjs`, `tests/validate_pwa.mjs`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `index.html`, `README.md`.
- **Version/cache :** 1.5.35; cache précédent 1.5.34.
- **CI :** en attente sur la PR; aucun test contourné. Le clone local n’est pas disponible via l’outil GitHub dans cet environnement.
- **Déploiement :** en attente des checks PR et Preview.
- **Risques restant :** Android physique et mode avion réel non testés; le rapport d’activation est généré à l’installation mais ce guard renforce la défense en profondeur.
- **Prochaine priorité :** poursuivre l’audit installabilité/offline Android; vérifier les checks CI, Preview et Pages avant merge.
