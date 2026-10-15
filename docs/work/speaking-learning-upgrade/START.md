# Codex bắt đầu ở đây — nâng cấp Speaking đủ ba chế độ

**Trạng thái: đã chuẩn bị tài liệu; CHƯA được bắt đầu code.** Yêu cầu hiện tại của người dùng chỉ cho phép tạo docs. Chỉ khi có chỉ dẫn mới yêu cầu triển khai, chuyển sang thực hiện task. Khi đó các bước local thông thường trong phạm vi đã giao không cần hỏi phép lại từng task; không suy ra quyền publish, cài dịch vụ mới hay mở rộng chi phí.

## Đọc tối thiểu để tiếp tục

1. Đọc AGENTS.md ở root. Xác nhận repo `eng-vocabulary`, cwd, branch/HEAD và `git status --short`; xem diff đúng vùng sắp sửa. Giữ toàn bộ công việc có trước. Không checkout/reset về commit trong tài liệu để “làm sạch”.
2. Đọc [checkpoint](progress.md), rồi [tasks.json](tasks.json). Đây là **ledger duy nhất của feature Speaking này**; checkpoint chỉ là con trỏ tiếp tục. Không tạo checklist trạng thái khác.
3. Chọn task đang `in_progress`, hoặc task `pending` đầu tiên đã đủ phụ thuộc. Đọc đúng thẻ trong `tasks/` và các contract mà task đó chỉ định. Không đọc lại toàn bộ research/plan mỗi lần.
4. Nếu người dùng chưa yêu cầu triển khai: chỉ báo đã hiểu tài liệu và task tiếp theo, **không claim task, không sửa source, không gọi provider**. Nếu đã yêu cầu: ghi phạm vi được giao vào authorization của ledger; claim một task bằng owner/status, cập nhật checkpoint rồi làm.
5. Tái kiểm tra phát hiện trên code hiện tại; biến lỗi có liên quan thành regression bằng fixture tổng hợp; triển khai lát cắt dùng được. Rerun đúng kiểm tra khi input liên quan thay đổi.
6. Trước khi dừng/chuyển context, cập nhật evidence của task, ledger và checkpoint: quyết định, lỗi đã thử, giới hạn, thao tác tiếp. Không lưu transcript chat/credentials/nội dung học riêng tư.

Không dùng `node docs/ai/workflow.mjs next/context SPK-xx`: router đó chỉ dành cho rebuild W0–W5. Chạy `npm run check:docs` vẫn kiểm tra tài liệu toàn repo, nhưng không điều khiển task feature này. Không chỉnh tracker `approved-rebuild-v3/tasks.json` vì đang thực hiện feature riêng.

## Sản phẩm phải giữ đúng

- **Roleplay:** đạt nhiệm vụ giao tiếp trong tình huống.
- **Opinions:** nói rõ ý–lý do–ví dụ; nói lại hoặc hỏi sâu khi chọn. Không chấm theo việc đồng ý với AI.
- **Your questions:** giữ đúng danh sách người học nhập; luyện từng câu, bỏ qua/nói lại, tiếp tục đúng chỗ và tổng kết.
- Micro, giọng đọc, bản nháp, lỗi, lịch sử và hiệu năng dùng nền chung; không ép cả ba dùng checklist nhập vai.
- Giữ `/speaking/roleplay`, IPA và các URL cũ; giữ thiết kế Pami/bốn theme đã duyệt, dữ liệu học, settings và model người dùng đã chọn.

## Ranh giới và quyết định

Local code/fixture/check chỉ bắt đầu sau lệnh triển khai. Không push/deploy/merge/đổi main/reset dữ liệu. Không giao việc cho agent khác nếu chưa có ủy quyền hiện tại. Không dùng key/cookie đã từng dán trong chat làm fixture hay lưu ra file.

Không tự cài LiveKit/Pipecat/Whisper hoặc chuyển model vì có nhiều sao. Thử nghiệm giọng nói/dịch vụ mới theo [decisions](decisions.md). Tiếp tục phần local độc lập khi thiếu provider/device; ghi `partial` cho phần chưa kiểm chứng, không xin phép lại cho việc đã được giao.

## Điểm vào và tài liệu

- Task đầu tiên khi được giao triển khai: [SPK-00](tasks/SPK-00.md).
- Hợp đồng chung: [scope](scope.md), [data](data-contract.md), [learning](learning-contract.md), [UI/audio](ui-audio-contract.md), [validation](validation.md).
- Nguồn quyết định sản phẩm: [plan ba chế độ](../roleplay-learning-upgrade-plan/plan.md), [Opinions/Questions](../roleplay-learning-upgrade-plan/opinions-and-questions.md). Chỉ đọc phần cần thiết khi task yêu cầu.
- Bằng chứng lúc chuẩn bị: [snapshot](preparation-snapshot.json). Đây là dấu vết đầu vào, không phải kết quả test ứng dụng hay điểm bắt đầu Git bắt buộc.
