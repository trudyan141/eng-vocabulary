# Hợp đồng dữ liệu · fixed-form-1

Đã triển khai local, không cần migration. Trước khi sửa đọc [hợp đồng dữ liệu chung](../../data-and-storage.md). Reuse scoped `skillAssessments`/`skillProfiles` hiện có; không tạo DB mới hoặc reset `vocabulary-app`.

## D1. Phân nhánh mới/cũ

Giữ `schemaVersion:1` của envelope hiện tại. Thêm optional discriminator `assessmentFormat:'fixed-form-1'` và nested `fixedForm` cho lượt mới; thiếu discriminator là lượt cũ. Không nhận `selectionBankVersion` trên fixed form; không chạy cơ chế nâng selection v3→v6 vào lượt mới.

| Trường / vùng | Đích hành vi |
|---|---|
| `bankVersion` / `algorithmVersion` | `authored-fixed-1-form-NN` / `fixed-form-score-1`, đóng băng ngay lúc tạo |
| `fixedForm.manifest` | formVersion, 12 passage IDs,24 question IDs,6 task IDs/12 turn IDs theo thứ tự, bản voice/audio/rubric tương ứng |
| `responses` | Tối đa24 ở nhánh mới, duy nhất theo itemId; option ID hoặc `__skip__`, correct theo khóa đáp án, level/tag từ registry |
| `fixedForm.listening` | passage cursor0…12, play counts, completedAt và kết quả số đúng/tổng/mức/nguồn chấm |
| `fixedForm.speaking` | task/turn cursor,12 lượt nộp gắn attempt ID, recording/duration,6 task-result trạng thái và summary cuối |
| `fixedForm.revision` | Số nguyên tăng sau commit; thao tác gửi expected revision/current item/task để chặn tab cũ |
| `state` / `step` | Giữ draft/finalized và device/listening/speaking/results; trạng thái từng phần nằm trong fixedForm |
| `profileId` | Snapshot đang được dùng; không ghi đè lịch sử finalized |

Responses fixed giữ shape nền hiện có (`itemId`,tag,level,correct,response:string); `response` chứa optionId hoặc marker skip được validator fixed cho phép. Không ép response cũ đang lưu text sang optionId. Mỗi lượt Nói có turnId/attemptId, status `submitted` hoặc `skipped`, optional recording, duration, `audioAvailable` và transcript hỗ trợ nếu có; thiếu Blob sau cloud pull là hợp lệ, thiếu audio không được biến thành một bản thu rỗng đã chấm.

Nhãn `confidence` bắt buộc của Profile cũ được giữ để tương thích, dùng giá trị hiện có phù hợp như `provisional` cho snapshot mới; không dùng trường này để chọn câu, chặn tính năng hoặc bắt hiển thị cảnh báo. Không mở rộng enum chỉ để đổi chữ trên UI.

Validator legacy giới hạn `responses.length<=20`: đã **tách nhánh**, giữ giới hạn cũ cho legacy và kiểm tra mới<=24 + đúng manifest + thứ tự/cặp passage. Không thay mọi số20 trong shared schema. Kiểm tra cả số câu/lượt Nói, level/tag/options, cursor, ID uniqueness, finite score và cấm manifest cross-form/version trộn.

## D2. Lưu và chuyển bước

- Tạo lượt: chọn nguyên form trong nhóm chưa dùng của vòng hiện tại; bắt đầu vòng mới khi đủ12, tránh form vừa dùng. Random đúng một lần trong transaction ghi assessment/manifest. Không đọc prior level để thay câu1 A1.
- Nộp Nghe: hai câu của passage commit cùng transaction, cả hai chọn đáp án hoặc “Không biết”; chấm theo ID cố định. Kiểm tra revision/current passage, chống double submit; chỉ chuyển sau `tx.done`. Không lưu option đang chọn qua blur/unmount.
- Nộp Nói: đợi recorder chốt Blob, commit từng lượt main/followup với attempt ID; chỉ gửi chấm task khi đủ hai lượt hoặc đã chủ động skip. ASR không có chữ vẫn được nộp audio; không buộc transcript xác nhận để chấm phát âm.
- Network call nằm ngoài IDB transaction. Ghi trạng thái công việc, gọi Gemini, rồi commit kết quả khi assessment/owner/revision/attempt còn khớp. Re-record/route leave/abort không nhận phản hồi cũ. Reload trạng thái đang chấm cho thử lại, không tự gọi AI lại.
- Kết quả AI hợp lệ nhưng lưu lỗi phải giữ staged result để retry-save, không gọi Gemini lại. Không báo đã lưu/chuyển màn trước commit; lỗi giữ lựa chọn/bản thu trong UI.
- Kiểm tra account scope trước/sau await theo writer hiện có. Cùng tab, hai tab, đổi tài khoản và retest không được trộn câu/bản thu/kết quả.

