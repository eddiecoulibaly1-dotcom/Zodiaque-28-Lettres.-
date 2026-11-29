# Progression 1.5.34 — intégrité de l’inventaire PWA

- **Tâche :** empêcher qu’un rapport de cache soit certifié avec un total différent de l’inventaire des ressources réellement vérifiées.
- **Audit initial :** `sw.js` contient 41 ressources, tandis que `pwa.js` en contrôlait 40 (la racine `./` n’était pas dans REQUIRED). Le validateur PWA vérifiait seulement que REQUIRED était un sous-ensemble de ASSETS. `isCacheReportComplete` acceptait n’importe quel total positif et `cached === total`, même lorsque le total du rapport ne correspondait pas au nombre de ressources contrôlées.
- **Correction :** ajouter la racine `./` à REQUIRED; exiger un total attendu; valider `report.total === expectedTotal` et `report.cached === expectedTotal`; comparer les inventaires Service Worker et diagnostic comme ensembles exacts sans doublons.
- **Tests :** tests de rapport complet, total attendu différent, expectedTotal absent, rapport absent/périmé, cache partiel et échec de ressources. Validation statique d’égalité des inventaires et absence de doublons. Fixture runtime cache précédent 1.5.33.
- **Fichiers :** `pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `tests/validate_pwa.mjs`, `tests/validate_sw_offline_runtime.mjs`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `index.html`, `sw.js`, `README.md`.
- **Version/cache :** 1.5.34; cache précédent 1.5.33.
- **CI PR :** Quality Gate #168 **SUCCESS**, Validate #209 **SUCCESS** sur head `8be03e2acc2a4ce608052b719179fa5b102dc813`; tests complets `npm run validate`, aucun contournement.
- **Fusion :** PR #9 squash-merged; main commit `0df00bbe51c04d8e1294d85f3277a8913dd7a2d1`.
- **CI post-merge :** Quality Gate #169 **SUCCESS**, Validate #210 **SUCCESS** sur main commit.
- **Preview :** Vercel Preview READY, commit code `93f22b2a69b5df27aa0af07743510f40ae2a2a09`; URL `https://zodiaque-28-lettres-preview-4ib2by8ps-eddiecoulibaly1-dotcom.vercel.app`.
- **Déploiement main :** projet Vercel dédié `zodiaque-28-lettres-preview`, READY sur commit de merge, URL `https://zodiaque-28-lettres-preview-amjp87rng-eddiecoulibaly1-dotcom.vercel.app`.
- **GitHub Pages :** workflow Deploy #127 **SUCCESS** pour le commit de merge. Le navigateur de vérification ne peut pas ouvrir l’URL Pages; statut Actions confirmé, vérification visuelle HTTP non disponible.
- **Risques :** tests statiques et runtime VM; Android physique, mode avion et navigation offline réelle restent à confirmer. Les anciennes installations doivent télécharger le nouveau worker en ligne.
- **Prochaine priorité :** test Chrome Android réel (installation, icône, fermeture forcée, relancement, mode avion et modules principaux), puis corriger toute anomalie observée.