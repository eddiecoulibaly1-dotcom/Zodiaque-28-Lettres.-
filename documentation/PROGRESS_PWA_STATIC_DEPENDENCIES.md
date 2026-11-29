# Progress — PWA static dependency coverage

Date: 2026-11-29

## Snapshot
- Repository: `eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-`
- Main baseline: `8a41c5fc1e5b3829419b744f2dfbdf98fe8dc411` (version 1.5.38)
- Main validation run #238 and Quality Gate #197 succeeded before this task.
- Open draft PR #1 (Firebase profiles/accounts) remains untouched.
- No issues are open; Android device validation and real airplane-mode validation remain outstanding.

## Task
Strengthen the PWA offline integrity validation so the offline cache inventory is checked against the actual static dependency graph, not only against the Service Worker and diagnostic inventory lists.

## Change
- Extend `tests/validate_pwa.mjs` to extract local `script src` and `link href` resources from `index.html`.
- Traverse static JavaScript module imports (including literal dynamic imports) and CSS `@import` / `url()` references.
- Require every local resource to be relative to the deployment base and included in the precache inventory.
- Verify referenced scripts and stylesheets exist before recursive inspection.
- Keep external URLs outside the offline asset graph.

## Validation
- The main inventories were audited through the GitHub file API: Service Worker `ASSETS` and PWA diagnostic `REQUIRED` contain exactly 41 entries with no difference.
- The HTML dependency graph was inspected: all 22 local HTML `script/link` references are present in the cache; `app.js` has one static import, `./astronomy.js`, also cached. No external font/import URL was found in `styles.css`.
- Full `npm run validate`, syntax checks and CI are required on this branch before merge. No local clone or full local run is claimed.

## Scope / risks
- Test and documentation only; no application runtime, PWA cache version, assets, manifest, backend, secrets, accounts, paid services, payment or production data changes.
- Static scanning does not discover resource paths assembled dynamically at runtime; such dependencies still need explicit inventory entries and dedicated tests.

## Next priority
- Android Chrome install/standalone and physical airplane-mode test, unavailable from this automation environment.
- If no physical device is accessible, continue static/mobile accessibility audits without claiming on-device validation.
