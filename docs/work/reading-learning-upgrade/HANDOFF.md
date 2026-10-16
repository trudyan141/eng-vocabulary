# Giao việc cho Codex

Mở chat trong repo này và gửi prompt sau khi muốn bắt đầu triển khai. Prompt này là mẫu để người dùng gửi, không tự kích hoạt task, agent hay code trong lượt viết docs.

```text
Triển khai local Reading learning upgrade theo docs/work/reading-learning-upgrade/START.md.
Đọc AGENTS.md, checkpoint và tasks.json của đúng feature này. Kiểm tra branch/HEAD/dirty diff; giữ toàn bộ thay đổi Speaking và shared files đang có.

Làm tuần tự RDR-00 đến RDR-09 theo dependencies, triển khai cả ba đợt trong scope. Dùng ledger duy nhất, cập nhật evidence và checkpoint trước khi dừng. Bắt đầu từ task pending đủ phụ thuộc; không đánh dấu done chỉ vì code build được.

Giữ thiết kế Chibi/Pami và theme đã duyệt, URL/dữ liệu cũ, Words/flashcards và model Settings. Bản xem trước ba màn hình nằm trong RDR-00; sau đó tiếp tục công việc local thường lệ trong phạm vi này, không xin lại phép sau mỗi task.

Kiểm tra phù hợp từng thay đổi; hoàn tất full local journey và bàn giao rõ cái đã kiểm chứng/còn thiếu. RDR-X1 live provider/thiết bị chỉ ghi riêng khi có điều kiện và ủy quyền, không dùng mock để claim live. Nếu thiếu provider/device, tiếp tục phần local độc lập.

Không push, deploy, merge, đổi main, reset dữ liệu hoặc dùng agent phụ khi chưa được tôi cho phép. Không ghi credentials/nội dung học riêng tư vào logs/docs/fixtures. Không sửa ledger rebuild hoặc Speaking để đánh dấu Reading.
```

Nếu chỉ muốn đợt 1, thay “RDR-00 đến RDR-09” bằng “RDR-00 đến RDR-03”; giữ các task sau pending. Nếu dừng giữa chừng, gửi “Tiếp tục Reading upgrade từ checkpoint” thay vì kể lại toàn bộ lịch sử; Codex phải đối chiếu diff và input hashes mới nhất.

## Điểm quan trọng khi bàn giao

- Feature chưa được code trong lượt chuẩn bị docs. Preparation evidence không phải application acceptance.
- Vị trí code mới trong source map là dự kiến; cập nhật khi refactor, không thêm implementation cạnh code cũ mà bỏ caller đang chạy.
- Snapshot branch/HEAD không phải lệnh checkout/reset; source chung đang dirty thuộc công việc có sẵn.
- Không cần nghiên cứu/cài thêm repo/skill cho core scope. Nguồn GitHub ở khảo sát là tham khảo hành vi, không phải permission copy mã có license khác.
