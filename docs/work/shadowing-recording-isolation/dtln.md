# Simultaneous speech: processor replacement

The user’s solo-mic control is reported clear, while both mic mixture and AEC3 output were reported distorted during speaker playback. Same raw capture profile; no proof of faulty hardware. Read-only numeric analysis of the supplied solo file:48kHz mono PCM16,5.01s, RMS−17.19dBFS,3samples abs≥.99. Sparse peaks also exist in the perceptually clear control. No audition tool was available; listening evidence comes from the user. No real recording copies, transcripts, waveform artifacts or uploads.

## Decision

The previous AEC3 path passed harmonic/noise fixtures but attenuates the target in a new synthetic same-sentence two-voice fixture. The failing behavioral regression measures early and later learner correlation/gain against an isolated synthetic source, with100ms learner offset and80/96ms room echoes. Old path early correlation≈0.835 fails the>.93 threshold. A startup wait cannot address this continuous double-talk failure.

Replace AEC3 with [DTLN-AEC](https://github.com/breizhn/DTLN-aec),128-unit float16 models, not another filter on top. Upstream research repo393stars observed19/10; MIT. Its512-unit model was the AECChallenge submission, not this small variant. [Browser asset source](https://github.com/sapphi-red/DTLN-web) has14stars and is archived; do not portray it as popular/maintained. Only pinned models, single-thread SIMD TFLite runtime and FFT are copied; its deprecated ScriptProcessor/TFJS wrapper is not used. No external skill installed. Asset provenance, hashes and license notices: `public/audio/shadow-aec/THIRD-PARTY.md` and `assets.json`.

Local candidate comparison on six-second synthetic overlapping speech:128float16 inference≈230ms (RTF≈.038), early correlation≈.971/gain≈.931, later≈.986/.978; model-only echo reduction≈26dB. Dynamic quantization was smaller but≈8times slower on this Node WASM run; select float16. These candidate numbers precede production FIR and are not physical/device quality scores.

## Integration

- Keep the existing exact model-only output route and mic/reference480-sample frames; no raw mic monitoring. The Worker owns all inference and retained PCM.
-193-tap Blackman sinc FIR,7.3kHz cutoff, matching48→16k decimation for both channels (2ms delay), prevents high-frequency energy aliasing into speech. DTLN512window/128hop adds24ms; practice tail remains1.5s. States/FIR/hop reset on collection begin. No browser AEC, AGC, NS or old AEC3 cascade.
-Partial final hops zero-pad and trim to the captured duration. Diagnostic raw/reference48k and processed16k durations remain equal.120s ordinary/30s diagnostic bound, finite PCM validation, no partial-save fallback. New models load before opening mic, bounded20s cold init; existing cancellation/error cleanup applies.
-Approximately7MB static assets load only on explicit speaker capture. No inference upload or main application bundle import; old AEC3 dependency/assets removed. Model/provider/voice/grading/history/IndexedDB contracts unchanged.

## Validation boundary

Current commands, hashes, build and results are in `dtln-evidence.json`; the checkpoint identifies outstanding work. Regression guards require learner correlation>.93 and gain>.85 for both overlap windows, signal-error improvement>4dB, isolated voice correlation>.99 at matched bandwidth, speech-only echo suppression>18dB, anti-alias rejection>50dB, finite frames, final-hop duration, bounded volatile diagnostics and actual production Chrome Worker/resource behavior.

Synthetic regressions and browser automation cannot reproduce the user’s physical room, loudspeaker nonlinearities, OS microphone modes or perception. The supplied old recordings are not repaired. Physical acceptance requires a fresh simultaneous take after reloading the current code; headphones keep the existing raw profile and avoid acoustic speaker leakage.

20/10 follow-up: a model-only physical take is reported to score90. Echo suppression is not source attribution; speaker-mixture grading is superseded by the [source guard and solo-readback policy](source-guard.md). DTLN remains in continuous practice capture, without a claim of physical separation success.
