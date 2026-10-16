# Hợp đồng dữ liệu Speaking mới và cũ

Bắt buộc đọc [storage contract](../../data-and-storage.md) trước thay đổi lưu trữ/backup. Schema lõi đã triển khai trong `src/lib/speaking-learning.ts`; xem phần hiện trạng bên dưới và ledger để phân biệt local với live acceptance.

## Tương thích

- Giữ IndexedDB `vocabulary-app`, canonical localStorage Speaking keys từ `components/roleplay/utils.ts`, lịch sử/URL/settings và lịch flashcard. Xác nhận backup caller trong `src/lib/backup.ts` + `src/components/settings/DataManagement.tsx` trước sửa.
- Đổi dữ liệu theo hướng bổ sung và có version. Không rewrite hàng loạt bản ghi cũ chỉ để làm đẹp UI. Legacy finalScore/assessment giữ nguyên, gắn nhãn legacy estimate khi đọc; không chuyển âm thầm thành điểm âm thanh thật.
- Migration lặp lại không mất dữ liệu, không nhân đôi; bản ghi lỗi không kéo crash toàn trang và không bị tự xóa. Mở bản legacy không đòi các field mới.
- Không hiện “đã lưu” nếu thao tác lưu thất bại. localStorage/IndexedDB không chung transaction: xác định rõ bước nào có thể partial, giữ dữ liệu gốc và đường retry. Conflict/collision/import phải xử lý theo contract hiện có.

## Danh tính và phiên bản

Chốt tên field thực trong SPK-00/02; các khái niệm sau bắt buộc:

- Session có ID ổn định, speakingType rõ, schemaVersion, thời điểm cập nhật và revision để nhận diện ghi đè. Nội dung không tự quyết định mode.
- Question có ID riêng, originalText và thứ tự. Câu trùng chữ vẫn khác ID; sửa/sắp xếp không làm assessment chuyển sang câu khác. Opinions có rootQuestion và chuỗi follow-up riêng; Roleplay có objective ID hợp lệ.
- Attempt có ID riêng, sessionId, question/turn ID, nguồn typed/speech, bản trả lời gốc và bản chép lời người học xác nhận/sửa, nguồn sử dụng để chấm, hint usage và thời điểm. Retry tạo attempt mới, không xóa lần trước.
- Request/job có khóa gắn session+question+attempt+revision. UI loading/listening/speaking không tự thành trạng thái “đã làm/đã lưu”. Kết quả cũ chỉ được gắn đúng attempt hợp lệ; không đổi active question hay session mới.
- Trạng thái câu: chưa làm/đang làm/đã trả lời/bỏ qua/cần ôn. Số vị trí hiện tại khác số đã trả lời; skipped không thành điểm0. Đếm unique ID, không cộng số lần thử vào số câu hoàn thành.

## Assessment và tổng kết

Assessment có nguồn (text/audio/legacy), rubric/model version, assessed attempt ID, tiêu chí và bằng chứng, điểm có thể null, lý do chưa chấm, data quality. Dùng model text đã chọn cho các action hiện có; audio provider/model là lựa chọn riêng có provenance.

Ngữ pháp/nội dung có thể dùng bản chép lời đã xác nhận. Acoustic chỉ dùng âm thanh gốc thực đã được phép xử lý; bản sửa chữ không chứng minh phát âm đúng. Không lấy confidence ASR làm điểm phát âm. Mẫu thiếu/âm thanh lỗi → unavailable, không tự gán thấp hay fallback lên CEFR.

Giữ lần đầu/lần gần nhất và provenance; không thay toàn bộ kết quả bằng lượt mới nhất. Summary phân biệt số đã trả lời/đã chấm/bỏ qua/pending. Không so “tiến bộ” bằng hai điểm từ rubric khác mà không giải thích.

## Quyền riêng tư, bản ghi âm và backup

Không dump request/response chứa key, cookie, transcript, đoạn đầu câu TTS hay audio vào log/evidence. Chỉ metadata an toàn, elapsed time, result code và kích thước. Fixture tổng hợp, key giả; không đọc storage profile thật để seed test.

Lưu audio mặc định tắt; truyền đi để xử lý và lưu lâu dài là hai lựa chọn riêng. Chưa có quyết định audio/consent/retention thì không tự thêm lưu bản ghi. Backup mặc định không chứa credential; quyết định export audio phải có opt-in và kiểm tra kích thước/quota/collision. Các attempt mới không được làm mất legacy sessions ở export/import.

Acceptance storage: reload ba mode; pending/retry/quota/corrupt/legacy; ID trùng và câu trùng; hai tab ghi cùng phiên; export/import giữ lần thử/progress/cài đặt và không mang credentials. Chọn engine/schema sau khi xem implementation hiện tại, không tự yêu cầu đổi DB chỉ vì doc này có field mới.

