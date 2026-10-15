# SPK-10 — Tổng kết, lịch sử lần thử và ôn câu yếu

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-02, SPK-05, SPK-06, SPK-09

**Mục tiêu:** Kết buổi cho biết học được gì và nói lại câu nào, không chỉ cóchat dài.

## Đọc đúng phạm vi

[data-contract.md](../data-contract.md), [learning-contract.md](../learning-contract.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/components/roleplay/Sidebar.tsx`
- `src/app/speaking/roleplay/page.tsx`
- `src/components/roleplay/utils.ts`
- `src/types/roleplay.ts`
- `src/lib/backup.ts`
- `src/components/settings/DataManagement.tsx`

## Thực hiện trong phạm vi

1. Summary theo mode từ dữ liệu đã lưu: objective/reason-example/per-question; answered/graded/skipped/pending tách; first/latest attempts giữ.
2. Chọn ôn câu yếu tạo đường học có provenance, không overwrite originals; không tự cài reminder/automation.
3. History/resume/filter theo mode dễ hiểu; reload/import/quota và multi-tab không sửa score/progress đã lưu sai.

## Acceptance bắt buộc

- AC10-1: review bắt đầu đúng câu/attempt, giữ original và bằng chứng cải thiện; finalScore không chỉ là lượt cuối giả đại diện cảbuổi.
- AC10-2: summary mở khi feedback còn pending/bad data vẫn trung thực; không celebrate saved khi persistence fail.
- AC10-3: old/new history+backup roundtrip giữ3 mode/attempt/progress, không credential/audio opt-in leak.

## Verification và bàn giao

Replay/totals/backup tests và production3 mode finish→reload→review; kiểm cả incomplete sessions và save failure.

Chọn checks: PROGRESS, DATA, FLOW, UI. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
