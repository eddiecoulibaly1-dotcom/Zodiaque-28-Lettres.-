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
- Local smoke test: `node --check tests/validate_maskable_icon.mjs` and isolated execution against the manifest, SVG source, and a temporary PNG IHDR fixture passed. This does not substitute for the real PNG pixel inspection.
- CI Quality Gate run #185: SUCCESS; Validate run #226: SUCCESS. Logs explicitly include `OK — 512px maskable icon declared, PNG dimensions valid, and essential SVG artwork fits the central 80% safe zone.` Full `npm run validate` passed on GitHub Actions.
- The automated test checks the PNG signature and 512x512 IHDR dimensions, but cannot prove the PNG's pixel artwork matches the SVG or visually confirm maskable crop on Android.

## Risks / remaining
- Physical Android install and launcher crop remain untested.
- Inspect the 512px PNG on an actual launcher / maskable preview and verify text/icon crop; device/browser access was not available during this audit.
- PR #14 was merged after both required CI workflows passed: merge commit `e1f13388eb7bd7496b0c654ed4a4a706453dc748`.
- Vercel Preview on branch head was READY (status success): `https://zodiaque-28-lettres-preview-8gtpkwc7a-eddiecoulibaly1-dotcom.vercel.app`.
- Vercel main after merge was READY (status success): `https://zodiaque-28-lettres-preview-j7tjxy482-eddiecoulibaly1-dotcom.vercel.app`.
- Browser inspection of these URLs was not available; GitHub Pages post-merge status remains unconfirmed.

## Next priority
Continue with Android installability validation (manifest/icon review, standalone launch, appinstalled flow), then physical-device offline/airplane-mode testing across primary modules.
