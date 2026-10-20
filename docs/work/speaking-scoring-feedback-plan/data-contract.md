# Hợp đồng kết quả, audio và tương thích

Áp dụng với [data contract hiện tại](../../data-and-storage.md), không thay thế nó. S1 định nghĩa shape; S3/S6/S7/S8/S9/S10 tích hợp và test từng đường; S11 kiểm tra xuyên feature. Không có migration reset hoặc thay DB version mặc định.

## D1 · Envelope kết quả dùng chung

Code dùng `SpeakingAssessment`, `SpeakingCriterion`, `AssessmentGroup` và `AssessmentRecap` trong `src/lib/speaking-assessment/types.ts`. Chi tiết triển khai và giới hạn: [implementation](implementation.md). Persist chỉ dữ liệu JSON, trừ sidecar audio local được mô tả riêng.

| Field | Ràng buộc |
|---|---|
| `version` | Chính xác `speaking-assessment-1`. |
| `resultId` | UUID mới cho một operation chấm; giữ nguyên khi save-only retry. |
| `subject` | `feature`, identity bài/lượt và `submissionId`; theo bảng D2. Không chứa account token/key. |
| `inputHash` | SHA256 canonical input có version; dùng để so đúng dữ liệu, không phải chứng nhận phát âm. |
| `preset`, `rubricVersion`, `source` | Theo [rubric](rubric-contract.md); source `audio` hoặc `text`. Không dùng source `mixed` cho điểm một bài. |
| `model`, `assessedAt` | Model từ header đã validate, timestamp từ server. Không tin model tự khai trong JSON của provider. |
| `quality` | `usable`, `partial`, `insufficient`; invariants theo R3. |
| `criteria` | Đúng bộ IDs, không thiếu/trùng/extra. Mỗi mục: `id`, `score` integer0–100/null, `positive`, `advice`, `practice`, `corrections`. |
| `overallScore` | Do code tính, integer0–100/null; không nhận số tổng AI tự tính. |
| `estimatedLevel` | A1/A2/B1/B2/C1/C2/null với scope/preset hợp lệ. |
| `strength`, `priorities` | Strength ngắn; priorities tối đa3 phần tử `{criterionId, action}` trỏ criterion thật. |
| `rewrite` | English string hoặc null; giữ ý/facts, không nâng điểm của audio bằng bản sửa. Không bắt viết lại cả đoạn dài. |
| `upgrade` | Optional `{fromLevel,toLevel,text,why}` minh họa độ khó câu, không phải learner level. Không sinh ở IPA hoặc insufficient. |
| `guard` | Optional `{kind,cap}` cho scripted: cap integer0–100, kind thuộc guard hiện có. Giữ sourceReview riêng trong Shadow wrapper. |

Giới hạn text: positive/strength400 ký tự; advice/practice/action600; mỗi correction `{original, corrected, explanation}` lần lượt≤500/500/800; tối đa2correction/criterion và6toàn assessment; rewrite/upgrade text≤3000, why≤800. String không rỗng nếu bắt buộc; corrections có thể rỗng. Giới hạn serialized envelope32KiB để không sinh feedback vô hạn. Không bắt correction phải quote chính xác transcript đối với audio; không có timestamp/audio snippet bắt buộc.

`quality:insufficient` giữ một chỉ dẫn ngắn để làm/thu lại, mọi điểm/level/rewrite null, corrections rỗng. `quality:partial` không được có overall; phần thiếu có advice ngắn, không viết nhận xét lỗi chưa quan sát được. Envelope invalid bị từ chối toàn bộ, không lưu từng field rời như đã thành công.

## D2 · Identity và fingerprint

| Feature | Identity bắt buộc |
|---|---|
| Skills productive | exerciseId/contentKey/itemId/attemptId của checkpoint + submissionId mỗi lần Check + takeId khi có audio |
| Chat | sessionId/questionId/attemptId + submissionId + takeId khi có audio; attemptId là learner message tương ứng |
| Placement | assessmentId/formVersion/taskId + danh sách turnId/attemptId đúng thứ tự main,followup + submissionId |
| Shadow/Echo/Retell | exerciseId/contentKey/itemId/takeId + submissionId |
| IPA | soundId/word/attemptId/takeId + submissionId |

