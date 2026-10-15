# Listening

Entry points: `/listening`, `/listening/daily-dictation`. Transcript route supports the current provider fallback and optional Supadata key.

One active segment timer per player. Switching/replaying a segment cancels the previous stop timer; unmount cancels timers. Completed segment IDs and history progress survive reload/import. Do not discard an answer on an unrelated player state change.

Verify: load transcript, replay, rapidly next/previous, check answer, resume history, keyboard shortcuts outside text fields, mobile keyboard and video layout. External YouTube behavior requires integration testing separately from fixture-based UI checks.
