# RDR-03 — Reader tập trung, bookmark và completion

Phụ thuộc RDR-02. Đọc UI U2/Pami/audio, learning L2/L3, data D2–D5, source map actual renderer và news caller.

## Kết quả

Workspace/toolbar/history responsive, reader font settings, block-aware bookmark/deep-link/resume, explicit read/unread và xóa an toàn. Dùng một parser/render pipeline cho offsets/TTS; không chỉ sửa ArticleParagraph chưa dùng. Pami lesson-focus hook/marker có cleanup, không đè sửa Speaking đang có.

## Acceptance

- **AC03-1:** Đọc thầm, rời view/reload/deep-link quay đúng story/block. Scroll/đổi audio không hoàn thành bài; mark/unread commit đúng và giữ legacy metadata; invalid/missing story không crash/rewrite.
- **AC03-2:** 320/390/430/768/1280+, ba palette sáng + Night/system, font/zoom/IPA/focus/touch/drawer dùng được, không overflow hoặc Pami/bubble/menu che CTA/văn bản; hide Pami không xóa artwork.
- **AC03-3:** Start/pause/resume/skip/stop, đổi bài/route/rate/theme/hidden/reduced-motion hủy pending/current audio và stale callbacks; completion không gắn TTS index.
- **AC03-4:** Lỗi lưu/bookmark/projection/delete có thông báo đúng commit, retry không nhân marks; tombstone chống resurrect legacy; saved Words/cards còn nguyên. News reader giữ chức năng/URL và không tạo session giả.

Checks UI/AUDIO/DATA/FLOW với production browser, isolated storage failure/tombstone; existing reading-crash/dictionary/word-meaning/study-speed regressions. Evidence `evidence/RDR-03.json`.
