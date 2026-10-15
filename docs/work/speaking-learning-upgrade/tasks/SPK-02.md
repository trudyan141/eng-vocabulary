# SPK-02 — Dữ liệu phiên, câu hỏi, lần thử và backup tương thích

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-01

**Mục tiêu:** Có nền lưu trữ đủ để retry/skip/reload và nhận kết quả đúng câu.

## Đọc đúng phạm vi

[data-contract.md](../data-contract.md), [learning-contract.md](../learning-contract.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/types/roleplay.ts`
- `src/components/roleplay/utils.ts`
- `src/app/speaking/roleplay/page.tsx`
- `src/lib/backup.ts`
- `src/components/settings/DataManagement.tsx`
- `tests/data-contracts.test.ts`
- `tests/e2e/backup.spec.ts`

## Thực hiện trong phạm vi

1. Thực hiện schema/version/adapter đã chốt: stable IDs, per-attempt state/provenance/draft, phân biệt vị trí với answered/skipped.
2. Restore tự động đúng cả3 mode, giữ dữ liệu legacy không destructive rewrite; save API phản ánh failure thật thay vì swallow và báo đã lưu.
3. Xử lý multi-tab/collision, repeated migration, backup/merge theo contract; không tự lưu audio hay mở rộng backup credential.

## Acceptance bắt buộc

- AC02-1: reload/resume/attempt retry và câu trùng không gộp hay mất; legacy đọc được và original score có label đúng.
- AC02-2: quota/corrupt/partial-save/concurrent-write không false saved hoặc mất bản gốc; có retry rõ.
- AC02-3: export/import giữ sessions/attempts/drafts/progress/settings, fake credentials không xuất ra backup; DB vocabulary-app giữ nguyên.

## Verification và bàn giao

Fake/isolated storage + integration backup tests, production browser save/reload/import. Nếu thực sự đổi IndexedDB cần test additive upgrade riêng; không reset DB để test.

Chọn checks: DATA, FLOW, PROGRESS. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
