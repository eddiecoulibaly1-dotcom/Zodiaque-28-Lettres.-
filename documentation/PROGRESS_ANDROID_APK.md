# Progression Android APK

## Objectif
Créer une APK Android installable pour Zodiaque & 28 Lettres sans secrets, frais, backend ni service payant.

## Implémentation proposée
- Capacitor configuration: `capacitor.config.json` (`com.zodiaque28.lettres`, `dist`).
- Script `scripts/build-android-web.mjs`: prépare un bundle local avec le runtime Astronomy Engine, référentiels, icônes et modules.
- Workflow `.github/workflows/android-apk.yml`: génère le wrapper Android avec Capacitor, compile `assembleDebug`, puis publie l'APK comme artefact GitHub Actions de 30 jours.
- APK debug signé automatiquement par la clé debug Gradle du runner; il est installable mais n'est pas une APK de publication Play Store. Chaque build runner génère sa clé debug temporaire.

## Déclenchement
- Automatique sur les commits main qui touchent les ressources applicatives/native wrapper.
- Manuel depuis GitHub Actions → Build Android APK → Run workflow.

## Tests
- `tests/validate_android_apk.mjs`: configuration Capacitor, workflow et présence des étapes APK.
- `tests/validate_android_apk_bundle.mjs`: vérifie les ressources critiques copiées et nettoie `dist`.
- Le build Android lui-même est vérifié par Gradle dans le workflow, puis l'APK est uploadée.

## Limites
- APK debug, non destinée à Play Store.
- Installation Android physique et fonctionnement WebView hors connexion doivent encore être testés sur appareil.
- Le workflow Android est lancé après fusion sur main; une APK ne peut être annoncée disponible qu'après succès Gradle et upload artifact.
