# Progression 1.5.33 — diagnostic de cache PWA strict

- **Tâche :** corriger un faux positif du diagnostic offline. Avant, si le rapport Service Worker était absent/invalide mais que les ressources essentielles étaient présentes, le diagnostic pouvait afficher « Cache vérifié » sans preuve de complétude.
- **Correction :** exiger rapport versionné, total positif, cached == total, tableau failed valide et vide; unionner les ressources requises manquantes et les chemins signalés par le worker; afficher « Cache non certifié » si rapport absent/périmé/incohérent; liste détaillée accessible.
- **Fichiers :** `pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `tests/validate_pwa.mjs`, `tests/validate_sw_offline_runtime.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `index.html`, `sw.js`, `README.md`.
- **Version/cache :** 1.5.33; fixture Service Worker précédent 1.5.32.
- **Tests :** assertions runtime ajoutées pour rapport complet, absent, périmé, incomplet et échecs de ressources; `npm run validate` reste la validation CI complète.
- **CI :** en attente de la Pull Request. Aucun test contourné.
- **Déploiement :** aucun à ce stade; Preview/Pages à vérifier après CI.
- **Risques :** tests VM/mocks; Android réel et mode avion restent à tester. Le diagnostic strict peut montrer « non certifié » sur une ancienne installation dont le rapport cache est absent; il faut recharger en ligne pour installer le worker à jour.
- **Prochaine priorité :** CI, corriger tous les failures, Preview READY; puis vérification du cache complet en Chrome Android et mode avion.
