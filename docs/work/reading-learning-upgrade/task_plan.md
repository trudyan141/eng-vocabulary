# Task plan — implementation packet

## Đầu ra của lượt hiện tại

Chuyển kế hoạch khảo sát thành hợp đồng có thể giao Codex: startup, scope, UI/audio, learning, API, data, packet từng task, ledger và validation. Chỉ chỉnh docs; giữ nguyên code và dữ liệu học.

## Phân chia triển khai

Một ledger [tasks.json](tasks.json), một checkpoint [progress.md](progress.md). Các packet mô tả kết quả/acceptance, không chứa checklist trạng thái song song.

Thứ tự chính: RDR-00 → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09. Chuỗi cố ý tuần tự vì chung reader, storage và backup đang có thay đổi Speaking. RDR-X1 là acceptance ngoài fixture sau RDR-09, không tự động dùng key hay gọi provider.

RDR-00 có bản xem trước ba màn hình và quyết định triển khai dựa trên code mới nhất. Khi người dùng đã giao implement, việc tạo bản xem trước và lựa chọn chi tiết thường lệ nằm trong phạm vi đó, không tạo vòng xin phép sau mỗi task. Chỉ hỏi nếu có mâu thuẫn sản phẩm/dữ liệu không giải được từ hợp đồng.

## Điều kiện hoàn tất tài liệu

- START dẫn tới đúng checkpoint, ledger và một task đầu tiên; đường dẫn nội bộ tồn tại.
- Mọi task có dependencies, sourcePaths, contract, acceptance ID và check tương ứng; DAG không chu trình; mọi acceptance ID được định nghĩa trong packet.
- Quyết định dữ liệu, API, chấm điểm, offline/error và quyền triển khai không mâu thuẫn nhau.
- `npm run check:docs` đạt; review diff chỉ thay docs theo yêu cầu. Snapshot chuẩn bị ghi input hash và giới hạn, không làm evidence hoàn tất task ứng dụng.

## Điều kiện hoàn tất sản phẩm sau này

RDR-00..09 đều `done` với evidence phù hợp. Kết luận bàn giao ghi rõ live/device/PWA/hiệu quả học tập chưa chứng minh nếu chưa làm. Task `partial` không tự chuyển `done` vì đã viết code. Các tuyên bố “tăng band”, “CEFR chính xác” hay “offline toàn app” nằm ngoài phạm vi.
