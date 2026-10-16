# Feedback, dictation and hint corrections · 16/10/2026

User reported: a short unfinished reply showed every criterion as unavailable; dictation appended at end despite caret/selection; hints stayed on previous restaurant turn and showed only one model sentence.

Root causes: feedback server forced all scores null under8 words; dictation anchored at the full draft suffix; Roleplay caches used one question ID for all conversation turns, and progressive hints sliced the alternatives to one entry.

Corrections:
- New text rubric `speaking-text-v2` scores observable criteria independently without word-count gate. A fragment can have grammar/relevance feedback; missing evidence only suppresses that criterion. Quote checks and no acoustic/proficiency fabrication remain. v1 stored feedback stays readable, can be regraded, and comparison requires matching rubric versions. Corrected answer and Vietnamese score labels appear directly. Guided mode automatically requests assessment after short reply; independent mode retains requested/end-of-session assessment.
- Dictation captures selectionStart/selectionEnd, replaces that span on each cumulative interim hypothesis, preserves suffix and returns caret after insertion. Manual edit stops stale recognizer events. Moving the caret while listening reanchors future words after already-consumed speech. Existing no-restart/abort/denied/typed paths retained.
- Hints use current question ID plus latest AI message ID for Roleplay. Reply suggestions attach to the new AI turn; stale hint requests cannot overwrite them. All2–3 distinct full English answer alternatives are shown together, with listen/use actions. Hints action asks for3 current alternatives, not a VN idea/phrase/single model progression. Question navigation can fetch current hints when the configured key and guided mode are available. Existing unscoped cache is ignored rather than shown for the wrong turn.

All changes local on feat/speaking-learning-upgrade; preserve existing records/backup/URLs/selected providers. Synthetic tests cover short sample scoring, selective nulls, legacy feedback, caret/selection/interim/relocation, turn cache invalidation and late old hints. Real microphone/teacher/provider-quality acceptance remains manual.
