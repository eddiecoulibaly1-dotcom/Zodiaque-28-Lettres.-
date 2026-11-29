# Progress — Android PWA manifest installability guard

Date: 2026-11-29

## Repository state reviewed
- Default branch: `main`; latest verified commit before this task: `4a0a745170f28846b4abb40b643d4916d1465c67`.
- App version: `1.5.38`; no open issues.
- Open PR #1 is the Firebase account/profile draft and remains untouched.
- Vercel combined status on main was successful. GitHub Actions run listing for main returned no PR-triggered runs through the connector (the wrapper filters PR runs only); this is not treated as a CI pass for main.

## Priority and work
Continued the Android/PWA installability audit. Existing manifest already had relative identity/scope/start URL, standalone display, PNG 192/512 icons and 512 maskable purpose. The existing PWA test verified several values but did not guard all install-critical metadata.

Updated `tests/validate_pwa.mjs` to require:
- non-empty manifest name, short_name and description;
- `display: standalone`;
- explicit valid six-digit theme/background colors and HTML theme-color parity;
- deployment-relative identity/start_url/scope;
- unique, relative icon paths and existing icon assets;
- 512px PNG purpose includes both `any` and `maskable`;
- existing PNG header/dimension and SVG fallback checks remain.

No application runtime, assets, manifest values, version, cache inventory, backend, secrets, paid services, payments or production data were changed.

## Files
- `tests/validate_pwa.mjs`: stronger installability regression guard.
- This note: task, validation and limits.

## Validation
- Local clone/runtime not available in this automation context; local test execution is not claimed.
- CI will run through the PR and must pass before merge.
- Vercel Preview will be checked on the PR head. Visual browser inspection may remain unavailable.
- GitHub Pages status is not yet confirmed.

## Risks / next
- Automated manifest checks are static; they cannot prove Chrome Android's install prompt, launcher crop, standalone launch, forced-close relaunch or offline behavior on a physical device.
- Next priority: verify installability against Android/Chrome device or browser emulation, then exercise offline navigation and primary modules; Pages deployment status remains an open verification item.
