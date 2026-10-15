# SPK-01 — Sửa chọn chế độ, ý định retry và mục tiêu

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-00

**Mục tiêu:** Chọn mode và trạng thái bài phải đúng trước khi thay giao diện.

## Đọc đúng phạm vi

[learning-contract.md](../learning-contract.md), [data-contract.md](../data-contract.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/components/roleplay/WelcomeScreen.tsx`
- `src/components/roleplay/ObjectivesPanel.tsx`
- `src/app/speaking/roleplay/page.tsx`
- `src/app/api/roleplay/route.ts`
- `src/lib/roleplay-response.ts`
- `src/lib/roleplay-response-schema.ts`
- `tests/roleplay-api.test.ts`

## Thực hiện trong phạm vi

1. Explicit mode ưu tiên nội dung; What do you… trong Questions không chuyển sang Opinions. Chỉ gợi ý chuyển khi có chủ đích người dùng.
2. Thay retry heuristic bắt đầu Yes/Sure/I want to bằng hành động/ngữ cảnh rõ; câu trả lời bình thường vẫn được chấm.
3. Objective IDs phải thuộc danh sách hợp lệ và unique; xử lý lặp/unknown/new objective, không chỉ clamp số hiển thị.

## Acceptance bắt buộc

- AC01-1: synthetic regression cho What do you…, Do you think…, từ opinion trong mode khác và Yes, because… đi đúng luồng.
- AC01-2: duplicate/unknown/completion replay không tạo4/3, >100% hoặc kết thúc sai.
- AC01-3: server schema/selected model/system instruction và error handling không suy giảm.

## Verification và bàn giao

Target logic/API tests và production mocked UI cho entry/response của cả3 mode; không chỉ snapshot menu hoặc HappyPath.

Chọn checks: FLOW, PROVIDER, PROGRESS. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
