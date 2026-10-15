# Verification and artifact guide

Latest revision: **Chibi School Club v2**. See [UI update](chibi-ui-update-vi.md) and [visual task checkpoint](../chibi-theme-revision-2026-10-15/progress.md). New screenshots: [Sunshine desktop](evidence/chibi-sunshine-desktop.png), [Sunshine mobile](evidence/chibi-sunshine-mobile.png), [Sakura](evidence/chibi-sakura-desktop.png), [Mint](evidence/chibi-mint-desktop.png), [lesson](evidence/chibi-lesson-mobile.png). [Browser checks](evidence/chibi-browser-checks.json) and [selected token contrast](evidence/chibi-contrast.json) are for prototype v2. Original screenshots/checks below describe v1 or the unchanged app baseline, not current visual acceptance.

Audit date15/10/2026. Main source files remain unchanged from the145-file inventory; pre-existing work preserved.

Open [plan](plan-vi.md) first, then [interactive design](design-review.html). Local browser preview: http://127.0.0.1:3116/design-review.html. In the prototype choose A/B/C using the top selector; Today→Roadmap→lesson demonstrates proposed hierarchy; More on mobile exposes Dictionary/Settings/Progress. It is an illustrative prototype with sample data, not a repaired application.

Readable screenshots: [desktop](evidence/proposal-desktop.png), [mobile](evidence/proposal-mobile.png), [lesson mobile](evidence/proposal-lesson-mobile.png), [night mobile](evidence/proposal-night-mobile.png). Tested320/390/430 via browser viewport; [compact observations](evidence/prototype-checks.json). Screenshot capture required explicit clip bounds for faithful mobile captures; final screenshots use those bounds. Browser viewport override reset.

Current source npm run check passed14tests/types/lint/docs. Production snapshot build passed. One existing desktop navigation E2E was deliberately selected and failed expected5/actual7 links at tests/e2e/app.spec.ts:30. No claim of a green integration suite. Source git diff --check has a pre-existing blank EOF warning at globals.css:226. Final docs check passed and prototype embedded JS passed node --check.

[Production measurement conditions and results](performance.md), [API fixtures](evidence/api-reproductions.json), [research metadata](evidence/skill-research.json), [source inventory](evidence/source-inventory.json). Longer logs remain ignored under .local/audit-2026-10-15; no secrets or real private transcript bodies saved.

Reproduction screenshots: [Dark selected but still light](evidence/dark-selected-still-light.png), [unsupported exercise blank](evidence/unsupported-exercise.png). Existing app3001 remained untouched; isolated snapshot3115 was stopped at handoff. Only review3116 remains serving task artifacts.

## v3 interaction / Pami Kitten review · 15/10/2026

Scope: static design-review.html and proposal docs only. Generated original nine-pose kitten atlas and close-up avatar with built-in imagegen; prompts and PNG masters saved in assets/. WebP derivatives total164576bytes; only WebP referenced by UI and favicon. No app source/dependency/learner-storage changes.

Observed Chrome browser checks: all11prototype screens desktop1440px; all11 at320/390/430 (33samples), fourthemes Today atthree widths (12samples), CTA bottom541–560px in844px viewport, no horizontal overflow in checked states. All9gallery poses/copy checked; keyboard avatar greeting and click affection, hidePami, manual reducedmotion preserving text/pose, More Escape/focus tested. OS reduce CSS inspected; not emulated or tested on physical mobile.

Exercise: empty does not grade; wrong shows sample/explanation and retains draft; correct locks input/advances; fivequestions complete produced5/5, one retry, zero skipped. Listening: actual browser speech enters playing, stop/repeat/navigation returnsidle. Cues correct/retry observed as WebAudio active states; mutedfeedback remains visible. Speaker output was not recorded/listened through a capture tool. Word search empty, cardflip, articleword save, dictionaryunknown/known/Enter, keyboard chart selection checked. Idle reminder message observed in live region; pose returns after6seconds.

Evidence: [browser states](evidence/motion-sound-browser-checks.json), [scope/source hashes](evidence/motion-sound-scope-check.json), screenshots pami-today-mobile / pami-gallery-mobile / pami-complete-mobile / motion-sound-correct-mobile / motion-sound-retry-mobile. Browser logs contain recurring “Could not establish connection. Receiving end does not exist.” (also seen before this revision); no claim of a clean console. A test locator initially matched two Tra từ buttons and was narrowed to #lookupButton; this was automation ambiguity, not an app failure.

Validation: review.js and feedback-audio.js node syntax checks passed; fiveaudio lifecycle tests passed (mute, pendingresume cancellation, rapidrepeat bound, speechreplacement/cancel, hiddentab/voice priority); HTML asset refs exist; npm run check:docs passed43active docs at this stage. Original145source/scripts/tests hashes unchanged. Full app builds/Lighthouse not rerun for this docs/prototype-only revision; prior app defects and performance baseline remain separate.
