# SPK-00 — Khóa phạm vi, baseline và quyết định dữ liệu

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** không có; bắt đầu sau lệnh triển khai

**Mục tiêu:** Chốt đầu vào và rủi ro trước refactor; tái kiểm tra code thay vì tin checkpoint cũ.

## Đọc đúng phạm vi

[scope.md](../scope.md), [data-contract.md](../data-contract.md), [decisions.md](../decisions.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/types/roleplay.ts`
- `src/components/roleplay/utils.ts`
- `src/app/speaking/roleplay/page.tsx`
- `src/hooks/useSpeechInput.ts`
- `src/app/api/roleplay/route.ts`
- `src/lib/backup.ts`
- `src/components/settings/DataManagement.tsx`

## Thực hiện trong phạm vi

1. Quan sát dirty diff đúng vùng; ghi fingerprint, runtime và khả năng chạy preview, giữ work có trước. Chưa có lệnh triển khai thì không claim task này.
2. Chốt danh tính session/question/attempt/job, legacy read mapping, nguồn điểm và cách backup; quyết định layout/async boundary tối thiểu đủ cho task sau.
3. Đo hoặc lên fixture/command đo latency từng bước theo ba mode. Không tiêu ngân sách/key mới chỉ để có baseline; thiếu live thì ghi unavailable.

## Acceptance bắt buộc

- AC00-1: baseline và decision record có affected hashes/limits; không coi test crash cũ là kết quả mới.
- AC00-2: schema/migration/backup approach và danh sách quyết định chưa chốt rõ; không đổi DB/model vì suy đoán.
- AC00-3: test matrix ba mode + failure cases + measurement profile đủ cụ thể cho task 01–11.

## Verification và bàn giao

Kiểm tra packet/JSON/paths; đọc caller backup hiện tại. Evidence về đo thật hoặc lý do chưa đo phải tách rõ; không bắt task này làm toàn bộ feature.

Chọn checks: DOCS, DATA, PERF. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
