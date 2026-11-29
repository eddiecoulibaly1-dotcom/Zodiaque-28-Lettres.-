# Progression 1.5.38 — Icône d’installation Apple Home Screen

- **Audit :** l’application déclarait les métadonnées iOS `apple-mobile-web-app-capable` et `apple-mobile-web-app-title`, mais aucun `apple-touch-icon`. Sur iOS, l’icône d’écran d’accueil pouvait donc utiliser une capture ou un fallback.
- **Correction :** ajoute `<link rel="apple-touch-icon" href="./icons/icon-192.png">`. Le PNG 192×192 déjà présent et précaché est réutilisé; aucun nouvel asset ni coût.
- **Tests :** `validate_pwa.mjs` vérifie la balise et la couverture precache. La première CI a échoué sur un fixture runtime qui conservait quatre références au cache 1.5.36; le diagnostic a montré que seul le premier remplacement avait été effectué. Toutes les références ont été mises à jour vers 1.5.37. **CI après correction : Validate #223 SUCCESS; Quality Gate #182 SUCCESS**, avec installation, préparation Astronomy Engine 2.1.19 et `npm run validate` complet.
- **Fichiers :** `index.html`, `tests/validate_pwa.mjs`, `tests/validate_sw_offline_runtime.mjs`, `sw.js`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `README.md`, cette note.
- **Version/cache :** 1.5.38; cache précédent 1.5.37; inventaire précache inchangé à 41 ressources.
- **PR :** #13 fusionnée (squash), commit main `e5cb3dbcc5f96cd1bd612dd2913f5f59f8ff7e79`.
- **Preview :** Vercel READY sur le commit PR `9a2bcc65cca82f9cb340ad69f67dd3246a23e394`; status Vercel SUCCESS.
- **Main :** Vercel deployment READY sur le commit de fusion `e5cb3dbcc5f96cd1bd612dd2913f5f59f8ff7e79`; status Vercel SUCCESS.
- **Pages :** déploiement post-merge non confirmé; le navigateur de vérification ne peut pas ouvrir le site Pages et les outils disponibles ne listent pas les déploiements Pages.
- **Sécurité :** aucun backend, secret, compte, paiement, service payant ou donnée de production touché.
- **Limites/risques :** le test vérifie la déclaration et l’asset, mais ne remplace pas une installation iOS réelle; Android physique et mode avion restent à tester.
- **Prochaine priorité :** poursuivre l’audit Android installability, manifest/icônes et test offline sur appareil physique.
