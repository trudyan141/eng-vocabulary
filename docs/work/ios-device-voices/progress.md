# iPhone installed voices: current checkpoint

Goal: investigate Ava Premium on iPhone12 (user reports iOS26.6), other browsers, and improve honest device diagnosis.
Branch/HEAD: fix/news-retention-50 / 35a9408050856fe5f8a919b2b0a0257b7a23c28c. Existing news retention/count edits preserved. Local only, no commit/push/deploy or learner database access.

Implemented: Settings subscribes to voiceschanged and foreground while browser catalogue is requested. New “Kiểm tra giọng thiết bị” shared popup lists raw voices across every language with name/URI/device-online labels, Ava presence and loading/empty/error/retry states. No upload, invented voice, automatic saved-choice change or speech on opening. Synchronous enumeration failures are caught; unmount aborts pending work.

Findings: Ava is not filtered by the English service. VoiceOver selection is separate from Web Speech. WebKit290497 reports downloaded voices absent. Chrome/Firefox/Edge iOS ordinary builds use WebKit; changing browser is not an established bypass. Native AVSpeechSynthesisVoice has Premium support, but using it in product requires a separately implemented native wrapper/bridge and device validation. Immediate independent workaround: iPhone Accessibility → Read & Speak → Voices and Speak Screen/Selection; select installed Ava there, not solely VoiceOver.

Evidence: [input hashes and results](evidence.json). Production Turbopack build passed. npm run check passed (286 tests, 2 skips, docs/CSS/typecheck/lint); final modified component/test passed scoped lint and typecheck; docs check passed. Production E2E4/4 on Chrome desktop/mobile emulation covers late Ava, raw other languages, selected voice, focus restore, long lists at five widths/four appearances, enlarged text and loading/empty/error/retry. Synthetic immediate API error initially crashed popup, fixed through Promise error boundary; repeated test passed. Screenshots inspected; temporary server stopped. Build-generated tsconfig includes removed without altering original configuration.

Limits: no physical iPhone or real installed voice test. Root font enlargement is not actual Safari pinch zoom. No native bridge built or claims of unlocking Ava. New code is not on live Vercel site.
Next: review local changes, then when separately deployed/opened on physical device use Settings → Browser → Kiểm tra giọng thiết bị to read the actual OS-exposed catalogue. No need to rerun matching synthetic checks absent source changes.
