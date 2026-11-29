# Progression 1.5.34 — intégrité de l’inventaire PWA

- **Tâche :** empêcher qu’un rapport de cache soit certifié avec un total différent de l’inventaire des ressources réellement vérifiées.
- **Audit initial :** `sw.js` contient 41 ressources, tandis que `pwa.js` en contrôlait 40 (la racine `./` n’était pas dans REQUIRED). Le validateur PWA vérifiait seulement que REQUIRED était un sous-ensemble de ASSETS. `isCacheReportComplete` acceptait n’importe quel total positif et `cached === total`, même lorsque le total du rapport ne correspondait pas au nombre de ressources contrôlées.
- **Correction :** ajouter la racine `./` à REQUIRED; exiger un total attendu; valider `report.total === expectedTotal` et `report.cached === expectedTotal`; comparer les inventaires Service Worker et diagnostic comme ensembles exacts sans doublons.
- **Tests :** tests de rapport complet, total attendu différent, expectedTotal absent, rapport absent/périmé, cache partiel et échec de ressources. Validation statique d’égalité des inventaires et absence de doublons. Fixture runtime cache précédent 1.5.33.
- **Fichiers :** `pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `tests/validate_pwa.mjs`, `tests/validate_sw_offline_runtime.mjs`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `index.html`, `sw.js`, `README.md`.
- **Version/cache :** 1.5.34; cache précédent 1.5.33.
- **CI :** Quality Gate run #167 **SUCCESS** et Validate run #208 **SUCCESS**; toutes les étapes, dont installation, runtime Astronomy Engine et `npm run validate`, sont réussies. Aucun test contourné. La validation complète a été exécutée par CI (pas de clone local complet dans cet environnement).
- **Preview :** Vercel Preview **READY**, commit `93f22b2a69b5df27aa0af07743510f40ae2a2a09`; URL `https://zodiaque-28-lettres-preview-4ib2by8ps-eddiecoulibaly1-dotcom.vercel.app`.
- **PR :** #9 ouverte, CI validée; merge à effectuer après vérification du head et de la Preview. Main n’a pas été modifiée dans ce chantier.
- **Risques :** audit statique/runtime VM; Android physique, mode avion et pages offline restent à confirmer. Une installation plus ancienne doit recevoir la nouvelle version en ligne.
- **Prochaine priorité :** finaliser la PR #9 et vérifier le déploiement main; ensuite parcours Chrome Android réel (installation, fermeture forcée, mode avion et modules principaux).