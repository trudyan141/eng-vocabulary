# RDR-09 — Tích hợp, nghiệm thu local và bàn giao

Phụ thuộc RDR-08. Đọc validation, tất cả task evidence summaries và feature/data contracts; chỉ mở lại code cần điều tra khi inputs changed.

## Kết quả

Full local journey có persistence/backup, original Reading/news/dictionary/audio không hồi quy, UI theme/mobile đạt. Cập nhật docs thực tế, release notes/manual checklist và checkpoint ngắn, không đẩy code ra remote.

## Acceptance

- **AC09-1:** `npm run check`, production build và impacted E2E/full suite theo VALIDATION có kết quả trên đúng input/build. Lỗi tồn tại sẵn được phân biệt bằng baseline, không gắn toàn suite pass nếu fail; task partial nếu mandatory còn fail.
- **AC09-2:** Production journeys no-key/curated/generation fail/save fail/legacy/resume/guided/phrase/backup/two tabs/news đạt; UI/audio matrix được lưu screenshots/state theo affected families.
- **AC09-3:** Before/after perf matched fixtures/profile/build có số đo/limits hoặc baseline unavailable ghi rõ; reader không bị regression chưa giải thích ở typing/lookup/layout/cleanup. Không đánh đồng emulator với thiết bị thật.
- **AC09-4:** `docs/features/reading.md`, `docs/data-and-storage.md`, source map/ledger/checkpoint/release notes phản ánh code thật; mọi done có evidence hợp lệ; bàn giao nêu local complete, trạng thái RDR-X1 riêng và thao tác tiếp. No push/deploy/merge/data reset.

Evidence `evidence/RDR-09.json`. Không mở rộng thành rewrite UI toàn repo hoặc sửa hết lỗi Speaking không thuộc phạm vi; nếu shared regression do Reading thì sửa và rerun checks liên quan.
