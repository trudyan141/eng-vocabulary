# Production Pami check · 2026-10-15

User requested testing missing Pami images at production /practice. Repo main HEAD a0c4a4e5ac0a5d94723dacf41b9d41bdead2f835; prior dirty CSS/audio work preserved.

Confirmed in user's native Chrome production tab: Settings → Bạn đồng hành Pami is OFF. Pami expression gallery renders all sprites correctly despite companion disabled (preview=true). Production CSS has valid sprite background rules; small/large atlas and avatar all return200 image/webp. ChibiMascot returns null when mascotEnabled=false unless preview, which also hides decorative cats inside activity cards while purple art wrappers/icons remain.

Decision: no deployment/asset fix needed for reported symptom. No source changes, user preference toggles, storage exports/resets, credential reveals or provider requests. Browser remains on Settings at visible Pami switch/gallery for user action. Next: enable Bạn đồng hành Pami to display cats on /practice. Future UX refinement could distinguish decorative illustrations from companion visibility, but no new scope selected here.

Evidence: evidence.json and ignored .local/pami-prod-check HTTP artifacts. No build/tests required for read-only diagnosis. Tool browser entrypoint failed policy initialization; native Chrome inspection succeeded. Python TLS CA setup failed; curl verification remained enabled and succeeded.

## User correction / implementation in progress
User clarified the intended behavior: turning off the companion should hide only floating Pami. The earlier suggested workaround is superseded by this requirement. Remove settings gating from reusable ChibiMascot, retain FloatingPami's existing gate, and clarify settings help. Verify off/on, card artwork, reload, keyboard and contextual artwork on a production build with isolated browser fixtures. No production deployment authorized.
