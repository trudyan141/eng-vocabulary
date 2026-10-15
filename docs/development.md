# Local development

Use Node 24 LTS (`.nvmrc`) and npm/package-lock. V3 selects npm as the canonical workflow; package.json still advertises yarn until W0-TOOLCHAIN corrects metadata. Do not generate a yarn lock or convert package-lock during docs/resume. Use `npm ci` only when dependencies need installation. The rebuild was initially measured on Node 23.11.0; final evidence records the actual runtime. Never deploy or push without a human request.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
npm run check
npm run build
npm start -- --hostname 127.0.0.1 --port 3000
```

- `npm run check`: docs/skill references, TypeScript, data/audio regression tests and lint.
- `npm run test:e2e`: isolated browser contexts and mocked external providers; no real key is needed. Run against production build. Set `E2E_BASE_URL` to an existing local preview, or let Playwright start one.
- `npm run perf -- --url http://127.0.0.1:3100 --label current`: three mobile Lighthouse runs on five routes; JSON in `.local/performance/current`. Chrome must be installed (override `CHROME_PATH` if needed).
- `.env*` stays ignored. Read key names from code only; never copy secret values into task docs or reports.
- Existing integration keys remain in the browser. Opening another port gives an isolated origin and does not share production/local progress.

Baseline before the rebuild: production build and typecheck passed after npm ci. Lint had 34 errors and 23 warnings. Initial measurements are in `docs/performance/results.md`; do not treat these old checks as proof for new changes.

Approved rebuild task selection and risk-based checks: [START](ai/START.md), [VALIDATION](ai/VALIDATION.md). Existing baseline/checkpoint statements below describe earlier work, not v3 completion.

## Approved Pami v3 local preview

Current isolated production output uses `NEXT_DIST_DIR=.next-v3 npm run build -- --webpack`, then `NEXT_DIST_DIR=.next-v3 npm start -- --hostname 127.0.0.1 --port 3102`. Webpack is explicit so comparison matches the audit; CI uses the same selected build command. This does not modify the pre-existing dev server/output. Never identify a stale3001 app or3116 static prototype as the new build. User acceptance starts at `/skills`; `/` remains Dictionary.

Nine Skills types can run without credentials using original curated content. Configuring Gemini enables on-demand AI generation and transcript evaluation; failures offer retry or explicitly curated/unscored mode. Local data belongs to the browser origin: localhost,127.0.0.1 and different ports have separate IndexedDB. Use Settings export/import to move it; do not reset the old origin.

`npm run check` includes schemas, IndexedDB upgrade/CAS, backup collision/recordings, shared provider, generation lease/StrictMode, diagnostic, curriculum, scoring and progress. Production E2E uses `E2E_BASE_URL=http://127.0.0.1:3102 npm run test:e2e`. When overlapping runs are needed, set a unique `E2E_OUTPUT_DIR` and `PLAYWRIGHT_HTML_OUTPUT_DIR`; otherwise Playwright deletes another run's trace files. `LONG_SESSION=1` enables the10minute soak separately. Physical microphones, real paid providers and HTTPS install/offline remain manual checks.
