# Progress — Maskable PWA icon audit

Date: 2026-11-29

## Scope and priority
Continued the Android/PWA installability audit. The manifest already declares the 512px PNG with `any maskable`, and the 512px SVG's key artwork (zodiac circles, crosshair, centered Arabic numerals) appears within the central 80% maskable safe square. The existing automated PWA test verified PNG dimensions and manifest purpose, but did not guard the artwork geometry against later changes.

## Change
- Added `tests/validate_maskable_icon.mjs` to verify the manifest's 512px PNG declaration and dimensions.
- Added geometric assertions for the current 512px SVG's circles, crosshair and numeral placement against the central 80% square.
- Added the test to the `npm run validate` chain in `package.json`.
- No application runtime code, assets, cache inventory, app version, backend, secrets, payments or production data changed.

## Validation
- Static review of the new test and source SVG: expected geometry fits the central safe square.
- Full `npm run validate` and CI remain pending on the pull request; do not report them as passing until the workflows complete.
- The automated test checks the PNG signature and 512x512 IHDR dimensions, but cannot prove the PNG's pixel artwork matches the SVG or visually confirm maskable crop on Android.

## Risks / remaining
- Physical Android install and launcher crop remain untested.
- Inspect the 512px PNG on an actual launcher / maskable preview and verify text/icon crop; device/browser access was not available during this audit.
- GitHub Actions and Vercel Preview should be checked after PR creation; merge only after required CI passes.

## Next priority
Continue with Android installability validation (manifest/icon review, standalone launch, appinstalled flow), then physical-device offline/airplane-mode testing across primary modules.
