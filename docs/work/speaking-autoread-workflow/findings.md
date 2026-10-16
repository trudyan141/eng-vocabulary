# Findings

- start(): Roleplay alone set autoSpeak=true and played opening; Opinions/Questions installed session without speech. reply(): speech gated by autoSpeak initialized false, so reload also silenced new replies.
- Reproduced before fix on isolated Node24 dev3130: Opinions opening regression expected one utterance but received zero (red.log in ignored task output).
- Fix at shared event handlers: opening after installation for all3; always play validated new reply; no effects on history restore. Check operation/session/mount after asynchronous installation and reply before speaking to prevent stale completion.
- Git audit: 4,434 untracked generated files in .next-speaking-audio/hints/focused/message-actions. Config allows arbitrary NEXT_DIST_DIR but ignore named only .next and .next-v3. Root /.next-*/ covers isolated outputs; three already-tracked Python bytecodes untracked with local copies retained.
- Existing skills suffice. Added no dependency/skill and delegated nothing. Workflow guide links existing contracts and validation rather than creating another execution ledger. No CSS/storage schema changes.
