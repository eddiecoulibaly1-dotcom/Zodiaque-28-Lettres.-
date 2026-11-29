# Progress — Android PWA manifest installability guard

Date: 2026-11-29

## Repository state reviewed
- Default branch: `main`; base commit: `4a0a745170f28846b4abb40b643d4916d1465c67`.
- App version remains `1.5.38`; no open issues.
- PR #1 Firebase account/profile draft remains untouched.
- PR #15 was squash-merged after both required PR workflows passed.

## Priority and work
Continued the Android/PWA installability audit. Existing manifest already had relative identity/scope/start URL, standalone display, PNG 192/512 icons and 512 maskable purpose. The existing PWA test verified several values but did not guard all install-critical metadata.

Updated `tests/validate_pwa.mjs` to require:
- non-empty manifest name, short_name and description;
- `display: standalone`;
- explicit valid six-digit theme/background colors and HTML theme-color parity;
- deployment-relative identity/start_url/scope;
- unique icon sources, relative/non-absolute paths and existing icon assets;
- 512px PNG purpose includes both `any` and `maskable`;
- existing PNG header/dimension and SVG fallback checks remain.

Self-review caught and fixed an overly strict initial assertion that required icon paths to begin `./`; manifest-valid paths such as `icons/icon-192.png` are now accepted while absolute paths and URL schemes are rejected.

No application runtime, assets, manifest values, version, cache inventory, backend, secrets, paid services, payments or production data were changed.

## Files
- `tests/validate_pwa.mjs`: stronger installability regression guard.
- `documentation/PROGRESS_PWA_MANIFEST_INSTALLABILITY.md`: this audit and results.

## Validation
- Local clone attempt failed: `git clone` could not resolve `github.com` (DNS); no local full validation is claimed.
- Isolated `node --check` of the full updated test source: SUCCESS.
- Synthetic manifest assertions: SUCCESS; valid relative icon paths (with or without `./`) accepted, absolute paths and URL schemes rejected.
- GitHub Actions PR runs on head `93e1620d644edceb967cb3f66c98d892cbc7fbae`: Validate run **#232 SUCCESS** and Quality Gate **#191 SUCCESS**. Both jobs completed setup, dependency installation, Astronomy Engine preparation and the full `npm run validate` step successfully.
- PR #15 was squash-merged; main commit `96a7c5c2906cd62ec14bdf92647ad93ebdd2794f`.
- Vercel Preview READY on PR head: `https://zodiaque-28-lettres-preview-1ju69l96e-eddiecoulibaly1-dotcom.vercel.app`.
- Vercel main deployment READY for merge commit `96a7c5c2906cd62ec14bdf92647ad93ebdd2794f`: `https://zodiaque-28-lettres-preview-qis3l9jpi-eddiecoulibaly1-dotcom.vercel.app`; aliases include `https://zodiaque-28-lettres-preview.vercel.app`.
- GitHub Pages post-merge deployment is not confirmed through available tools. Visual inspection of Vercel/Pages in a browser was unavailable.

## Risks / next
- Static manifest tests cannot prove Chrome Android's install prompt, launcher crop, standalone launch, forced-close relaunch or offline behavior on a physical device.
- Next priority: Android/Chrome installability and real offline navigation/primary-module tests, then confirm GitHub Pages deployment. No device test is claimed.
