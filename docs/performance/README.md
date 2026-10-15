# Performance evidence

Use production `npm run build` then `npm start`. Keep reports in ignored `.local/performance/`; commit concise conditions/results here. Compare equivalent routes/data/cache/throttle settings, at least three runs, median plus range. Separate external AI/TTS latency from UI responsiveness.

Targets: field mobile p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Lighthouse navigation does not measure real interaction INP. Missing CrUX data is unavailable, not passing. Start route JS budgets around 300KB compressed and record justified exceptions after measurement.

Journeys: search, collection/review, reader/translation/audio, dictation/typing, speaking and settings. Test cold and warm navigation. Use fixed API fixtures for UI comparisons, then real integration separately. Inspect input long tasks, pending timers, network duplication and audio cleanup.

Initial source hypotheses: repeated voice loading, duplicate paragraph translations, large stateful components, News OG-image fanout, synchronous history writes and unused dependencies. Fix only supported bottlenecks. Baseline/final evidence is recorded in `results.md` once collected.
