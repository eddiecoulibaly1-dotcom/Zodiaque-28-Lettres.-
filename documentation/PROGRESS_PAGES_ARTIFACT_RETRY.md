# Progress — GitHub Pages deployment retry guard

Date: 2026-11-29

## Repository snapshot
- Default branch: `main`, merge commit `f62b3391f96f85bfab298c96c43c9331548fe203` (PR #16).
- Application version: `1.5.38`; no open issues.
- PR #1 Firebase account/profile remains a draft and is untouched.
- PR #16 was squash-merged after Validate and Quality Gate both passed on its final head.
- Main Validate run `46245201615` and Quality Gate run `46245201600` completed SUCCESS on merge commit `f62b3391`.
- Main Pages run #140 (`46245201633`) completed SUCCESS, first deploy attempt; page URL: `https://eddiecoulibaly1-dotcom.github.io/Zodiaque-28-Lettres.-/`.
- Vercel production deployment for main merge commit `f62b3391` is READY: `https://zodiaque-28-lettres-preview-hjmq241kb-eddiecoulibaly1-dotcom.vercel.app`.

## Priority / diagnosis
Investigated the failed GitHub Pages deploy on main commit `96a7c5c2906cd62ec14bdf92647ad93ebdd2794f`, run `46240747397`, job `141276753812`.
The application validation and artifact upload both succeeded. Artifact `github-pages` was finalized with ID `15302260205`, but `actions/deploy-pages@v4` queried artifact metadata immediately and got zero artifacts. The job log explicitly reports `Found 0 artifact(s)` and `No artifacts named "github-pages" were found`. This is a transient GitHub Actions/Pages artifact metadata propagation failure, not an application test failure. A later main Pages run for commit `cd16adc` succeeded.

## Changes on branch `fix/pages-artifact-metadata-retry`
- `.github/workflows/pages.yml`: bounded deploy retry: attempt 1; wait 10 seconds and attempt 2 on failure; wait 20 seconds and attempt 3 on repeated failure. The third attempt remains fail-fast. Environment URL falls back to the output from whichever attempt succeeds.
- `tests/validate_pages_workflow.mjs`: regression checks for exactly three attempts, failure gating, retry delays, final fail-fast behavior, output fallback, upload and validation steps.
- `package.json`: run the new workflow regression check within `npm run validate`.
- This is CI/workflow hardening only. No app runtime, cache version/inventory, manifest, icons, backend, secrets, paid services, accounts, payment, private data or production data changed. App version stays `1.5.38`.

## Validation
- Isolated `node --check` and the workflow regression test against the proposed YAML: PASS.
- GitHub Actions Validate run **#235** (`46245131071`) and Quality Gate **#194** (`46245131000`) both completed **SUCCESS** on head `ec498732a0ee1c8d65232769dd8f3f98ed6ed146`; both execute the full `npm run validate` pipeline, including the new retry guard.
- Local full repository validation was not run: the GitHub clone/DNS failure persists from earlier runs. GitHub Actions will be the authoritative full validation.
- GitHub Pages main deployment is confirmed successful on merge commit `f62b3391`, run #140; first deploy attempt succeeded (no retry required).
- Vercel main deployment is READY on merge commit `f62b3391`.
- Browser visual inspection is unavailable.

## PR
- PR #16: https://github.com/eddiecoulibaly1-dotcom/Zodiaque-28-Lettres.-/pull/16 — **merged**; merge commit `f62b3391f96f85bfab298c96c43c9331548fe203`.

## Risks / next
- Retry mitigates short-lived artifact listing inconsistency, but cannot guarantee recovery from sustained Pages/API outages; the final attempt still fails the workflow as intended.
- The retry may add up to 30 seconds to a failing deploy.
- Next priority remains Android physical install and offline validation; that cannot be truthfully completed without a real device/browser environment.
