# SHD-09 · Ôn đoạn khó và retell tùy chọn

Phase: extension. Dependencies: SHD-08. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [extensions.md](../extensions.md)
- [personalization.md](../personalization.md)
- [data-contract.md](../data-contract.md)

## Điểm vào source

- `src/lib/learning/curriculum.ts`
- `src/lib/learning/progress.ts`
- `src/lib/speaking-learning.ts`

Vị trí mới dự kiến (chưa tồn tại): `src/components/shadowing/`.

## Thực hiện

1. Ôn từ sentence/take được đánh dấu, preserve sample linkage và15phút lộ trình.
2. Retell optional, lưu evidence tự diễn đạt riêng; chuyển Roleplay bằng user action, không tự gửi transcript/audio.
3. Review UI và suggestion dismiss không tạo automation hoặc đổi flashcard scheduler.

## Điều kiện đạt

- Review/retry/reload không duplicate attempts/events/time; câu khó còn source hợp lệ.
- Retell text feedback và shadow acoustic score tách nghĩa, no-key vẫn học được.

Acceptance IDs: SH-A11.

## Kiểm tra và dừng

- Review policy/idempotency unit + production optional retell/review journey and UI checks.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
