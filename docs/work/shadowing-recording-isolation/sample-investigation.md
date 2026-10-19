# Real recording follow-up ·19/10/2026

Status: unresolved physical distortion. User reports the new recording is still very distorted using MacBook speakers and Chrome without an external mic. Existing capture settings/500ms warm-up/continuous AEC have not met acoustic acceptance. Retain original recording/history, selected provider and rubric.

## Investigation

User-authorized WAV inspected read-only locally. No learner content, waveform, transcript, recording copy or external upload retained. This session cannot directly audition audio; numeric measurements are not a listening judgment.

- Mono PCM16,16000Hz,77280samples,4.83sec; RMS−20.15dBFS, peak0.9504, zero samples at absolute level≥0.99. This excludes saturation of the final digital PCM, **not** earlier hardware/OS clipping or processing damage.
- No obvious periodic160sample/10ms boundary discontinuity or missing10ms block detected. Quiet initial/tail regions alone do not establish an encoding failure. The processed file has no aligned raw mic/render reference, so it cannot establish whether the interference originated in hardware, OS/browser or app AEC.
- Minimal synthetic architecture probe uses existing locally generated Samantha/Daniel speech of the same sentence,6sec, near starts0.1sec after far, simulated80ms+96ms room echo, actual pinned AEC3,48k→16k. Near-only correlation0.974/gain0.931 at1–3sec; double talk correlation0.827/gain0.624 and signal error improvement−0.95dB against the untreated mixture; at3–5sec correlation0.893/gain0.744. That proves this short synthetic double-talk case loses near-speech fidelity even while echo-only cancellation is strong. It does not prove the user's device has this same cause. Identical-waveform voice probes are an ambiguity control, not human-shadowing acceptance.
- No fourth arbitrary filter/profile change made. Need paired input/reference/output on the actual device before choosing another AEC design or device remedy.

## Concrete next diagnostic

Options → **Kiểm tra mic khi nói bám**. One explicit diagnostic uses the exact practice reference/volume and raw capture graph. Worker opt-in retains aligned48kHz mic+render reference alongside16kHz processed output, max30sec. Normal capture retains neither raw nor reference. Warm-up excluded. A separate popup provides three local players; playback is exclusive and cleanup revokes URLs. Close/cancel/failure/navigation discard temporary audio. No automatic download/upload, lesson take, timing update, history write or Gemini grading. This is observability work, not a claimed crackle fix.

Physical next observation: compare the same phrase in Mic gốc versus Sau khử vọng. If raw is clear and processed distorts, investigate app DSP against that pair; if both distort, examine input/OS processing and same-hardware headphone control. A headphone take uses the existing explicit headphone/raw mode, eliminating speaker-to-mic playback leakage; no external mic purchase is required to test that route.

Verification, hashes, runtime and limitations: [sample-evidence.json](sample-evidence.json). Earlier architecture/results: [continuous.md](continuous.md), [continuous-evidence.json](continuous-evidence.json). Those synthetic results never certified physical clarity or live grading accuracy.
