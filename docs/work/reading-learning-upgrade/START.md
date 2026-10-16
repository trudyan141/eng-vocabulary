# Reading upgrade — Codex bắt đầu tại đây

Trạng thái hiện tại: người dùng đã trực tiếp yêu cầu triển khai hết RDR-00..09 để manual test. Đọc ledger và checkpoint; docs chuẩn bị trước là target, chỉ các task có evidence hợp lệ mới được tính done.

## Bắt đầu / tiếp tục

1. Đọc `AGENTS.md` ở root. Xác nhận repo, branch/HEAD, `git status --short` và diff; bảo toàn mọi thay đổi có sẵn. Không checkout theo HEAD ghi trong snapshot: đó chỉ là mốc khảo sát.
2. Đọc [progress](progress.md), rồi [tasks.json](tasks.json). Đây là **ledger duy nhất của feature Reading này**; progress chỉ là con trỏ tiếp tục. Không đọc checkpoint Speaking để chọn việc thay Reading.
3. Nếu người dùng đang yêu cầu chuẩn bị/review docs: chỉ làm tài liệu. Khi đã nhận lệnh trực tiếp triển khai: ghi phạm vi được giao vào `authorization`, chọn task `pending` đầu tiên có toàn bộ phụ thuộc `done`, đặt owner/status và cập nhật progress. Không xin lại phép cho công việc local thông thường trong phạm vi đã giao.
4. Đọc packet của đúng task, các contract và sourcePaths mà packet/ledger chỉ ra; mở caller bị ảnh hưởng. Dùng project-maintenance; UI dùng ui-ux-pro-max/frontend-design, React dùng vercel-react-best-practices khi thực sự sửa phần tương ứng. Không tải lại tất cả skill/research.
5. Triển khai lát cắt chạy được; kiểm tra theo acceptance ID của task. Ghi evidence có input hash/runtime/fixture/command/result/artifact/limits. Không lấy mock/build làm bằng chứng provider hoặc thiết bị thật.
6. Trước dừng/chuyển context: cập nhật evidence, ledger và progress với quyết định, lỗi đã thử và thao tác tiếp theo. Không lưu chat transcript, credentials hoặc nội dung học riêng tư vào docs/log.

Router `node docs/ai/workflow.mjs next/context` chỉ quản lý rebuild W0–W5, **không nhận RDR-xx**. Không đưa task này vào `approved-rebuild-v3/tasks.json`, không sửa ledger Speaking. `npm run check:docs` vẫn chạy kiểm tra docs chung. DAG và packet Reading được kiểm tra riêng trong evidence chuẩn bị.

## Hợp đồng theo nhu cầu

| Cần quyết định | Đọc |
|---|---|
| Mục tiêu, phạm vi và thứ tự ba đợt | [scope](scope.md), [task plan](task_plan.md) |
| Ba màn hình, responsive, Pami, âm thanh, trạng thái lỗi | [UI và audio](ui-audio-contract.md) |
| Lựa chọn tạo bài, câu hỏi, gợi ý, điểm và đề xuất | [learning contract](learning-contract.md) |
| Dữ liệu mới, bài cũ, migration, backup, xung đột | [data contract](data-contract.md) |
| Provider, request và cancellation | [API contract](api-contract.md) |
| Test, fixture, acceptance và evidence | [validation](validation.md) |
| Đường dẫn code hiện tại và đường dẫn mới dự kiến | [source map](source-map.md) |
| Prompt giao việc cho phiên Codex sau | [handoff](HANDOFF.md) |

Code local đã tích hợp các tính năng; trạng thái nghiệm thu theo ledger/evidence, không suy ra từ contract. Hành vi hiện tại nằm ở [feature Reading](../../features/reading.md). Phải cập nhật feature/data docs khi implementation thực sự thay đổi, không tuyên bố target đã hoạt động chỉ vì có tài liệu.

Tiếp tục đúng task còn mở trong ledger/checkpoint; không chạy lại baseline hoặc nghiên cứu đã có nếu inputs không đổi.

## Ranh giới

Giữ local; không push/deploy/merge/đổi main/reset dữ liệu, không delegation nếu chưa có ủy quyền hiện tại. Không đổi provider/model hoặc cài repo/skill vì số sao. Không đưa dữ liệu người học vào mock/ảnh/log. Thiếu live provider/device thì tiếp tục kiểm tra local độc lập và ghi giới hạn, không tự bịa kết quả.
