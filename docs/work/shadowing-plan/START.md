# Codex bắt đầu ở đây · Shadowing

**Ủy quyền hiện tại: chuẩn bị toàn bộ tài liệu, chưa code.** Người dùng đã đồng ý hướng sản phẩm: shadowing theo chủ đề và cá nhân hóa trong lộ trình sau test. Không suy ra rằng bộ tài liệu này cho phép bắt đầu implementation; chỉ bắt đầu khi người dùng giao triển khai. Không tạo chat mới hoặc gửi prompt sang chat khác trong bước chuẩn bị.

## Bắt đầu / tiếp tục

1. Đọc AGENTS.md root, xác nhận cwd/repo, branch/HEAD, `git status --short` và diff đúng vùng sắp làm. Giữ dirty work; commit trong checkpoint là dấu vết, không phải yêu cầu checkout/reset.
2. Đọc [progress.md](progress.md) → [tasks.json](tasks.json). Ledger này chỉ quản lý feature Shadowing, không thay ledger rebuild v3. Không dùng `docs/ai/workflow.mjs next/context` cho ID SHD.
3. Nếu vẫn là docs-only, chỉ cập nhật tài liệu/checkpoint, không claim task implementation. Sau lệnh triển khai, cập nhật authorization bằng phạm vi được giao; chọn một task `in_progress`, hoặc task `pending` đầu tiên đủ dependencies và đúng phase được giao.
4. Đọc đúng task card và contracts trong `reads`; mở code theo `sourcePaths` rồi callers trực tiếp. Đường dẫn mới trong card là dự kiến, không coi chúng đã tồn tại. Không đọc lại toàn bộ research, archive hay Engineer Roadmap.
5. Sau thay đổi có ý nghĩa, kiểm tra theo [validation.md](validation.md). Trước khi dừng: ghi evidence, cập nhật ledger rồi thay checkpoint ngắn; giữ task đang dở nếu chưa đạt. Không tự claim hoàn tất khi thiếu đường đi/data/UI bắt buộc.

## Nguồn sự thật

| Cần biết | Đọc |
|---|---|
| Phạm vi, thứ tự và ranh giới | [scope.md](scope.md) |
| Schema, identity, save, backup, sync | [data-contract.md](data-contract.md) |
| Audio state machine, capability, UI/route | [audio-ui-contract.md](audio-ui-contract.md) |
| Test → policy → lộ trình → thích nghi | [personalization.md](personalization.md) |
| Các phần sau MVP: ôn/retell, media/A–B, chấm audio | [extensions.md](extensions.md) |
| Checks, fixtures, evidence, điều kiện bàn giao | [validation.md](validation.md) |
| Lý do và nguồn tham khảo ban đầu | [task_plan.md](task_plan.md), [findings.md](findings.md), chỉ đọc khi cần |

Contracts trong packet này là yêu cầu triển khai hiện tại; plan/research giải thích nguồn quyết định. `docs/features/*.md` mô tả runtime hiện có, chỉ cập nhật khi hành vi thực sự đổi. Không ghi tính năng đề xuất thành đã triển khai.

## Trạng thái task và kiểm chứng

- `pending` → `in_progress` → `local_verified` → `accepted`; `blocked` chỉ dành dependency/external requirement có lý do cụ thể. Không để một pending manual-device check ngăn các việc local độc lập.
- `local_verified` đòi implementation + kiểm tra local của task + evidence; dependencies downstream được mở ở trạng thái này. `accepted` thêm mọi check bắt buộc live/device/teacher của task, hoặc ghi rõ check đó không áp dụng và lý do.
- Mỗi task có `owner`, `evidence`, `remaining`. Evidence rỗng không thể coi local_verified. `externalChecks` có trạng thái riêng; fixture/mock không chuyển live/device thành pass.
- MVP gồm SHD-00…SHD-08. SHD-09…SHD-11 là phần tiếp theo của plan, vẫn phải được theo dõi; SHD-12 là nghiệm thu toàn phạm vi. Không gọi “toàn bộ plan hoàn tất” khi chỉ có MVP hoặc các adapter mock.

## Quy tắc thực thi

Local-only; không push/deploy/merge/đổi main/reset dữ liệu. Không tự thêm agent nếu thiếu ủy quyền hiện tại. Dùng Node24/npm, giữ lock; không cài skill/dependency/service chỉ vì tài liệu ngoài nhắc tới. Giữ URL cũ, vocabulary-app, account scope và flashcard scheduling. Mọi fixture là dữ liệu tổng hợp, không đọc/export/log nội dung học thật hoặc secrets.

Tham khảo [preparation-snapshot.json](preparation-snapshot.json) để biết đầu vào lúc đóng gói; snapshot không phải runtime acceptance. Bước đầu khi được giao code là [SHD-00](tasks/SHD-00.md).
