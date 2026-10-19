# Paired original/processed recording ·19/10/2026

Status: unresolved. User maps first supplied file to processed output and second to original microphone, then explicitly reports **both sound distorted**. Previous requested comparison is complete; do not ask them to repeat the identical concurrent test.

## Local read-only findings

No direct audio audition available in this session. Numeric measurements cannot replace listening. Originals preserved outside repo; no learner audio copies, transcripts, waveform artifacts or external uploads retained.

| Channel | Format / duration | RMS | Peak | Samples abs≥0.99 |
| --- | --- | --- | --- | --- |
| Mic before app AEC |48kHz monoPCM16 /4.90sec|−14.53dBFS|1.0|50/235200 (0.0213%)|
| Processed |16kHz monoPCM16 /4.90sec|−18.265dBFS|1.0|1/78400|

Analysis-only48→16k FFT resampling (not saved) gives best whole-signal correlation0.712 with processed delayed9.375ms. Aligned250ms windows show variable attenuation (roughly−1 to−17dB during activity). That can include valid removal of speaker echo; the mixture is not isolated learner ground truth, so these numbers do not measure pronunciation, speech preservation or prove filter-caused distortion. Sparse peak saturation alone does not explain sustained crackle. Tail zeros occur in both input/output; cannot infer dropped learner speech from silence alone.

A read-only CoreAudio device/volume check finds current default built-in MacBook microphone and speakers, input volume scalar0.496. Chrome Default profile global mic choice follows system default. Bluetooth and virtual devices exist, but there is no proof they were selected for this take; do not silently change the system device or blame one. Swift metadata probe could not run because Xcode license is unaccepted; no license acceptance/install performed. CoreAudio property read via Python ctypes succeeded without recording audio.

## Decision / implemented observation

Both distorted mixes establish the phenomenon is present before app AEC, not its acoustic cause. A raw mic beside an active loudspeaker contains both voices, so raw distortion/masking can still be a simultaneous-playback problem. Need the same microphone/profile with the app's output silent.

Existing popup now has **Thu mic riêng · 5 giây**. It uses exactly the same raw capture constraints/48k graph and warm-up as the concurrent diagnostic, but starts a bounded5sec window without TTS/media/model routing. It omits the practice tail and exposes only original mic audio. Browser/device voice needs no reference for this control, so it bypasses only that unrelated provider guard. It displays the actual captured track label locally (no device/group IDs); normal practice has no new prose. Capture failure/cancel/closing still discard incomplete data; successful diagnostic returns before timing/persistence/grading. No system settings, score rubric, filter algorithm or existing learner records changed.

Next physical observation: solo clear versus solo distorted. If clear, investigate speaker/reference/double talk and use a headphone control; if distorted, compare input/OS/browser independently of model playback. This optional diagnostic is not a required learner calibration/evidence step and is not a claimed acoustic repair.

[Commands, source/build hashes, UI/browser evidence and limitations](paired-evidence.json). Earlier [sample investigation](sample-investigation.md) and [second file/native alternative](second-sample.md) remain historical.