## D3. Nghe riêng, Nói và snapshot

Sau câu24, lưu kết quả Nghe trong assessment, chuyển `step:'speaking'`. Route results đọc được phần Nghe của **draft** theo assessmentId; xem điểm Nghe không tự finalize hoặc tạo profile mới.

Nếu người dùng chọn dùng kết quả Nghe vào lộ trình trước khi làm Nói: tạo snapshot bất biến `profile:<assessmentId>:listening`, speaking=null, giữ assessment draft để tiếp tục Nói. Sau khi Nói hoàn tất hoặc chủ động bỏ phần Nói và kết thúc: tạo snapshot `profile:<assessmentId>:complete` một lần và finalize. Nếu bỏ Nói, snapshot complete vẫn speaking=null, không gán A1/0. Profile mới thêm optional `assessmentFormat:'fixed-form-1'` và `assessmentStage:'listening'|'complete'`; legacy thiếu hai fields vẫn hợp lệ. Group/select snapshot dựa assessmentId/stage, không parse ID vì import có thể remap prefix.

Thao tác tạo/apply cùng snapshot idempotent. Profile cũ không bị sửa khi có complete snapshot; lịch sử UI nhóm theo assessmentId và hiển thị snapshot mới nhất, không biến hai snapshot của một lượt thành hai lần thi. Đường dẫn results vẫn đúng assessmentId. Không tự áp dụng snapshot mới vào course, chỉ thay phần chưa bắt đầu sau thao tác rõ ràng của người dùng; giữ active/completed exercises, `replacementExerciseId`, target và flashcards.

`Profile.listening`/`speaking` tiếp tục là hai mức độc lập hoặc null; `subscores` là số đúng/tổng thực theo bốn tag. `acoustic` có thể giữ số Gemini đánh giá thật hoặc null; không điền số từ transcript/độ khớp chữ. Metadata chấm mới chỉ gồm version/model/result/attempt liên quan, không yêu cầu trích đoạn hoặc confidence report.

## D4. Backup, cloud và legacy

- `assertStored` được dùng ở cả local, backup và cloud validation: cập nhật nhánh fixed đồng bộ, không nới validator để nhận record rỗng/không rõ phiên bản. Giữ v2 retired và tất cả forward pairs legacy hiện có.
- Reuse `encodeLearning`/`decodeLearning`: giới hạn audio hiện tại5MiB/blob,25MiB/export. Không âm thầm bỏ bản thu hoặc tăng limit để test pass. Lỗi/quota cho hành động phục hồi theo contract chung.
- Cloud sanitizer hiện loại Blob/credentials đệ quy: kiểm tra lại với12 nested recordings. Sync metadata/kết quả/tiến độ, không audio bytes/base64/key. Thiết bị khác có thể thấy lượt đã nộp nhưng không có file để chấm lại; cho thu lại nếu cần, không giả vờ audio tồn tại.
- Backup/import remap assessment/profile references, gồm hai snapshot stage và các nested reference nếu thêm; giữ item/task IDs thuộc ngân hàng. `assessmentStage` phải giữ qua remap, không phụ thuộc chuỗi ID. Lượt mới/legacy, draft/finalized và optional fields roundtrip; không sửa kết quả cũ trong import/merge.
- Không đổi DB version nếu chỉ thêm fields vào store hiện có. Nếu thật sự cần index/store mới thì phải có additive migration được kiểm tra, không reset. Không log/export learner text/audio thật để debug.

Owners: `src/lib/learning/types.ts`, `schema.ts`, `diagnostic.ts`, `repository.ts`, `backup.ts`; `src/lib/cloud/types.ts`, `validation.ts`, writer scoped trực tiếp. Xem file thật trước khi sửa, không dựa vào tên path suy đoán.
