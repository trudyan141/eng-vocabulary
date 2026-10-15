# SPK-09 — Rubric riêng ba mode và chấm âm thanh có căn cứ

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-02, SPK-05, SPK-06, SPK-07

**Mục tiêu:** Điểm hữu ích cho việc học và nói rõ dữ liệu đủ hay chưa.

## Đọc đúng phạm vi

[learning-contract.md](../learning-contract.md), [data-contract.md](../data-contract.md), [decisions.md](../decisions.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/app/api/roleplay/route.ts`
- `src/lib/roleplay-response-schema.ts`
- `src/lib/roleplay-response.ts`
- `src/components/roleplay/utils.ts`
- `src/components/roleplay/MessageBubble.tsx`
- `src/types/roleplay.ts`

## Thực hiện trong phạm vi

1. Tasksuccess/levelestimate/textcriteria/acoustics tách riêng. Không confidence→pronunciation, không A1/CEFR fallback để lấp acoustic thiếu; score thiếu=null có lý do.
2. Rubric theo mode, dẫn chứng câu/lần, cải thiện giữ nghĩa; hints/typed/edit/source/rubric versions có provenance. Legacy score không bị tái diễn giải.
3. Audio scoring adapter+fixtures; chỉ live provider đã quyết định mới có nhãn audio assessed. Scripted/unscripted/quality/locale và teacher comparison ghi rõ giới hạn.

## Acceptance bắt buộc

- AC09-1: hello/typed/empty/bad audio/skipped/pending không sinh acoustic/proficiency chắc chắn; numeric score label không đánh lừa.
- AC09-2: language-equivalent opposing opinion và question-specific criteria đúng; retry so cùng rubric hoặc nói không so được.
- AC09-3: live scorer trong scope chỉ done khi có mẫu đối chiếu/quality/device/provider evidence; không đủ thìpartial, không biến mock thành accepted.

## Verification và bàn giao

Deterministic rubric/parser/storage tests, reviewed synthetic response cases, production UI missing/available scores; teacher/live validation tách khỏi model request success.

Chọn checks: ASSESSMENT, PROVIDER, DATA. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
