# Pami v3 · mobile lab evidence

Production Next16.1.1 webpack, Node24.19/npm11.6, local127.0.0.1:3102. Lighthouse13.5 mobile simulation; each route3cold navigations, report medians and range. Full reports are ignored under `.local/performance/pami-v3-{before,after,final}/`; concise data/conditions are retained in [performance evidence](../work/approved-rebuild-v3/evidence/performance-local.json).

The first baseline Today samples overlapped browser tests and have a wider4.52–6.77s range. Treat before/after as a local comparison with this noise, not a causal guarantee. Final run is serialized after E2E. Analytics remains enabled; no tracking integration was removed to improve the score. Field CrUX/INP and physical-phone measurements are unavailable locally.

## Measured changes

- Mobile Pami atlas152734→41634bytes (same approved generated character); larger desktop derivative retained. Font Latin+Vietnamese52192bytes self-hosted and preloaded. Stop speculative prefetch of private learning routes before user intent.
- Reserve shell height and render stable Today content while IndexedDB opens; eliminate visible footer jumps. Correct lesson-player caption and destructive-button contrast failures found by Lighthouse.
- Collection5000words previously rendered5000cards/155224DOMnodes and first word3554ms; now40cards/1472nodes and109ms.500words609→93ms. These are single unthrottled navigation samples, not mobile p75. Filter across the full collection remains available.
- A valid fixture of100completed sessions plus100paragraph reader remains navigable; progress navigation121ms unthrottled. Full ten-minute idle/pause/resume/draft-reload soak passed. Fixture audio lifecycle covers denied mic, pause/Escape/hidden/navigation cleanup; physical audio quality is unverified.

## Budget exception E-LCP-01

Current final figures are in the linked evidence. Intermediate optimized medians were Today2.945s, Training3.404s, Progress3.258s, Settings3.012s: better than baseline but **not** the2.5s LCP target. TBT<75ms, exercise CLS0, first-party JS182–203KB, total transfer564–589KB and fonts55KB including HTTP overhead met their budgets in those samples. Lighthouse accessibility100 covers the audited state only.

This is an explicit local acceptance exception, not a passing field-performance claim. Trace insight identifies the client/IndexedDB-dependent heading on Training/Progress as the LCP element; Today previously discovered its CSS mascot after hydration. Rendering private learning data requires client hydration; the app keeps offline/local-first storage and existing analytics. Further shell/module-loading work and physical slow-device validation remain possible follow-up work; no fabricated data/SSR profile is introduced to meet a lab number.

## Final production · 3 cold runs per route

| Route | LCP median (range), s | TBT median, ms | CLS median | Total transfer, KB | First-party JS, KB |
|---|---:|---:|---:|---:|---:|
| `/skills` | 2.94 (2.94–2.94) | 68.0 | 0.0021 | 563.8 | 182.2 |
| `/skills/training?type=connected_speech` | 3.41 (3.40–3.41) | 71.0 | 0.0000 | 578.1 | 202.4 |
| `/skills/progress` | 3.25 (3.25–3.25) | 57.5 | 0.0000 | 564.6 | 183.1 |
| `/settings` | 2.98 (2.95–3.01) | 51.5 | 0.0000 | 589.0 | 202.5 |

Font transfer includes HTTP overhead (≈55.2KB). All four audited initial states score100 accessibility; that is scoped lab evidence, not certification of every interaction. Build ID `Nsr5RYBAfs4cyTaCo5WqZ`. No app code changed after these measurements.
