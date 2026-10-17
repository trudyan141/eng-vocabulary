# SHD-04 · Persistence, backup và sync evidence

Phase: mvp. Dependencies: SHD-01, SHD-03. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [data-contract.md](../data-contract.md)

## Điểm vào source

- `src/lib/learning/repository.ts`
- `src/lib/learning/backup.ts`
- `src/lib/backup.ts`
- `src/lib/cloud/types.ts`
- `src/services/storage.ts`

## Thực hiện

1. Durable draft/take/checkpoint và atomic completion qua scoped repository, không tạo storage riêng.
2. Finalize recorder trước save, failed-save retry same ID; restore transient phase thành interrupted, không autoplay/recognition.
3. Backup validation/remap/audio limits, cloud metadata-only availability, stale tabs/account fences/conflicts/deletion.

## Điều kiện đạt

- Save/reload/replay/two tabs/quota/abort/scope switch giữ đúng draft/take và event idempotent.
- Legacy data và flashcard schedules nguyên vẹn; export/import không secrets, Blob không vào outbox.

Acceptance IDs: SH-A05, SH-A09.

## Kiểm tra và dừng

- fake-indexeddb storage/backup/migration fixtures + isolated browser restore/failure; no real user DB.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
