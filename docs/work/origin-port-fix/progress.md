# Local origin port fix · 17/10/2026

- Goal: restore cloud requests after changing app port 3001 → 3000; remove duplicate account error.
- Checkout: `main`, HEAD `0a859fed24f8cbb370c359e77792fbe2208c26e1`. Extensive existing dirty work preserved; no branch/commit/push or database changes.
- Cause: ignored `.env` still configured APP_URL on localhost:3001, while app listens on localhost:3000. Same-port origin enforcement correctly rejected requests. Keep enforcement; update only APP_URL to localhost:3000, preserving other env values. Dev server reloaded env automatically.
- AccountSettings rendered the identical alert twice; removed its second occurrence. No CSS/layout rules changed.
- Before: anonymous synthetic POST `/api/cloud/sync` on 3000 returned `invalid_sync_request / origin_mismatch`. After config: 401 `unauthenticated`, proving origin guard passed without real credentials or learner data.
- Regression: `tests/e2e/cloud-origin-error.spec.ts` uses isolated mocked session/error. Red desktop run observed two alerts; env hot reload during that run also caused navigation/zero-alert retries. Green mobile + desktop: 2 passed. `tests/cloud-api.test.ts`: 3 passed, including CSRF rejection. Node24.14.1; browser checks against existing Next16.1.1 dev server, not production/device acceptance. Logs in ignored `.local/origin-port-fix/`.
- Next user operation: reload localhost:3000/settings and sync with existing session. Live authenticated upload not exercised. Different ports retain separate browser storage; no data moved/reset. New login may require localhost:3000/auth/callback in provider redirect configuration if it is not already allowed.
