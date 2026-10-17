# Edge TTS · current checkpoint

Goal completed locally: optimize and remeasure Edge, authorized 17/10/2026. [Results in Vietnamese](findings.md), [scope](task_plan.md), [evidence](evidence.json).

Repo: main / 8df44e42bc0b44116e736db036a87fedd7c69b4a unchanged. Preserved pre-existing research docs and index work. No commit/push/deploy/main HEAD change/delegation or learner data access.

Decision: replace hocgin proxy with direct Microsoft WebSocket through the same Node API. Actual abort/15s deadline, safe validation/errors and timing-only headers; ws externalized for Next production. Voice/speed/pitch, client cache/chunking, storage and UI remain unchanged. Removed unused hocgin dependency and 94 transitive packages.

Evidence: paired 3 runs/fixture/transport: successful medians short2182→620ms, opening6986→1139ms, long4762→927ms (legacy2/3 + one15s timeout; direct9/9). Final production API9/9. Real browser sample99chars: desktop818ms/mobile-emulation815ms click-to-playing median; cached18/19ms; six actual API calls succeeded. No before-build browser or physical-device/audible-quality claim.

Verification: focused25/25; production webpack build xkKixrNzW-3MqN9fYerWJ; typecheck and scoped lint pass. Ten mock-audio browser cases passed across desktop/mobile (8 in main run +2 corrected Dictation reruns); live2/2 separate. Initial production optional ws binding failure fixed and rebuilt; old Settings fixtures and two test locator/stop assumptions corrected. Logs/artifacts .local/edge-tts-step1/ ignored. Detailed commands, input hashes and remaining limits in evidence.json.

Review preview remains http://127.0.0.1:3192/settings (owned exec session39637); other previews untouched. Next: user listens on their actual device/network. Further streaming, next-sentence prefetch or alternative providers remain separate follow-ups. No required implementation remains for step1; final docs/Git checks recorded in evidence.
