# Checkpoint kế hoạch nâng cấp Speaking

16/10/2026 — plan bản2 đã rà đủ Roleplay + Opinions + Your questions. Người dùng đã yêu cầu chuẩn bị docs thực thi trước khi làm, **chưa cho bắt đầu code**.

Nguồn sản phẩm: [plan.md](plan.md), [Opinions/Questions](opinions-and-questions.md). Ước lượng18–28 ngày công thay bản thiên Roleplay 12–20; chưa có baseline ASR/latency/scoring giáo viên. Repo/skill research theo ngày trong github-research.json; findings/evidence là quan sát, không acceptance ứng dụng.

**Điểm tiếp tục duy nhất cho thực thi:** [Speaking START](../speaking-learning-upgrade/START.md), rồi checkpoint và tasks.json ở thư mục feature đó. Đã tạo packet, không tạo thêm checkpoint/tracker khác. Không dùng ledger rebuild W0–W5 cho feature này. Khi chưa có lệnh triển khai thì chỉ đọc/review docs.

Code trước đó đã có sửa crash Reading/Roleplay và các việc Dictionary/Translation đang song song; giữ nguyên. Snapshotbranch/HEAD và dirty paths được ghi trong packet; quan sát lại trước sửa, không checkout/reset về snapshot.

Hai probe synthetic về mode override và Opinions retry đã xác nhận điều kiện code; custom restore/intake/progress/final-question được rà source. Chưa chạy full browser/live Opinons/Questions trong lượt lập kế hoạch. Các test schema/start-only trước đó không chứng minh hành trình học đủ 3 mode.

Mọi trạng thái task triển khai, owner và evidence tiếp theo thuộc ledger feature mới. Phần tài liệu nghiên cứu này không chứa một checklist triển khai song song.
