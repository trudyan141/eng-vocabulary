# Scope and acceptance

Reduce cold Edge speech startup latency for long Skills samples by generating a short leading chunk and preparing one subsequent chunk during playback. Keep selected voice/rate/pitch, old full-clip cache reuse, sequence, no autoplay, and stop/Escape/navigation/hidden-tab cancellation. No persistence migration or provider switch.

Verify deterministic audio lifecycle tests: first clip starts before remaining synthesis completes, exact text/voice/rate preservation, ordered playback, replay cache reuse, prefetch failure handling, cancellation and late replies. Run typecheck/lint, existing tests and targeted production browser audio journey if available. Real Edge latency and audible joins require separate provider/device validation.
