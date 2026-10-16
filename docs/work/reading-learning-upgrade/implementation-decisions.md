# Current implementation decisions

Source: feat/reading-dictation-ui @8b87ff86 plus preserved UI/translation/audio fixes, 16/10/2026.

Setup: keep shared History/filter rail/drawer. Compact controls: leisure/guided, story/conversation, CEFR, 3/5/10 minutes, topic and optional extra instructions. Two curated samples open only on selection; missing key never prevents reading saved/sample material. Empty/loading/provider/save failure are explicit and retain input.
Workspace: shared ArticleReader retains images, dictionary/IPA, all audio and exercise controls. Add typography/preferences, independent block-help, selection context save, read-completion action and Read/Comprehension/Summary views. Mobile one column bounded scroll; desktop reader width around70ch. Cancel async work and audio on story/view change. No audio completion projection to read status.
Summary: first-pass and latest attempts separate, incomplete/no-quiz scores null; report excludes denominator. Optional reflection/rating; review sources show quote and accepted contextual meaning. Next-level suggestions require three eligible independent distinct stories. No sample stats.
Data: DB2→3 additive Reading stores; canonical NFC/LF, preserve interior spacing; omit image URL from hash, deterministic IDs by hash+ordinal+kind. Parser retains image metadata for old reader. Sidecar learning commits before UI success, lease/fence in IDB. Legacy storage keys unchanged and histories never truncated.
Overrides: current Gemini-only translation/model behavior and manual Pami position supersede older targets that conflict. No provider swap or second companion.

UI override 17/10/2026: setup exposes topic/CEFR/duration/format only. Guided settings and instructions use shared native Popup; header has three tabs and three icon utilities. Quiz hints/options, summary notes/details and setup progress are popups. This applies to all inner screens and future features via root/design/workflow rules. Popup never moves article geometry, traps/restores focus, Escape closes, touch and bounded scrolling remain available.

Regression decisions: practice reader owns audio controls, so duplicate global floating audio status is suppressed only on that route (its cleanup effects stay active). Optional word-gloss failure never blocks dictionary-backed word save; no misleading context is created. Detector reviewed once: quote/feedback borders are semantic text boundaries; tab warning is a false positive (tab radius is explicitly zero), so no competing visual patch added.
