# Phạm vi cập nhật kế hoạch · 17/10/2026

Task `learning-progress-cloud-plan`, revision thay bản16/10. Người dùng yêu cầu khảo sát lại source/docs sau các nâng cấp Nghe/Đọc/Speaking và sửa plan trước khi code; đặc biệt phần4 phải hướng dẫn tiếng Việt từng trang/cấu hình để tự làm manual.

Chỉ docs/audit/planning. Không code tính năng/SQL migration/env/package/install, không truy cập dữ liệu học thật hoặc tài khoản cloud. Không delegation/push/deploy/merge/reset/main change. Baseline clean `main`/`4ce538d1f34dda6824469d647416ba9f57f3410f`; docs branch `codex/update-cloud-sync-plan`.

Tiêu chí bàn giao:

- Inventory toàn source/routes/API/persistence và docs entry points; đọc sâu caller/schema/storage/backup/resume/grading từng family.
- Thay các giả định stale: DB3, Reading sidecar, Dictation generated/schema1, Speaking schema2/capture/restore/feedback, archives, current backup; giữ missing features thật ở News/flashcards/writing/IPA/global metrics.
- Phân biệt implementation hiện tại, target cloud và historical evidence; sửa docs điểm vào trực tiếp mâu thuẫn.
- Mục4 trong chính plan chứa links console, menu, field/value examples/placeholders, dev/prod, hai callback khác nhau, basic scopes/test users, provider, Site URL/redirect, public vs secret env, schema/RLS chờ migration, manual test/troubleshooting; nguồn chính thức cập nhật17/10.
- Cập nhật migration/account scope/common transaction/outbox, material/evidence/version, first-check/draft conflict/feedback enrichment/tombstones, backup legacy, metrics/cổ vũ, phases/acceptance; không thiết kế lại runner đã triển khai.
- Replace checkpoint ngắn; lưu fingerprints/evidence hiện hành và chạy scoped docs validation/diff. Không build/test app cho docs-only edit.

Nguồn hợp đồng: [storage](../../data-and-storage.md), [reading](../../features/reading.md), [listening](../../features/listening.md), [speaking](../../features/speaking.md), [Skills](../../features/skills-data.md), [progress](../../features/progress.md), [workflow](../../quy-trinh-lam-viec.md), [validation](../../ai/VALIDATION.md). [Plan](plan.md) là đề xuất cloud; source validators vẫn định nghĩa schema đang chạy.

Follow-up cùng ngày: đối chiếu thay đổi News sources/pagination/profile-image; cập nhật plan3.3, manual News acceptance và docs Reading. Không sửa code/UI News; giữ toàn bộ dirty work của task đó. Kiểm tra docs/link/diff và ghi fingerprints riêng cho delta, không nhận lại toàn bộ evidence cũ như current.
