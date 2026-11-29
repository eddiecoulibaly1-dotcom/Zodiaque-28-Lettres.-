# Progress — PWA static dependency coverage

Date: 2026-11-29

## Repository snapshot
- Main merge commit: `4ff7a7be2ca603c62f0e74d22e0ef50789bab1e5` (PR #17, version 1.5.38).
- Main baseline before this task: `8a41c5fc1e5b3829419b744f2dfbdf98fe8dc411`.
- Open draft PR #1 (Firebase accounts/profiles) remains untouched.
- No actionable issues are open; Android-device install and real airplane-mode validation remain outstanding.

## Task and change
Strengthen PWA offline-integrity checks against the actual static dependency graph:
- `tests/validate_pwa.mjs` extracts local script/link references from `index.html`.
- Traverses JavaScript static imports and literal dynamic imports.
- Traverses CSS `@import` and `url()` references.
- Resolves resources relative to a simulated deployment subpath and rejects paths escaping that scope.
- Requires local HTML/module/CSS resources to be precached and referenced scripts/styles to exist.
- External schemes/hosts are not treated as local precache dependencies.
- Documentation is this file.

## Audit findings
- Service Worker `ASSETS` and diagnostic `REQUIRED` inventories each have 41 entries and are exactly identical.
- 22 local script/link resources in `index.html` are present in the precache.
- `app.js` imports `./astronomy.js`; this module is also precached.
- No external font/import URL was found in `styles.css`.
- Scanner syntax/regex review found and corrected an early malformed quote-regex before the final CI run.

## Validation and CI
- PR #17 head: `5ea14fdd92325128b18f7183522ac16c3272a7ef`.
- Validate #240: SUCCESS — [run 46250267485](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250267485).
- Quality Gate #199: SUCCESS — [run 46250267528](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250267528).
- Both workflows ran the complete `npm run validate`; their logs contain the new dependency-graph success message.
- PR #17 merged: [pull request](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/pull/17), merge SHA `4ff7a7be2ca603c62f0e74d22e0ef50789bab1e5`.
- Vercel Preview for the PR head: READY — https://zodiaque-28-lettres-preview-nm1vpdsoy-eddiecoulibaly1-dotcom.vercel.app (commit `5ea14fdd`).
- Post-merge main code commit `4ff7a7be`: Validate #241 SUCCESS ([run](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250300948)), Quality Gate #200 SUCCESS ([run](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250300970)); the initial Pages runs #142/#303 were cancelled by the following documentation push.
- Latest main documentation commit `7fcdcdf0`: Validate #242 SUCCESS ([run](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250332454)), Quality Gate #201 SUCCESS ([run](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250332366)), custom Pages deploy #143 SUCCESS ([run](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250332334)), and GitHub Pages build/deploy #304 SUCCESS ([run](https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/actions/runs/46250332175)).
- Vercel main deployment for `7fcdcdf0` is READY: https://zodiaque-28-lettres-preview-am8vuutcz-eddiecoulibaly1-dotcom.vercel.app.
- GitHub Pages deployment status is SUCCESS, but direct browser inspection of the URL was unavailable; no visual validation is claimed.
- Full local clone/test is not claimed because the GitHub clone/DNS route is unavailable in this environment; GitHub Actions provides the full validation evidence.

## Scope and risks
- Tests/documentation only; application runtime, version/cache, assets, manifest, backend, secrets, accounts, paid services, payments and production data were not changed.
- Static scanning does not discover dependencies whose URLs are assembled dynamically at runtime; those still need explicit inventory entries and tests.
- No physical Android device or real airplane-mode session was available.

## Next priority
1. Test install/standalone and offline operation on physical Android (including close/reopen in airplane mode).
2. If no device is available, continue a static/mobile accessibility audit without claiming on-device validation.
