# GitHub review · continuous speaker capture

Inspected19/10/2026. Stars below are the GitHub page values observed during this turn, not a quality score.

| Source | Observed stars | Fit / decision |
| --- | --- | --- |
| [WebRTC samples](https://github.com/webrtc/samples) |14.6k| Official browser examples/reference; established WebRTC approach. Samples alone rely on browser AEC, which already failed to prove separation here. |
| [WebRTC native source](https://webrtc.googlesource.com/src/+/refs/heads/main/modules/audio_processing/aec3/) |not hosted primarily on GitHub| Chosen AEC3 algorithm: separate render/capture analysis and continuous adaptive echo cancellation. Trust is upstream implementation, not stars on a mirror. |
| [Microsoft AEC Challenge](https://github.com/microsoft/AEC-Challenge) |507| Evaluation separates far-end single talk, near-end speech and double talk. Applied those categories to synthetic local regressions. Did not download learner/benchmark datasets or claim AECMOS/challenge certification. |
| [RNNoise](https://github.com/xiph/rnnoise) |5.9k| Noise reduction, no exact render-reference AEC API; not substituted for echo cancellation. |
| [SpeexDSP](https://github.com/xiph/speexdsp) |743| Established alternative DSP including echo cancellation; native integration/build would add work without evidence it solves this browser path better than AEC3. |
| [LiveKit client SDK](https://github.com/livekit/client-sdk-js) |660| Browser RTC client/processor integration patterns; no reason to add signaling/service SDK for local Shadowing capture. |
| [Sonora](https://github.com/dignifiedquire/sonora) |94| Rust WebRTC DSP port; extra toolchain/browser packaging needed. Not selected. |
| [webrtcaec3.js](https://github.com/ennuicastr/webrtcaec3.js) |11| Small WASM binding to WebRTC AEC3, not a high-star package. API/source/license reviewed; exact0.3.0 npm integrity pinned; bundled asset matches installed package. Selected only as local browser binding with direct sustained echo/double-talk tests. No claim that small wrapper inherits upstream maintenance guarantees. |

No verified widely adopted AEC-specific Codex skill was found in the focused search. A generic third-party SKILL would not implement signal processing. Existing systematic-debugging/project-maintenance/verification skills remain the workflow; no unreviewed remote skill installed.

Architecture applied:48kHz mono exact rendered model reference + raw mic → direct AudioWorklet-to-Worker channel → WebRTC AEC3 every10ms → bounded16kHz processed-mic WAV. Browser AEC/NS/AGC disabled only on this dedicated raw capture. Reference never mixed into saved output. WASM and notices served same-origin and loaded only for speaker recording. Native speechSynthesis explicitly lacks reference PCM, so it must use headphones or a playable selected TTS provider rather than silently switch voices.