## Schema đang dùng (16/10/2026)

Session giữ nguyên các field legacy, thêm `schemaVersion:2`, `revision` và `learning`. `learning.questions` có ID, text/originalText, status, draft/draftOriginal/draftSource, hintLevel/hints và parentId cho follow-up. `learning.attempts` có ID/sessionId/questionId, originalText/text/source, hintLevel, createdAt, replyStatus/reply, feedbackStatus/feedback. `currentQuestionId` quyết định câu hiện tại; currentQuestionIndex chỉ tương thích legacy. Support guided/independent, legacy và reviewOf giữ provenance. Text feedback có source/rubric/model/assessedAt/quality,4 tiêu chí với quote và score0–4/null; acoustic.score luôn null. Không lưu audio.

Read adapter legacy chạy trong bộ nhớ với ID ổn định session+index, không đoán liên kết assessment cũ. Save mới chỉ sau sửa chủ động. Save service dùng Web Lock + revision, ba canonical keys và rollback best effort; lỗi quota/corrupt/conflict hiện chưa lưu. Web Locks không hỗ trợ thì fail closed, vẫn giữ chữ trong trang. Không có transaction cross-key tuyệt đối khi browser/process chết giữa các write; không quảng bá rollback như bảo đảm durable transaction.

History không còn cắt20 mục; không tự xóa bản ghi. Chọn history kích hoạt raw snapshot nhưng không đổi schema bytes bản cũ. Export thêm active-only legacy; v2 được validate trước import và collision giữ bản local như contract cũ. Chuyển câu local lưu nền; bản nháp chưa lưu có cảnh báo trước unload và đường retry/copy.

Feedback/caret/hints follow-up: feedback accepts `speaking-text-v1` and `speaking-text-v2`; quality insufficient no longer globally removes all v2 criterion scores. Existing v1 behavior remains valid on restore. Questions may add `hintsContextId` and `hintsKind:alternatives`; only current-context alternatives are displayed. Legacy untagged/progressive caches remain stored but are ignored for current answer choices. No DB version/key changes. Guided auto-assessment and full model answers viewed/used have explicit hint usage; no grade conversion across rubric versions.

Compact/history follow-up: text rubricv3 is additive; intelligible samples require numeric0–4 on all4 text criteria, even a short fragment. v1/v2 restore unchanged. Finishing explicitly regrades missing/null feedback and retains valid in-flight grades; provider errors stay retryable. `/speaking/history` reads canonical per-ID records, index and active-only legacy, derives progress without writes and isolates corrupt records. Roleplay percentage counts unique valid objectives; other modes count answered questions. Ending and completing100% are independent filters. Legacy progress with missing attempt evidence is unknown, not invented0%. History selection activates the exact raw record under the existing lock; new coach entry uses `?new=1`, explicit resume `?session=<id>`. No DB/key migration or reset. Shared Skills capture changes caret insertion only, preserving existing local recording/persistence contracts.

Coaching polish: feedback may add `upgrade:{fromLevel,toLevel,text,why}`; it labels the complexity of a practice sentence only, advances one CEFR step (C2 stays C2), keeps learner facts/intent, and is validated on restore/backup. No new global learner level is inferred. Streamed reply text may be saved on its attempt while pending, but only a validated complete event appends an AI message/objective completion; an interrupted partial remains retryable. Per-session delete under the existing Web Lock removes exact full/active/index entries with best-effort rollback and writes a minimal `speaking_deleted_<id>` timestamp tombstone. Stale saves fail conflict instead of resurrecting deleted content. Tombstones contain no transcript/key and are not exported. An explicit backup import of a missing deleted record clears that ID's tombstone after restoring it; unrelated sessions/history/DB remain intact.

16/10/2026 end-only follow-up: optional `completionReason: 'learner_end' | 'objectives' | 'continued'` is additive on existing Speaking sessions and passes through the existing canonical storage/backup paths. No database version or key changes, no archive-wide mutation. Selected v2 sessions prematurely completed without a valid reason/end/full-objective closing can reopen; genuine selected old closing sessions can show recap and request missing text grades. Existing messages/attempts/feedback remain intact. Final content score is derived from complete numeric4criterion rubrics (average sum/16×100), with graded coverage exposed; it is not stored over legacy `finalScore` or a pronunciation/CEFR/IELTS score. Typing an end command ends the session without counting that command as a graded learner answer.

`continued` records the explicit Continue choice so a reload does not reapply the prior closing reply; the next genuine finish replaces it. When grading fails, the recap says Chưa có điểm and exposes retry rather than remaining in a false loading state.
