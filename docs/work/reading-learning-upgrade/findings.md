# Preparation findings — 16/10/2026

## Phạm vi yêu cầu

Người dùng đồng ý chuyển [plan Reading](../reading-learning-upgrade-plan/task_plan.md) thành docs để Codex triển khai. Lượt này chỉ chuẩn bị tài liệu, không thực hiện tính năng hay dùng provider. Nghiên cứu GitHub ở [khảo sát trước](../reading-learning-upgrade-plan/findings.md) vẫn là bối cảnh, không cần tìm/cài lại.

## Baseline đã đối chiếu

- Repo đúng `/Users/trunglk/Documents/trung-github/eng-vocabulary`, branch `feat/speaking-learning-upgrade`, HEAD `6900499c497f5a53ad85138feacafe1a4e6c3dce`.
- Pre-existing tracked dirty: Speaking docs/source/tests cùng Navigation, FloatingPami, backup, dataTransfer, provider chung; nhiều Speaking files mới chưa tracked. Không chỉnh các phần đó. Plan Reading cũ đang untracked nhưng thuộc lượt trước, không xóa/ghi đè.
- `src/services/storage.ts` thực tế DB_VERSION=2, Skills dùng chung getDB; docs data có phần mô tả legacy1. Contract mới chốt additive version kế tiếp theo code thật và preserve v1/v2 fixture, không hạ version.
- Reading stories/history hiện ở canonical + legacy localStorage, history saver slice50 và load max progress/read. Vì vậy v1 learning sidecar dùng IDB transactions, completion mới có authority riêng, và generation upsert không được lặng lẽ cắt history.
- Backup hiện version2, reading validate mới ở mức namedRows và import Reading catch lỗi rồi có thể tiếp tục; schema/preflight/partial failure cần triển khai cùng data layer. Speaking vừa thêm assertSpeakingSession/merge logic: cần bổ sung Reading, không thay file về HEAD.
- SavedWord không có model phrase riêng; useWords.addWord ghi word/card hai thao tác. Quyết định: words giữ dictionary/flashcards hiện có, operation Reading mới commit word+card+context chung; phrase review trong Reading, không fake dictionary.
- ArticleReader render inline, ArticleParagraph chưa dùng. Translation hook phụ thuộc text đang phát và cache text; Reading generation API random fallback. Giữ các regression từ khảo sát trước, code thực tế là baseline.
- FloatingPami import `./KawaiiSound`, có .lesson-page/active input/audio gating; Reading thêm marker/focus scope, không bỏ changes Speaking hoặc tắt preference toàn cục.
- Shared generateJSON đã có retry bounded. API contract không thêm vòng retry ngoài helper, không hứa exactly-once cost khi request bị hủy.
- Source-path validation phát hiện giả định `src/services/tts.ts` không tồn tại: import alias thực tế resolve `src/services/tts/index.ts` cùng provider modules. Đã sửa source map/ledger trước bàn giao; không đổi code audio.

## Quyết định tài liệu

- Folder implementation riêng `reading-learning-upgrade`, giữ plan nghiên cứu trong `reading-learning-upgrade-plan`.
- `tasks.json` là ledger duy nhất của feature, 10 core tasks RDR-00..09, RDR-X1 external acceptance riêng. Không đưa RDR IDs vào router rebuild hoặc tracker Speaking.
- Phạm vi local dự kiến cả ba đợt; quyền hiện tại docs-only. Prompt HANDOFF là mẫu để người dùng giao triển khai sau này, không tự cấp quyền code.
- Chốt defaults/counts/thresholds, API bounds, hash/offset model, migration/backup, assistance/quiz scoring, phrase review và recommendation để giảm suy đoán. Đây là target v1, có thể chỉnh bằng quyết định rõ nếu code baseline mới tạo mâu thuẫn.
- Progress chỉ checkpoint; không checklist song song. Packet task chỉ acceptance và hướng dẫn, status nằm ledger.

## Verification / limits

Ghi kết quả và input fingerprints trong `preparation-evidence.json`; long output dưới `.local/reading-learning-upgrade/docs/`. Kiểm tra docs/ledger là kiểm tra tài liệu và navigation dry-run, không chứng minh UI, DB migration, provider hay hiệu quả học tập. Chưa có application task evidence và không task ứng dụng nào done.

Docs checks đạt trên Node24.14.1/npm11.11.0: shared docs validator + 6 workflow tests; feature structural check xác nhận 11 tasks/40 AC IDs/DAG/source refs và next RDR-00. Generator đầu tiên chưa nhận diện dấu hai chấm trong bold acceptance label nên đếm0; đã sửa regex, rerun cho40 và checker đối chiếu lại từng packet trước bàn giao. Không đánh dấu feature tasks done từ các kết quả này.
