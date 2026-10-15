# Pami companion visibility · 2026-10-15

Complete locally. User clarified that disabling Pami must hide only the floating draggable companion, preserving all contextual/card artwork. The earlier diagnosis correctly found the OFF switch but the suggested “turn it on” workaround did not satisfy that requirement and is superseded.

Implementation: ChibiMascot no longer subscribes to mascotEnabled or hides contextual artwork. Removed the now-unnecessary gallery preview bypass. FloatingPami retains its existing visibility/lifecycle gate; no preference/schema migration. Settings help explicitly says that turning it off only hides the floating Pami.

Verification: npm run check passed (94 tests, docs, typecheck and lint); isolated webpack production build passed. Targeted production Chrome E2E4/4 passed across390x844 and1280x900: hide via menu,9 card images + actual asset decoding, reload persistence, all four themes, gallery + Today hero, reduced motion, keyboard reenable and existing drag/resize/hide. Reviewed mobile/desktop Sunshine screenshots. See visibility-evidence.json and ignored .local/pami-visibility logs/screenshots. No physical device/production deployment claim.

Repo started at main a0c4a4e5ac0a5d94723dacf41b9d41bdead2f835 with pre-existing CSS/audio work preserved. Checkout was externally committed during verification to877710d8fe9739d23f3191cbd569e86760d965fc; agent did no staging/commit/push/branch change. All work stays local. Temporary verification server on3119 stopped after checks; existing servers untouched.

Original production evidence remains in evidence.json: gallery assets rendered and three asset URLs returned200, while companion preference was OFF. Browser policy initialization failed; native Chrome inspection succeeded without changing the user's production preferences.

Next operation: deploy the revision containing this fix through the user's normal deployment workflow and confirm /practice with the existing OFF preference. No remaining local implementation steps.

## Remove duplicate listening mascot · 2026-10-15
User requested removing the small Pami with “Cứ nghe theo nhịp của bạn nhé.” because the global floating companion already exists. Removed only that trailing ChibiMascot from DiagnosticListening in src/components/skills/DiagnosticUI.tsx. Other contextual artwork and FloatingPami unchanged. No storage/provider changes.

Verification: Node24.14.1 `npm run typecheck` and `npx eslint src/components/skills/DiagnosticUI.tsx` passed; `git diff --check` passed. Logs: .local/pami-listening-duplicate/typecheck.log and lint.log. Source inspection confirms the requested JSX/message is removed; no new tests for this reversible presentational deletion, no runtime/build rerun or production deployment claimed.

HEAD877710d8fe9739d23f3191cbd569e86760d965fc. Input SHA256: DiagnosticUI.tsx=3f5be7276265766242ee320f66ec18d4734b03a0bc92f37528c1794cabb5d546; unchanged FloatingPami.tsx=9704ffc9d8443df23a9d8d693d9ec78a97df345e653d49b675aa78e6b54ded74. Existing work preserved. Next: include this source deletion in the user's next deployment and confirm the assessment listening footer has no duplicate mascot.
