# Progress — Android PWA manifest installability guard

Date: 2026-11-29

## Repository state reviewed
- Default branch: `main`; latest verified commit before this task: `4a0a745170f28846b4abb40b643d4916d1465c67`.
- App version: `1.5.38`; no open issues.
- Open PR #1 is the Firebase account/profile draft and remains untouched.
- Vercel combined status on main was successful. The GitHub Actions run wrapper returned no runs for the PR head or main (it exposes PR-triggered runs only); this is not treated as a CI pass.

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
- This note: task, validation and limits.

## Validation
- Local clone attempt failed: `git clone` could not resolve `github.com` (DNS). No local test results are claimed.
- GitHub Actions run listing returned empty for both the code commit and PR head; only the Vercel check was available. CI therefore remains unverified, and PR #15 is intentionally not merged.
- Vercel status for code commit `db8901978b9c79f2c4c19051454f84ca3fbbc5ae` was SUCCESS. The latest branch-head deployment for `2575b21841b652e12a0064f5af005c2dc6b881b3` is now READY, verified via Vercel deployment lookup: `https://zodiaque-28-lettres-preview-1ju69l96e-eddiecoulibaly1-dotcom.vercel.app`.
- GitHub Pages is not deployed for this unmerged branch and its post-merge status cannot be checked yet.

## Risks / next
- Static manifest tests cannot prove Chrome Android's install prompt, launcher crop, standalone launch, forced-close relaunch or offline behavior on a physical device.
- Next priority: recover CI visibility and verify the Preview status, then run Android/Chrome installability and offline navigation/primary-module tests. Keep PR #15 open until required CI is green.
