# Progression 1.5.37 — état installée de la PWA

- **Audit :** le panneau continuait à proposer « Installer l'application » après installation, notamment lors de lancements standalone ultérieurs; l'événement `appinstalled` n'est pas persistant.
- **Correction :** détecte `display-mode: standalone`, le signal iOS `navigator.standalone` et l'événement `appinstalled`. Lorsqu'elle est installée, l'application désactive le bouton, affiche « Déjà installée / Installed / مثبّت بالفعل » et indique de lancer depuis l'écran d'accueil. L'événement d'installation met à jour l'état immédiatement.
- **Tests :** tests runtime de `isAppInstalled` pour les trois signaux et l'état non installé; assertions UI statiques pour détection, désactivation et messages localisés. CI complète requise avant merge; clone local indisponible dans cette exécution.
- **Fichiers :** `pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `tests/validate_pwa_ui.mjs`, `tests/validate_sw_offline_runtime.mjs`, `sw.js`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `index.html`, `README.md`, cette note.
- **Version/cache :** 1.5.37; cache précédent 1.5.36; inventaire précache inchangé (41 ressources).
- **CI :** en attente d'exécution PR; aucun résultat local complet revendiqué.
- **Déploiement :** Preview Vercel/Pages à vérifier après CI; aucun backend ou production backend modifié.
- **Risques :** détection standalone simulée en tests; installation physique Android et mode avion restent à vérifier sur appareil.
- **Prochaine priorité :** poursuivre l'audit/test d'installabilité Android et offline réel.