`submissionId` được tạo khi người học nộp snapshot, giữ ổn định qua request retry/save retry cho snapshot đó. Bắt đầu thu/check nội dung mới tạo submission mới; không tái dùng takeId cũ cho Blob mới. Nếu capture hiện chưa expose ID ổn định, adapter cấp takeId khi nhận final snapshot, không tự đổi engine.

Fingerprint chuẩn: stable key-order JSON, version `speaking-input-1`, NFC và LF cho text, giữ chữ có nghĩa; SHA256 audio bytes cho audio. Gồm version, subject IDs/feature, model, task/prompt/current AI utterance, target và vocabulary constraints, source, audio digest/MIME/duration khi có, transcript và `transcriptEdited`. Preset/rubric do server resolve, được validate trong kết quả và dùng làm khóa tách nhóm summary. Khi đổi nghĩa fingerprint phải tăng speaking-input version. Không đưa lượt hội thoại sau câu trả lời vào input. Scope chỉ dùng local fencing, không lấy scope do request gửi lên làm quyền sở hữu server.

Sau await: so lại scope, resource tombstone, subject IDs/submissionId/inputHash và revision. Đổi text/take/rubric/model làm cache không khớp; kết quả muộn bị bỏ, không sửa bài mới. Thay metadata không liên quan không tự làm mất kết quả hợp lệ.

## D3 · Các record cần thêm trường

| Record | Bổ sung additive | Giữ lại |
|---|---|---|
| Skills `Answer` | optional `assessment`, `submissionId`; summary optional ở Attempt nếu cần | score/explanation/source/contextWords/assisted/recording và checkpoint cũ |
| `SpeakingAttempt` | optional `assessment`, `assessmentStatus`, `submissionId`, `audioRef` metadata | TextFeedback v1–v3, text/originalText/reply/feedbackStatus; không chèn Blob |
| `SpeakingSession.learning` | optional summary có snapshot members theo D5 | schemaVersion2/session URL/question identity/revision/end/Continue |
| `FixedTaskResult` | optional new assessment/rubric discriminator; new result shape có grammar/vocabulary riêng | mọi field version1; không tách `language` cũ thành hai điểm tưởng tượng |
| `FixedSummary` | optional summary có tiêu chí/priorities/overall mới | level/feedback/suggestion/source/model và pronunciation/fluency legacy |
| ShadowAudioFeedback | union branch `shadow-audio-5`, embedded assessment; retell productive có wrapper mode/version rõ | audio versions1–4, sourceReview/contentMatch/corrections/recording/sourceCheck |
| IPA feedback/progress row | version3 và optional assessment/corrections | legacy text score, audio2 rows, previousTextMatch, latest-take and sound average rules |

Projection tương thích: `Answer.score` lấy overall, `explanation` lấy recap ngắn, `evaluationSource` đúng nguồn AI. Source text/audio chính xác nằm trong assessment; không đổi objective answer thành speech. Không đánh dấu speech `correct` chỉ vì điểm cao; renderer/progress biết type để tránh “0 câu đúng”.

**Fixed manifest:** `manifest.rubricVersion:fixed-speaking-1` hiện còn nằm trong immutable manifest và equality validator. Giữ nguyên manifest của đề/draft cũ; **result mới** có `fixed-speaking-2` riêng. Không đổi manifest để cả assessment cũ bị reject. Version field của result/assessment quyết định validation nhánh mới, không sửa điểm v1.

## D4 · Audio sidecar của chat

Mục tiêu: giữ đúng bản thu đã Send tới khi chấm cuối buổi, kể cả reload. Không đổi chat JSON thành nơi chứa base64/Blob.

