# Per-take grading replaces blanket speaker blocking

20/10 user reports filtering/microphone now sounds acceptable, supplies a processed WAV that cannot be graded, then explicitly asks to fix it. Investigation confirmed the previous source guard blocked **every** speaker take before upload, regardless of audio. That restriction prevented false automatic90 but also rejected usable attempts. The supplied file was inspected read-only numerically in the previous turn:16kHz mono PCM16,5.2s, RMS−28.17dBFS, no clipped samples. No audition capability or exact original render/raw control for that file; no copies, transcripts or uploads of it in this implementation.

## Current behavior

New speaker captures compute compact source observations from synchronized mic, exact render and processed PCM. Eligible observations allow ordinary automatic Gemini grading of the processed take. Likely echo remains unscored. An unknown/short/quiet/ambiguous observation is not treated as proof of learner speech.

Older takes lack those observations. They remain excluded from **automatic** grading, but offer **Có giọng tôi · chấm bản này**. This explicit learner-requested review grades that existing Blob, without a replacement recording or fabricated source evidence. Request and saved feedback carry `sourceReview: learner-confirmed`; results say **Điểm tham khảo**, never automatically certify the target based on that assertion. Following the score-color correction, their numeric badge uses the same80–100 green/50–79 orange/0–49 red ranges; green reference results say **Làm tốt · Điểm tham khảo**. The separate label and **Cách chấm điểm** explanation preserve source uncertainty. Echo-dominated measured takes cannot bypass the guard this way. Solo readback/headphones remain available; headphone route is user configuration, not hardware detection. No mandatory extra recording for completion.

## Source observation

The existing Worker uses identical FIR-decimated mic/render16kHz, then delay search0–350ms on averaged2kHz samples (max≈16k observations/candidate), followed by Welch magnitude-squared coherence over1024sample Hann windows. Up to400windows cap work independent of take length. Raw coherence uses estimated acoustic delay; processed coherence also accounts for384sample DTLN delay. Use both: even an echo-only mic can leave low-coherence suppressed residual noise.

This follows the established idea of coherence-based double-talk observation; [research example](https://www.sciencedirect.com/science/article/abs/pii/S0165168400000499). The owned heuristic is **not** a reproduction or calibrated implementation of that paper. Thresholds are engineering guards tested on synthetic fixtures, not scientific speech/identity probabilities:

-Need≥700ms and≥12active render windows. Raw coherence≥.90 or processed≥.65 means likely echo. Values in the uncertainty gap do not auto-grade.
-Allow a grading request when raw<.85, processed<.35 and processed RMS≥−45dBFS. Gemini still checks actual speech/content/language/multiple intelligible voices; a faint background echo alone need not invalidate clear foreground speech. No numeric audio quality/CEFR metric is inferred from these observations.
-Compare numeric fields/version/ranges and captured duration at API entry. Source observations are not cryptographic attestation and do not protect against forged requests. They cannot distinguish every nonlinear/time-varying echo, near voice identical to the model, or noise source. Such device/room/perceptual performance remains separate.

## Retention and integration

Ordinary capture now holds raw mic and render at16kHz **temporarily inside the bounded Worker**, up to120s (about15.36MB combined), in addition to the existing processed chunks. On finish it computes observations, clears raw/reference buffers and transfers **only the processed WAV and six numeric/version fields**. No raw/reference PCM enters normal persistence, export, provider requests or UI. Existing diagnostic opt-in still separately exposes48kHz comparison channels for≤30s and discards them on close. Failure/cancel terminates the Worker. Finishing deadline8s bounds analysis; inference remains off the main thread.

`sourceCheck` is optional/additive in takes; `sourceReview` is optional/additive in feedback. Checkpoint/history/backup/cloud metadata retain these compact fields, while cloud still strips recording Blobs. No DB version/migration/reset, source guessing, old audio deletion or grading-rubric replacement. Client/server/UI share decisions. A manual response missing its review label is rejected, so it cannot silently become a normal target score.

## Validation

The new API regression first fails against the blanket guard: eligible speaker and explicit legacy review both return null. With the replacement, eligible requests grade; likely echo refuses even a manual override; unknown records never auto-upload. Actual DTLN synthetic speech covers model-only, overlapping same-sentence voices, quieter learner, noise and nonlinear echo. DSP output preservation/flush/bounds remain checked. Browser checks exercise actual local models, independent near speech auto-grading, echo-only refusal, legacy manual score/reload, alternate solo capture, repeated imported media and cancellation/failure.

Exact input hashes, commands, build/runtime/screenshots/results: `eligibility-evidence.json`. No supplied user file was sent to Gemini by the agent, no physical acoustic outcome or live provider grading accuracy claimed.
