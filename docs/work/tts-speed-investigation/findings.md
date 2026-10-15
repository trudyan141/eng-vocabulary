# Findings · 2026-10-15

Confirmed user concern: wait between Play and first speech, rather than speaking rate.

Source baseline: Edge API awaits a complete synthesis Blob; shared TTS additionally awaited IndexedDB cache write. Long scripts therefore waited for all synthesis before starting. No existing streaming interface was available in the current provider wrapper.

Implementation: preserve full-text cache fast path; Edge cold samples split by original-text slices, short opening <=240 chars (unless an unbroken token), later chunks <=800 chars, preferring sentence boundaries. Short text <=320 chars remains one clip. One lookahead overlaps with playback. Cache errors do not block Edge listening, and writes are off playback's critical path. Epoch guards preserve stop/cancel/new playback ownership. Non-Edge generation behavior preserved.

Failures corrected: initial unit assertion assumed the wrong existing error string (empty provider error returns “Unknown error”). Browser fixture initially checked audioBusy=false after a full page reload, where the new document correctly has no attribute; changed to actual client-side navigation so cleanup is exercised.

Live synthetic Edge provider full-script timing attempt reached a15s deadline in this environment. No before/after live speedup claimed. Mocked lifecycle tests can prove ordering and cancellation, not audible continuity, voice quality, mobile OS policy or provider/network latency.

Follow-up live probe succeeded with the same installed provider library, Emma voice, rate/pitch defaults, original synthetic school-story text; no credentials. Alternating opening/full3pairs: opening201characters durations11818/3929/3205ms (median3929); full590characters6729/7153/7377ms (median7153). Opening201characters matches the chunk splitter for this fixture. Raw outputs in .local/tts-startup/provider-opening-timing.log. Initial full-only probe exceeded15s. These are direct provider-call results, not browser Play-to-playing measurements; first connection, order, network variance and audible joins limit conclusions. Source hypothesis is supported for warm calls, not a universal latency guarantee.
