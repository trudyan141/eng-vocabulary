# Edge speech startup · 2026-10-15

Implemented locally on main at a0c4a4e5ac0a5d94723dacf41b9d41bdead2f835. User clarified startup wait, not delivery speed. Pre-existing globals.css and docs/work/css-source-fix changes preserved. No commit/push/deploy/data reset.

Decision: short opening synthesis for cold long Edge samples; prepare one clip ahead while playing, retain full-cache fast path, reuse existing chunk cache keys, remove optional Edge cache writes from playback's critical path. Provider/voice/rate unchanged. See task_plan.md, findings.md and evidence.json.

Verification: npm run check passed (94 unit/integration tests + docs/typecheck/lint). Isolated production webpack build passed. Chrome desktop and mobile emulation: new Edge test2/2 passed; existing browser audio/rate test2/2 passed. New tests cover ordering, config/text preservation, cached replay, quota error, lookahead error, stop/late replies; browser uses real HTML audio events with synthetic WAV and mocked API. Hidden-tab event is simulated, not physical OS validation.

Live provider synthetic timing: first full-script attempt exceeded15s. Follow-up alternating3paired calls: opening201chars median3929ms (3205–11818), full590chars median7153ms (6729–7377). This measures provider synthesis only, with connection/order effects; not end-to-end app startup or guaranteed speedup. Physical devices/audible clip joins/live browser provider acceptance remain unverified. Slow provider responses can still cause initial or between-clip wait.

Initial failed assertions and corrections documented in findings.md. Next operation: user refreshes their existing local preview and tries a long listening item with their selected Emma voice; if still slow, measure that origin's API request/first-playing timing and check audible joins. Temporary verification server on3118 stopped after evidence capture. Existing servers untouched.
