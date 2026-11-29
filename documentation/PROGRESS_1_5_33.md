# Progression 1.5.33 — diagnostic de cache PWA strict

- **Tâche :** corriger un faux positif du diagnostic offline. Avant, si le rapport Service Worker était absent/invalide mais que les ressources essentielles étaient présentes, le diagnostic pouvait afficher « Cache vérifié » sans preuve de complétude.
- **Correction :** exiger rapport versionné, total positif, cached == total, tableau failed valide et vide; unionner les ressources requises manquantes et les chemins signalés par le worker; afficher « Cache non certifié » si rapport absent/périmé/incohérent; liste détaillée accessible.
- **Fichiers :** `pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `tests/validate_pwa.mjs`, `tests/validate_sw_offline_runtime.mjs`, `package.json`, `VERSION`, `FINAL_MANIFEST.json`, `index.html`, `sw.js`, `README.md`.
- **Version/cache :** 1.5.33; fixture Service Worker précédent 1.5.32.
- **Tests locaux :** syntaxe Node et test isolé du diagnostic de cache exécutés dans un harness temporaire; succès. Clone complet impossible (DNS GitHub indisponible).
- **CI :** PR #8 Quality Gate **#164 SUCCESS**, Validate **#205 SUCCESS**; steps installation, runtime Astronomy Engine et Validate réussis sur head `7dd5ba1d619aa0fbd246439d57c89ee8314fa566`. Aucun test contourné.
- **Fusion :** PR #8 squash-merged le 29 novembre 2026; main commit `a7b56c033ba5555aabce4ec66ddaa79fe26dab5e`.
- **Vercel :** Preview READY sur la branche et main READY/status SUCCESS après merge; alias de déploiement main `https://zodiaque-28-lettres-preview-o0vsz4e36-eddiecoulibaly1-dotcom.vercel.app`.
- **GitHub Pages :** publication post-merge non confirmée; les runs push-main/pages ne sont pas exposés par le connecteur et le navigateur de vérification est indisponible.
- **Risques :** tests VM/mocks; Android réel et mode avion restent à tester. Le diagnostic strict peut montrer « non certifié » sur une ancienne installation sans rapport cache; recharger en ligne pour installer le Service Worker récent.
- **Prochaine priorité :** tester installation Chrome Android, icône, relancement et mode avion, puis parcourir Accueil, Profil natal, Abjad, Astronomie, Lune et Correspondances offline. Vérifier Pages dès que le run ou le site est accessible.