- Kind local `speakingAudio` trong store vật lý `cloudEntities` hiện có; ID `entityId(scope,'speakingAudio', JSON.stringify([sessionId,attemptId,takeId]))`. Dùng index by-scope-kind/cursor hiện có và lọc session metadata; không đọc/giải mã arrayBuffer của toàn scope để tìm một take. Không tạo index/store mới theo mặc định.
- Value gồm version1, sessionId/attemptId, ref(key/takeId/submissionId/durationMs), recording Blob và SHA256 digest; revision/updatedAt nằm ở cloud entity wrapper; tối đa3phút/5MiB một take,25MiB một session. Lưu toàn Blob hợp lệ, không cắt container.
- Thêm localOnly cho kind; outbound sync, guest adoption, backup/export và conflict serialization không được đưa Blob/sidecar lên mạng. Không thêm kind này vào danh mục entity được server sync nhận. Metadata `audioRef` không có bytes.
- Submit chat: tạo attempt snapshot + sidecar metadata; commit sidecar trước khi coi lượt audio đã nhận để reply/advance. Tích hợp transaction với session/history/outbox nếu dùng chung canonical repository; nếu giữ hai commit, sidecar-first rồi session commit, lỗi session giữ draft/result và orphan để retry. Không được coi hai transaction là atomic. Test crash tại hai điểm này.
- Khi result được durable save, có thể xóa sidecar trong bước cleanup sau commit; lỗi cleanup không làm mất result. Trước commit không xóa bản cần retry. Lưu raw audio không phải yêu cầu để xem góp ý lịch sử.
- Xóa session ghi tombstone trước; dọn sidecars theo scope/session. Save muộn kiểm tra tombstone, không tái sinh session/audio. Logout/hủy giải phóng mic/URL/memory, không xóa dữ liệu thuộc scope cũ.
- Không tự hết hạn/xóa pending take. Chỉ dọn orphan không còn attempt/draft liên kết hoặc sidecar đã có result durable tương ứng; crash recovery phải tra canonical session trước cleanup. Quota không được evict pending take: báo lỗi ngắn, giữ draft và các bản đã lưu; người học vẫn có thể kết thúc buổi/chấm hoặc dùng text.
- Đọc history từ máy khác/backup: result đã chấm vẫn hiện; nếu pending chỉ còn metadata, hiện cần thu lại để chấm âm thanh. Không giả audio hiện diện từ `audioRef` đơn thuần.

Đây là repository mới cần test độc lập; không chỉ sửa `localOnly` rồi giả định mọi export/merge đã đúng. Cloud adoption/merge/validation/backup callers phải được truy vết trong S6/S11.

## D5 · Summary, caching và save retry

Summary record có version, source/preset/rubric, members `{subject identity,inputHash,resultId}`, criterion averages chưa round để tính tổng, display score, level/band nullable, coverage và tối đa3priorities. Lưu hai summary audio/text nếu buổi có cả hai nguồn. Không cộng hai nguồn vào một overall.

`assessmentStatus`: idle/pending/done/unavailable; restored pending không tự gọi provider. Có result validated nhưng commit fail: giữ staged result trong memory, nút **Lưu kết quả** retry chỉ commit. Nếu reload mất staged result, pending audio local vẫn dùng được cho retry request; không tuyên bố network idempotency qua crash mà chưa có server cache.

Single-flight theo identity/inputHash/rubric/model, concurrency chat tối đa2; completed grades dùng lại khi khớp. Explicit regrade tạo operation mới, giữ result cũ cho đến khi result mới validate+commit thành công. Không bulk chấm lại legacy khi mở lịch sử. Continue tạo summary snapshot mới sau các lượt mới, không đánh dấu summary cũ vẫn hiện hành.

## D6 · Backup/cloud/merge và dữ liệu cũ

Các result là JSON optional, validate cả khi đọc/import/pull. Round-trip không strip assessment nested. Cũ thiếu field hợp lệ; unknown version giữ raw recovery và báo chưa đọc được, không phá toàn history hoặc diễn thành result mới. Không tạo manufactured0/null để lấp legacy.

Cloud merge chỉ union assessment khi cùng subject/inputHash/resultId hoặc một bên thiếu, không overwrite hai result khác nhau bằng thời gian đơn giản. Hai result khác cùng attempt cần existing conflict/recovery path; không lấy version số lớn hơn làm bằng chứng đúng. Summary membership phải match sau merge, nếu không thì summary không current.

Backup không đổi envelope chỉ vì optional JSON. Skills/placement/Shadow Blob theo bounds hiện có; chat sidecar không đi kèm mặc định. Import/delete tombstone và flashcard schedule giữ nguyên. Test dữ liệu synthetic version cũ+mới cùng lúc, invalid nested criterion, conflicting result, failed write, scope switch và reload.
