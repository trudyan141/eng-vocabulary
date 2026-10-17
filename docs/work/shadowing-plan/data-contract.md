# Hợp đồng dữ liệu Shadowing

Đọc [data-and-storage](../../data-and-storage.md), [Skills data](../../features/skills-data.md) trước khi sửa storage. Tên field bên dưới là mô hình đích; SHD-01 có thể đổi cách tổ chức nếu ghi mapping và giữ invariants. Không thay enum/version chỉ để giống tài liệu.

## Identity và mô hình cộng thêm

| Record hiện có | Phần bổ sung dự kiến |
|---|---|
| Exercise | `shadowing.version`, immutable policy snapshot: profile/revision, policyVersion, recommendedLevel, support/focus, reason/evidence references, topic/goal source; phân biệt standalone/roadmap |
| Content / SpeechItem | metadata shadowing có version, stable sentence/item IDs, text gốc, meaning tùy chọn, chunk spans trong text gốc, focus cues có provenance; audio reference/capability, không tự sinh timestamp |
| Checkpoint | phase, sentence ID, mode, transcript visibility, rate, loop selection nếu hỗ trợ, marked-difficult IDs, take IDs/evidence, expected revision/epoch |
| Answer / Attempt | shadowing evidence có version: take ID, item ID, mode, capture/play intervals, self-report, transcript provenance nếu có, local recording availability; acoustic metrics nullable và nguồn/rubric rõ |
| Activity / progress | completion identity hiện có; active intervals có nguồn; không tạo event thứ hai cho cùng completion hoặc đếm lại thời gian mỗi lần mở history |

Giữ trường bắt buộc cũ khi nó vẫn đúng nghĩa; không nhét giá trị giả vào `text`/`score` để qua validator. Validator cần phân biệt evidence-only shadowing hợp lệ với câu trả lời rỗng của loại bài khác. Không nới blank validation chung cho cả chín loại.

New topic = new stable exercise/session identity. Khóa dedupe của một lần bấm Create/retry vẫn cố định; bấm “Bài mới” là intent mới. `contentKey` vẫn gắn exercise+specVersion; không dùng type/level làm key duy nhất. Roadmap mở spec đã lưu, không tạo standalone từ query.

## Nội dung và audio reference

- Tối đa20 sentence/items theo giới hạn Skills hiện tại. Cues/chunks phải tham chiếu đúng span, Unicode và text hash đã chốt; plain TTS text không chứa IPA, nhãn trọng âm hay dấu chia nhịp để trang trí.
- Audio reference chứa provider, resolved voice/model/locale, rate và source key/hash nếu lấy được; `durationMs`/timing nullable cùng `timingSource`. Không trộn timeline của hai bản synth hoặc hai tốc độ.
- Generated/curated giữ provenance thật; media import giai đoạn sau cần source kind riêng được validator/client/backup hiểu, không giả là AI hay bài biên soạn của app.
- TTS asset/cache transient không phải content bắt buộc của backup/sync. Cache eviction không xóa bài. Recording Blob là evidence local, không trộn với transient TTS cache.

## Take và chất lượng evidence

Take có stable ID và immutable linkage tới content/sentence/audio reference; trạng thái `captured`, `self-reported`, `interrupted`, `failed` hoặc tương đương có mapping rõ. Echo/shadow/retell là mode riêng. Rerecord tạo take mới, không ghi đè take đã nộp; UI cho chọn/nghe/xóa rõ ràng.

Lưu actual recorder start/end, actual playing start/end và phần đuôi; clock monotonic dùng trong capture, timestamp UTC cho lịch sử. Không sync performance.now như timestamp tuyệt đối. Clip rỗng/im lặng không là bằng chứng đã nói. Energy check chỉ là lọc tín hiệu, không phải nhận dạng người học/phát âm; tiếng mẫu lọt mic làm quality insufficient khi không đáng tin.

Có thể hoàn tất bài ở trạng thái evidence-only/unscored nếu người học thực hiện và xác nhận các bước; không thu thì ghi self-reported. Nghe-only/typed-only lưu được nhưng không báo acoustic mastery. Có skip/failed/interrupted còn lại thì summary giữ incomplete; completion không đồng nghĩa câu đúng. Không gửi bản đọc mẫu sang rubric grammar/vocab rồi cộng điểm shadowing.

## Save, resume và concurrency

1. Tạo spec → validate → persist; generate → validate server/client → canonical commit trước ready.
2. Snapshot draft debounced ≤500ms, flush ở transition/blur. Khi recorder stop, đợi final dataavailable/onstop rồi mới commit Blob/take; không nộp Blob cũ hay mất đuôi vì promise chưa resolve.
3. Checkpoint/take linkage phải durable trước khi UI báo saved hoặc bỏ draft; save fail giữ nội dung/bản thu trong phiên và retry cùng take ID.
4. Completion atomically lưu attempt+event+checkpoint qua repository hiện có, có revision/epoch fence và owner scope. Không network trong transaction. Replay/reload/two tabs không thêm event.
5. Restore không tự phát audio, bật mic, gọi lại provider hoặc tiếp tục capture. Phase transient chuyển thành interrupted/ready với recovery message; resume chọn đúng sentence/take đã commit.
6. Scope change/deletion/hủy generation vô hiệu callback cũ; không resurrect dữ liệu hoặc ghi vào account mới. Giữ tombstone/conflict conventions hiện có; không thay resolve-conflict policy toàn app.

## Blob, giới hạn và backup/cloud

Giữ recording local, không gửi audio ngầm. Cloud projection loại Blob và gắn availability rõ ràng; máy khác không báo “nghe bản thu” nếu bytes chỉ ở máy ban đầu. Metadata thiếu phải là unavailable, không dựng recording rỗng.

Backup Skills hiện tối đa5MiB/clip,25MiB tổng. Validate trước import, hợp nhất idempotent, remap references/collision và giữ lịch học cũ. Nếu vượt giới hạn, báo rõ và cho xuất/xử lý recording; không bỏ bytes lặng lẽ. SHD-01 phải chốt cap take/duration/bytes của lượt mới sau đo codec và đối chiếu request/backup bounds; giữ cap trong constants dùng chung + UX, không tự xóa evidence cũ để nhường chỗ.

Không tự tăng IDB version nếu chỉ thêm optional fields. Nếu thêm store/index: dùng số tiếp theo sau khi kiểm tra schema đang có, migration additive, blocked-upgrade recovery và preserve old records. Không tự gọi DB v5 là version hiện hành mãi theo research cũ.

Legacy `shadow_master`: adapter đọc giữ nội dung/attempt IDs và limitation, không tạo thời gian/phase/timing/điểm âm học lịch sử. Fixture cũ/new/legacy/malformed và roundtrip phải chứng minh điều này trước handoff.
