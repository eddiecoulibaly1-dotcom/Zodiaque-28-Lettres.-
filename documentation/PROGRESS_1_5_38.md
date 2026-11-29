# Progression 1.5.38 — Icône d’installation Apple Home Screen

- **Audit :** l’application déclare les métadonnées iOS `apple-mobile-web-app-capable` et `apple-mobile-web-app-title`, mais ne déclarait aucun `apple-touch-icon`. Sur iOS, l’icône de l’écran d’accueil pouvait donc utiliser une capture ou une icône de repli.
- **Correction :** ajoute `<link rel="apple-touch-icon" href="./icons/icon-192.png">`. Le PNG 192×192 déjà présent et précaché est réutilisé; aucun nouveau fichier d’image n’est créé.
- **Tests :** `validate_pwa.mjs` vérifie la balise et que l’icône reste dans l’inventaire Service Worker; fixtures runtime/cache mises à jour vers 1.5.38 et cache précédent 1.5.37. La CI complète doit réussir avant merge.
- **Fichiers :** `index.html`, `tests/validate_pwa.mjs`, `tests/validate_sw_offline_runtime.mjs`, `sw.js`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `README.md`, cette note.
- **Version/cache :** 1.5.38; cache précédent 1.5.37; inventaire reste 41 ressources.
- **Sécurité :** aucun backend, secret, compte, paiement, service payant ou donnée de production touché.
- **Limites :** le test valide la déclaration et l’asset, mais ne remplace pas une installation iOS réelle; la vérification Android physique et mode avion restent à faire.
- **Prochaine priorité :** installabilité Android/manifest et test offline sur appareil physique.
