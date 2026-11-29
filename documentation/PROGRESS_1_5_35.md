# Progression 1.5.35 — validation stricte à l’activation du Service Worker

- **Audit initial :** sur la branche main `1.5.34`, le handler activate décidait de supprimer les caches précédents dès qu’un rapport existait et que `failed` était un tableau vide. Il ne vérifiait ni la version du rapport, ni `total`, ni `cached` par rapport à l’inventaire ASSETS.
- **Risque :** rapport périmé, mal formé ou incohérent pouvait entraîner la suppression du cache de repli.
- **Correction :** activation certifiée uniquement si `report.version === CACHE`, `report.total === ASSETS.length`, `report.cached === ASSETS.length`, `report.failed` est un tableau vide. Sinon, les anciens caches restent conservés.
- **Tests :** test runtime falsifie total, cached, version et failed et contrôle la conservation du cache précédent; validateur statique vérifie les critères d’activation.
- **Fichiers :** `sw.js`, `tests/validate_sw_offline_runtime.mjs`, `tests/validate_pwa.mjs`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `index.html`, `README.md`.
- **Version/cache :** 1.5.35; cache précédent 1.5.34.
- **CI PR #10 :** `quality` SUCCESS et `validate` SUCCESS sur head `afbcd8794cd6141432ce56027ebf34d18b4c34d2` (03:00:19 UTC); aucun test contourné. Le clone local n’a pas été disponible dans cet environnement.
- **Fusion :** PR #10 squash-merged; main commit `31651bc417566264e5106c5849db3e165f830eba`.
- **CI post-merge :** Quality SUCCESS (03:00:41 UTC), Validate SUCCESS (03:00:43 UTC), GitHub Pages Build SUCCESS (03:00:56 UTC), report-build-status SUCCESS (03:01:03 UTC), Pages Deploy SUCCESS (03:01:09 UTC); toutes les checks post-merge sont terminées.
- **Vercel Preview :** READY sur `afbcd879`; URL `https://zodiaque-28-lettres-preview-aus6qpkxa-eddiecoulibaly1-dotcom.vercel.app`.
- **Vercel main du projet dédié Preview :** READY sur `31651bc`; URL `https://zodiaque-28-lettres-preview-1jtgvnpri-eddiecoulibaly1-dotcom.vercel.app`. Il s’agit du projet Vercel dédié `zodiaque-28-lettres-preview`, pas du backend de production.
- **GitHub Pages :** build et déploiement SUCCESS. Vérification navigateur de l’URL Pages non disponible.
- **Risques restant :** Android physique et mode avion réel non testés; le guard renforce la défense en profondeur.
- **Prochaine priorité :** audit installabilité/offline Android, tester installation, fermeture/relance, mode avion et modules principaux.
