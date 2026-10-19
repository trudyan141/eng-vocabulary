# Earlier blanket source guard · superseded

The blanket restriction below is historical. The latest user request requires grading usable speaker recordings and existing takes; [per-take eligibility and explicit reference review](eligibility.md) supersede it.

20/10 user reports staying silent while MacBook speakers play, yet the app gives90 and a target badge. Earlier DTLN synthetic echo attenuation passed, but attenuation is not attribution. The grader receives only processed audio; one remaining intelligible model voice can satisfy blind transcription and reference matching. Raising an RMS threshold or changing a prompt cannot establish who spoke. No additional user recording was inspected or uploaded this turn.

## Decision and behavior

-Keep continuous speaker Shadowing capture/playback and local comparison for practice. **Exclude that mixture from grading**, regardless of apparent signal, transcript match or provider score. This is a conservative grading restriction, not a claim that physical acoustic separation is fixed.
-Persist optional `captureMode` from the capture route: `speaker`, `headphones`, `solo`. Headphones are explicitly selected by the learner; the browser does not verify what output hardware is physically used. Existing unknown-source shadow/echo recordings fail closed; retell retains its separate no-model flow. No automatic legacy regrade, destructive migration or guessed source tag.
-Use the same policy for auto/manual client grading, active/completed result display, and the server. Client blocks before reading/encoding/uploading the Blob; API returns insufficient/null with no Gemini request even if a hypothetical provider would give90. Invalid source values return422. Old audio and feedback stay stored/playable; unsafe/unknown old points are not presented as achieved targets.
-“Thu giọng riêng để chấm” opens the shared popup with the same target phrase. Up to30s manual recording, no TTS/model playback, no practice tail; Done completes recording and closes popup. It saves a new `echo`/`solo` take before ordinary automatic exact-reference grading. Original simultaneous recording remains separate. Escape/hidden/route/mic denial must release resources and never append partial audio. Retell semantic grading is unchanged.
-The blocked result uses existing neutral styling and gives the recovery path. No new settings panel, CSS variant, approval step, phonetic metric, expert calibration or compulsory completion evidence. Learning completion/proficiency remain unscored by this change.

## Evidence and limits

`tests/shadowing-source-guard.test.ts` first reproduces a false90 using synthetic model-only speech and a deliberately flattering provider. Before the guard, speaker and missing-source cases score90; after it, both are insufficient/null with zero provider calls. Valid solo/headphone/retell routes still invoke audio grading. Separate tests cover client no-read/no-upload, invalid source, additive checkpoint/history/backup preservation, and unchanged IPA shared-endpoint behavior.

Production browser tests use real local DTLN with synthetic speaker-only microphone echo, then inject an old false90 only into isolated fixture storage. They verify no upload/high badge before/after reload, no legacy Blob/feedback deletion, a new solo capture without any model source, ordinary grading after save, and cancel/denied/viewport/theme/zoom states. Input-matched results: `source-evidence.json` and the current checkpoint.

No guarantee of physical speaker separation or live Gemini accuracy follows from those checks. A configured headphone route is not hardware attestation. Quiet solo/headphone recordings still rely on the existing signal/quality and provider checks; no biometric speaker verification is claimed.
