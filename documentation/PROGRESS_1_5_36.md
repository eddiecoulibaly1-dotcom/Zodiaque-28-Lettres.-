# Progression 1.5.36 — localisation du diagnostic PWA

- **Audit :** le panneau Installation Android / mode hors connexion et ses états (cache, disponibilité du prompt, installation reçue, réseau) étaient rédigés en français, même lorsque l’application passait en arabe ou en anglais.
- **Correction :** traductions complètes FR / AR / EN pour le panneau, les messages de diagnostic, les états d’installation et l’aide Android. Les libellés se rafraîchissent au changement de langue; le diagnostic cache est recalculé afin d’éviter de laisser un message dans l’ancienne langue. La direction RTL arabe hérite de la direction globale de la page.
- **Robustesse :** le lancement du prompt d’installation est attendu et protégé; les erreurs de prompt sont affichées dans la langue active et le bouton revient à son libellé normal après la réponse.
- **Tests :** régression runtime des messages de cache FR/AR/EN, fallback vers le français pour langue inconnue, vérification de la parité des clés de traduction et des hooks UI localisables. Les tests Service Worker et PWA mettent à jour les fixtures de cache vers 1.5.36 (cache précédent 1.5.35).
- **Fichiers :** `pwa.js`, `tests/validate_pwa_cache_selection.mjs`, `tests/validate_pwa_ui.mjs`, `tests/validate_sw_offline_runtime.mjs`, `sw.js`, `VERSION`, `package.json`, `FINAL_MANIFEST.json`, `index.html`, `README.md`.
- **Version/cache :** 1.5.36; inventaire toujours 41 ressources; cache précédent 1.5.35.
- **CI :** le statut combiné accessible ne retourne que Vercel SUCCESS; l’outil GitHub de runs PR retourne une liste vide et ne permet pas de confirmer Quality/Validate. Le clone local est bloqué par DNS GitHub (`Could not resolve host`). Aucun test complet local ou CI vert n’est revendiqué.
- **Preview :** Vercel READY sur la tête PR `98128627f5561e18f132891fdd7d794c5ffd75bd`; status check Vercel SUCCESS. URL `https://zodiaque-28-lettres-preview-15t22mpkr-eddiecoulibaly1-dotcom.vercel.app`. Le navigateur web de vérification ne peut pas ouvrir cette URL, donc le contrôle visuel/live du contenu reste non confirmé.
- **Merge :** PR #11 ouverte et mergeable; aucun merge tant que Quality/Validate ne sont pas vérifiables et verts.
- **Risques restant :** test Android physique et mode avion réel indisponibles; le changement améliore le diagnostic et son accessibilité multilingue, mais ne certifie pas l’usage sur appareil.
- **Prochaine priorité :** vérifier les critères d’installabilité et les ressources PWA, puis exécuter installation, fermeture/relance et mode avion sur Android lorsque l’appareil est accessible.
