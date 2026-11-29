# Progression 1.5.37 — état installée de la PWA

- **Audit :** le panneau continuait à proposer « Installer l'application » après installation, notamment lors de lancements standalone ultérieurs; l'événement `appinstalled` n'est pas persistant.
- **Correction :** détecte `display-mode: standalone`, le signal iOS `navigator.standalone` et l'événement `appinstalled`. Lorsqu'elle est installée, l'application désactive le bouton, affiche « Déjà installée / Installed / مثبّت بالفعل » et indique de lancer depuis l'écran d'accueil. L'événement d'installation met à jour l'état immédiatement.
- **Tests :** les tests runtime du helper `isAppInstalled` couvrent l'état non installé et les trois signaux d'installation; les assertions UI statiques couvrent la détection, la désactivation du bouton et les messages localisés. **CI PR : Validate run #219 SUCCESS; Quality Gate run #178 SUCCESS**, avec préparation du runtime Astronomy Engine et `npm run validate` complet. Le clone local reste indisponible par DNS.
- **Fichiers :** `pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `tests/validate_pwa_ui.mjs`, `tests/validate_sw_offline_runtime.mjs`, `sw.js`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `index.html`, `README.md`, cette note.
- **Version/cache :** 1.5.37; cache précédent 1.5.36; inventaire précache inchangé (41 ressources).
- **Preview :** Vercel READY, status SUCCESS, URL `https://zodiaque-28-lettres-preview-czmwojuae-eddiecoulibaly1-dotcom.vercel.app` sur la tête PR (commit `645fff19e910a12002bd23b24b41fd93ed24eb64`).
- **Pages :** pas de déploiement de branche PR attendu; Pages main sera vérifié après fusion.
- **Sécurité :** aucun secret, backend, compte, paiement, service payant ou donnée de production touché.
- **Risques :** détection standalone simulée; installation physique Android et mode avion restent à tester sur appareil. L'affichage standalone iOS est un signal supplémentaire, non une validation de compatibilité PWA iOS.
- **Prochaine priorité :** poursuivre l'audit/test d'installabilité Android et offline réel.
