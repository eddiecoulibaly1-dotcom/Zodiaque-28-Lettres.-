# Progression Android APK

## Objectif
Créer une APK Android installable pour Zodiaque & 28 Lettres sans secrets, frais, backend ni service payant.

## Implémentation
- Capacitor configuration: `capacitor.config.json` (`com.zodiaque28.lettres`, `dist`).
- Script `scripts/build-android-web.mjs`: prépare un bundle local avec runtime Astronomy Engine, référentiels, icônes et modules.
- Workflow `.github/workflows/android-apk.yml`: validation complète, génération du wrapper Android avec Capacitor, compilation `assembleDebug`, upload artifact GitHub Actions de 30 jours.
- APK debug signée automatiquement par la clé debug Gradle du runner; installable, mais non destinée à Play Store. Chaque build runner génère une clé debug temporaire.

## Résultat de cette première génération
- PR #18 fusionnée: https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/pull/18
- Commit merge: `6e30bd2eefb1c69a1311025df9fa520ce31f6574`
- Android APK workflow #1: SUCCESS: https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46252203726
- Artifact: `zodiaque-28-lettres-android-apk`, 3,846,883 bytes, expiration 2026-12-29.
- APK extracted: `app-debug.apk`, 4,209,123 bytes.
- SHA-256: `203179749287ec7cdc9435915cf271b462a723ab7902e8a8d9b79806b1e91992`
- Validation archive ZIP: OK; APK signature block present; `jarsigner -verify` passed.
- Contenu contrôlé: AndroidManifest.xml, classes.dex, assets/public/index.html, manifest.webmanifest et runtime Astronomy Engine local.

## CI et déploiement
- PR Validate #244: SUCCESS.
- PR Quality Gate #203: SUCCESS.
- Main Validate #245: SUCCESS.
- Main Quality Gate #204: SUCCESS.
- GitHub Pages deploy #145: SUCCESS.
- Pages build/deployment #306: SUCCESS.

## Récupération et installation
Télécharge l'APK de cette conversation (lien fourni dans le rapport), ou récupère l'artifact dans le run Android APK #1. Sur Android, ouvre le fichier APK, autorise temporairement l'installation depuis cette source si le système le demande, puis confirme l'installation.

## Limites et prochaine tâche
- APK debug, pas une release Play Store.
- Signature debug temporaire: pour installer une future APK comme mise à jour, Android peut demander de désinstaller la version précédente.
- L'installation physique et le fonctionnement WebView hors connexion restent à tester sur appareil.
- Aucun secret, backend production, paiement ou service payant n'a été touché; aucun coût n'a été engagé.
