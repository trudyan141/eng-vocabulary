# Speaking implementation packet

**Đã được phép triển khai local; xem kết quả và giới hạn trong checkpoint/ledger.** Điểm bắt đầu cho Codex: [START.md](START.md).

Packet bao phủ Roleplay, Opinions và Your questions. [tasks.json](tasks.json) là ledger duy nhất cho feature này:12 task lõi có trạng thái/evidence riêng,1 task realtime tùy chọn deferred. Không tác động tracker rebuild W0–W5.

- Muốn hiểu sản phẩm: [plan ba chế độ](../roleplay-learning-upgrade-plan/plan.md), [Opinions/Questions](../roleplay-learning-upgrade-plan/opinions-and-questions.md).
- Muốn tiếp tục công việc: [checkpoint](progress.md), đọc đúng task trong `tasks/`.
- Muốn hiểu ranh giới: [scope](scope.md), [decisions](decisions.md).
- Hợp đồng thi hành: [data](data-contract.md), [learning](learning-contract.md), [UI/audio](ui-audio-contract.md), [validation](validation.md).
- Muốn giao cho Codex khác sau khi quyết định bắt đầu: [prompt bàn giao](HANDOFF.md).
- Tình trạng thực: docs prepared không đồng nghĩa implementation/live-device/scoring accepted. Bằng chứng chuẩn bị: [snapshot](preparation-snapshot.json), [docs evidence](preparation-evidence.json).

- Tự thử sau triển khai: [manual test](manual-test.md).
- Bằng chứng mới nhất: [coaching polish](evidence/coaching-polish.json), bao gồm feedback/streaming/Gemini dịch/màu nút/ghi âm/xóa lịch sử.
- Cổng cần thiết bị/dịch vụ thật: [benchmark và đối chiếu](provider-device-benchmark.md).
